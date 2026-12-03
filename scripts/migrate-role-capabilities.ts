import { Client } from 'pg'
import { DEFAULT_ROLE_CAPABILITIES } from '../lib/roleCapabilities'

process.loadEnvFile?.('.env')

async function run() {
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URI
  if (!databaseUrl) {
    throw new Error('Falta DATABASE_URL o DATABASE_URI en .env')
  }

  const client = new Client({
    connectionString: databaseUrl,
    ssl:
      databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
        ? undefined
        : { rejectUnauthorized: false },
  })

  await client.connect()
  try {
    console.log('[migrate-role-capabilities] Verificando tabla role_capabilities...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS role_capabilities (
        id SERIAL PRIMARY KEY,
        capabilities_matrix JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by_email VARCHAR,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)

    console.log('[migrate-role-capabilities] Asegurando fila inicial con defaults seguros...')
    await client.query(
      `
      INSERT INTO role_capabilities (capabilities_matrix, updated_by_email, updated_at, created_at)
      SELECT $1::jsonb, 'system-init', NOW(), NOW()
      WHERE NOT EXISTS (SELECT 1 FROM role_capabilities LIMIT 1);
      `,
      [JSON.stringify(DEFAULT_ROLE_CAPABILITIES)],
    )

    console.log('[migrate-role-capabilities] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-role-capabilities] Error:', err)
  process.exit(1)
})
