import { Client } from 'pg'
import { getPayload } from 'payload'

process.loadEnvFile?.('.env')

async function run() {
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URI
  if (!databaseUrl) {
    throw new Error('Falta DATABASE_URL o DATABASE_URI en .env')
  }

  const client = new Client({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
      ? undefined
      : { rejectUnauthorized: false },
  })

  await client.connect()
  try {
    console.log('[migrate] Verificando columna users.agenda_url...')
    await client.query(`
      ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS agenda_url VARCHAR;
    `)

    console.log('[migrate] Verificando tabla project_progress_overrides...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_progress_overrides (
        id INTEGER PRIMARY KEY DEFAULT 1,
        stage_progress INTEGER,
        executive_note TEXT,
        item_statuses JSONB NOT NULL DEFAULT '{}'::jsonb,
        item_notes JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)

    console.log('[migrate] Migración SQL completada.')
  } finally {
    await client.end()
  }

  console.log('[pm-setup] Inicializando Payload para verificar projectmanager@promovere.com.ar...')
  const configModule = await import('../payload.config')
  const payload = await getPayload({ config: configModule.default })

  const pmEmail = 'projectmanager@promovere.com.ar'
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: pmEmail } },
    limit: 1,
    overrideAccess: true,
  })

  if (existing.docs.length > 0) {
    const pmUser = existing.docs[0] as any
    await payload.update({
      collection: 'users',
      id: pmUser.id,
      data: {
        role: 'admin',
        name: pmUser.name || 'Project Manager',
        firstName: pmUser.firstName || 'Project',
        lastName: pmUser.lastName || 'Manager',
        approvalStatus: 'approved',
        verified: true,
      },
      overrideAccess: true,
      context: {
        skipNotionSync: true,
        skipApprovalWelcomeEmail: true,
      },
    })
    console.log(`[pm-setup] Cuenta existente actualizada y validada como admin: ${pmEmail} (id=${pmUser.id})`)
  } else {
    const created = await payload.create({
      collection: 'users',
      data: {
        email: pmEmail,
        password: process.env.PM_INITIAL_PASSWORD || '121212',
        role: 'admin',
        name: 'Project Manager',
        firstName: 'Project',
        lastName: 'Manager',
        approvalStatus: 'approved',
        verified: true,
      },
      overrideAccess: true,
      context: {
        skipNotionSync: true,
        skipApprovalWelcomeEmail: true,
      },
    })
    console.log(`[pm-setup] Cuenta creada como admin: ${pmEmail} (id=${created.id})`)
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('[migrate-agenda-and-pm] Error:', err)
  process.exit(1)
})
