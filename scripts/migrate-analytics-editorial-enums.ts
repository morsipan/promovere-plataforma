import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar enum_ae_type.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Migrando enum_ae_type en PostgreSQL (blog_view, press_click, content_open)...')
  await client.connect()

  await client.query(`
    ALTER TYPE enum_ae_type ADD VALUE IF NOT EXISTS 'blog_view';
    ALTER TYPE enum_ae_type ADD VALUE IF NOT EXISTS 'press_click';
    ALTER TYPE enum_ae_type ADD VALUE IF NOT EXISTS 'content_open';
  `)

  console.log('✅ Migración de enum_ae_type completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando enum_ae_type:', err)
  process.exit(1)
})
