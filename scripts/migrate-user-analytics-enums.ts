import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar enums de users y columnas de analytics_events.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function addEnumValues(enumName: string, values: string[]) {
  for (const val of values) {
    await client.query(`ALTER TYPE ${enumName} ADD VALUE IF NOT EXISTS '${val}';`)
  }
}

async function run() {
  console.log('🔄 Conectando a PostgreSQL para actualizar enums de users y columnas de analytics_events...')
  await client.connect()

  // 1. Ampliar enum_users_interests
  await addEnumValues('enum_users_interests', [
    'caribe',
    'brasil',
    'europa',
    'usa',
    'lujo',
    'all_inclusive',
    'solo_adultos',
    'familiar',
    'grupos_bodas',
    'cruceros_circuitos',
  ])

  // 2. Ampliar enum_users_tags
  await addEnumValues('enum_users_tags', [
    'promo_select',
    'vip',
    'top_producer',
    'fams',
    'webinar_activo',
    'seguimiento',
  ])

  // 3. Agregar user_id_id y metadata a analytics_events
  await client.query(`
    ALTER TABLE IF EXISTS analytics_events
      ADD COLUMN IF NOT EXISTS user_id_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS metadata JSONB;

    CREATE INDEX IF NOT EXISTS analytics_events_user_id_idx
      ON analytics_events (user_id_id);
  `)

  console.log('✅ Migración de enums de users y analytics_events (user_id_id + metadata) completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando enums/analytics_events:', err)
  process.exit(1)
})
