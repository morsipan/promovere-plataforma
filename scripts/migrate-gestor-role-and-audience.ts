import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar rol gestor y target_audience.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Migrando rol gestor en enum_users_role y target_audience en promo_select_links / community_trainings...')
  await client.connect()

  await client.query(`
    -- 1. Agregar valor 'gestor' al enum de users.role si existe
    DO $$ BEGIN
      ALTER TYPE enum_users_role ADD VALUE IF NOT EXISTS 'gestor';
    EXCEPTION WHEN undefined_object THEN null;
    END $$;

    -- 2. Enums de audiencia para promo_select_links y community_trainings
    DO $$ BEGIN
      CREATE TYPE enum_psl_audience AS ENUM ('ambos', 'minorista', 'mayorista');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_ct_audience AS ENUM ('ambos', 'minorista', 'mayorista');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    -- 3. Columnas en promo_select_links
    ALTER TABLE IF EXISTS promo_select_links
      ADD COLUMN IF NOT EXISTS target_audience enum_psl_audience DEFAULT 'ambos',
      ADD COLUMN IF NOT EXISTS cover_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS promo_select_links_cover_image_idx
      ON promo_select_links (cover_image_id);

    -- 4. Columna en community_trainings
    ALTER TABLE IF EXISTS community_trainings
      ADD COLUMN IF NOT EXISTS target_audience enum_ct_audience DEFAULT 'ambos';
  `)

  console.log('✅ Migración de rol gestor y audiencia completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando gestor y audiencia:', err)
  process.exit(1)
})
