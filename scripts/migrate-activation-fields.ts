import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar campos de activación en users.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar estado invited y tokens de activación en users...')
  await client.connect()

  await client.query(`
    ALTER TYPE enum_users_approval_status ADD VALUE IF NOT EXISTS 'invited';
  `)

  await client.query(`
    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS activation_token VARCHAR,
      ADD COLUMN IF NOT EXISTS activation_token_expires TIMESTAMP(3) WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS invited_at TIMESTAMP(3) WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS activated_at TIMESTAMP(3) WITH TIME ZONE;

    CREATE INDEX IF NOT EXISTS users_activation_token_idx
      ON users (activation_token);
  `)

  console.log('✅ Migración de campos de activación en users completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando campos de activación:', err)
  process.exit(1)
})
