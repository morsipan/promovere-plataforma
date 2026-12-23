import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar taxonomías.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para alinear taxonomías de Promociones y Blog...')
  await client.connect()

  // 1. Ampliar enum_cp_type con las etiquetas exactas faltantes (conservando valores históricos)
  await client.query(`
    ALTER TYPE enum_cp_type ADD VALUE IF NOT EXISTS 'tarifas_agentes';
    ALTER TYPE enum_cp_type ADD VALUE IF NOT EXISTS 'promociones';
  `)

  // Reclasificación segura de los 3 registros de muestra existentes según su título real:
  // - ID 3 ("Tarifa de Agente Solaris 2027") -> tarifas_agentes
  // - ID 1 ("Atelier Playa Mujeres — Preventa Temporada Alta") -> promociones
  // - ID 2 ("Hellenic Travel Network...") ya es incentivo (Incentivos por ventas)
  const promoUpdate3 = await client.query(
    `UPDATE community_promotions SET promo_type = 'tarifas_agentes' WHERE id = 3 AND promo_type = 'descuento' RETURNING id, title, promo_type`
  )
  const promoUpdate1 = await client.query(
    `UPDATE community_promotions SET promo_type = 'promociones' WHERE id = 1 AND promo_type = 'early_booking' RETURNING id, title, promo_type`
  )
  console.log('✅ Promociones alineadas:', [...promoUpdate3.rows, ...promoUpdate1.rows])

  // 2. Crear enum_blog_cat con las 4 etiquetas exactas y migrar blog_posts.category de VARCHAR a enum_blog_cat
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_blog_cat AS ENUM (
        'Cada Rep y destino',
        'Tips comercial',
        'Novedades',
        'Guías de ventas'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `)

  const colInfo = await client.query(`
    SELECT data_type, udt_name
    FROM information_schema.columns
    WHERE table_name = 'blog_posts' AND column_name = 'category'
  `)

  if (colInfo.rows[0] && colInfo.rows[0].udt_name !== 'enum_blog_cat') {
    await client.query(`ALTER TABLE blog_posts ALTER COLUMN category DROP DEFAULT`)
    await client.query(`
      UPDATE blog_posts
      SET category = CASE
        WHEN LOWER(TRIM(COALESCE(category, ''))) = 'cada rep y destino' THEN 'Cada Rep y destino'
        WHEN LOWER(TRIM(COALESCE(category, ''))) = 'tips comercial' THEN 'Tips comercial'
        WHEN LOWER(TRIM(COALESCE(category, ''))) IN ('guias de ventas', 'guías de ventas') THEN 'Guías de ventas'
        ELSE 'Novedades'
      END
    `)
    await client.query(`
      ALTER TABLE blog_posts
      ALTER COLUMN category TYPE enum_blog_cat
      USING category::enum_blog_cat
    `)
    await client.query(`
      ALTER TABLE blog_posts
      ALTER COLUMN category SET DEFAULT 'Novedades'::enum_blog_cat
    `)
    console.log('✅ Columna blog_posts.category migrada a enum_blog_cat (default: Novedades).')
  } else {
    console.log('ℹ️ blog_posts.category ya utiliza enum_blog_cat.')
  }

  await client.end()
  console.log('✅ Migración de taxonomías completada.')
}

run().catch(async (err) => {
  console.error('❌ Error en migración de taxonomías:', err)
  try {
    await client.end()
  } catch {}
  process.exit(1)
})
