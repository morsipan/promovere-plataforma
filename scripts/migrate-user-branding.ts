import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar agency_logo_id y users_brand_colors.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar Branding de Agencia en users...')
  await client.connect()

  await client.query(`
    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS agency_logo_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS users_agency_logo_idx ON users (agency_logo_id);

    CREATE TABLE IF NOT EXISTS users_brand_colors (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR,
      hex VARCHAR NOT NULL
    );

    CREATE INDEX IF NOT EXISTS users_brand_colors_order_idx ON users_brand_colors (_order);
    CREATE INDEX IF NOT EXISTS users_brand_colors_parent_id_idx ON users_brand_colors (_parent_id);
  `)

  console.log('✅ Migración de Branding de Agencia (agency_logo_id + users_brand_colors) completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando Branding de Agencia:', err)
  process.exit(1)
})
