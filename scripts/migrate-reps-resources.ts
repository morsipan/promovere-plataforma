import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar campos de recursos y capacitación en representations.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar campos de recursos y capacitación en representations...')
  await client.connect()

  await client.query(`
    ALTER TABLE IF EXISTS representations
      ADD COLUMN IF NOT EXISTS videos_kit_url VARCHAR,
      ADD COLUMN IF NOT EXISTS factsheets_url VARCHAR,
      ADD COLUMN IF NOT EXISTS latest_training_title VARCHAR,
      ADD COLUMN IF NOT EXISTS latest_training_url VARCHAR;
  `)

  console.log('✅ Columnas videos_kit_url, factsheets_url, latest_training_title y latest_training_url listas en representations.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando representations:', err)
  process.exit(1)
})
