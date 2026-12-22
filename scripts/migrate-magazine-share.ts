import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar columnas de enlace público en magazine_editions.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para agregar enlace público compartible en magazine_editions...')
  await client.connect()

  await client.query(`
    ALTER TABLE magazine_editions
      ADD COLUMN IF NOT EXISTS public_share_enabled BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS public_share_token VARCHAR;

    CREATE UNIQUE INDEX IF NOT EXISTS magazine_editions_public_share_token_idx
      ON magazine_editions (public_share_token)
      WHERE public_share_token IS NOT NULL;
  `)

  console.log('✅ Columnas public_share_enabled y public_share_token verificadas correctamente.')
  await client.end()
}

run().catch(async (err) => {
  console.error('❌ Error en migración:', err)
  try {
    await client.end()
  } catch {}
  process.exit(1)
})
