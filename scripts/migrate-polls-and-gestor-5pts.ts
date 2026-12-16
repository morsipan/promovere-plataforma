import pg from 'pg'

async function run() {
  const connectionString = process.env.DATABASE_URI
  if (!connectionString) {
    throw new Error('DATABASE_URI no está definida en el entorno.')
  }

  const client = new pg.Client({ connectionString })
  await client.connect()

  try {
    // 1. Enum de audiencia para community_polls
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_cp_audience') THEN
          CREATE TYPE "enum_cp_audience" AS ENUM ('ambos', 'minorista', 'mayorista');
        END IF;
      END$$;
    `)

    // 2. Columnas nuevas en community_polls
    await client.query(`
      ALTER TABLE community_polls
      ADD COLUMN IF NOT EXISTS description varchar,
      ADD COLUMN IF NOT EXISTS target_audience "enum_cp_audience" DEFAULT 'ambos';
    `)

    await client.query(`
      UPDATE community_polls
      SET target_audience = 'ambos'
      WHERE target_audience IS NULL;
    `)

    // 3. Fijar puntaje de carga de material del rol gestor en 5 puntos
    await client.query(`
      ALTER TABLE scoring_settings
      ADD COLUMN IF NOT EXISTS gestor_content_upload_points numeric DEFAULT 5;
    `)

    await client.query(`
      UPDATE scoring_settings
      SET gestor_content_upload_points = 5;
    `)

    console.log('✅ Migración completada: community_polls (description, target_audience) y gestor_content_upload_points = 5.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('❌ Error en migrate-polls-and-gestor-5pts:', err)
  process.exit(1)
})
