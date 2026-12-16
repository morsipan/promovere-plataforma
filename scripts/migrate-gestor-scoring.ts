import pg from 'pg'

async function run() {
  const connectionString = process.env.DATABASE_URI
  if (!connectionString) {
    throw new Error('DATABASE_URI no está definida en el entorno.')
  }

  const client = new pg.Client({ connectionString })
  await client.connect()

  try {
    await client.query(`
      ALTER TABLE scoring_settings
      ADD COLUMN IF NOT EXISTS gestor_content_upload_points numeric DEFAULT 15;
    `)
    await client.query(`
      UPDATE scoring_settings
      SET gestor_content_upload_points = 15
      WHERE gestor_content_upload_points IS NULL;
    `)
    console.log('✅ Columna gestor_content_upload_points lista en scoring_settings.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('❌ Error migrando scoring_settings:', err)
  process.exit(1)
})
