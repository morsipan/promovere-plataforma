import { Client } from 'pg'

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
    console.log('[migrate-ai-settings] Verificando enum enum_ai_settings_active_gemini_model...')
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_ai_settings_active_gemini_model') THEN
          CREATE TYPE enum_ai_settings_active_gemini_model AS ENUM (
            'gemini-2.5-flash',
            'gemini-2.5-flash-lite',
            'gemini-2.5-pro'
          );
        END IF;
      END$$;
    `)

    console.log('[migrate-ai-settings] Verificando tabla ai_settings...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_settings (
        id SERIAL PRIMARY KEY,
        active_gemini_model enum_ai_settings_active_gemini_model NOT NULL DEFAULT 'gemini-2.5-flash',
        custom_gemini_model VARCHAR,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)

    console.log('[migrate-ai-settings] Asegurando fila inicial en ai_settings...')
    await client.query(`
      INSERT INTO ai_settings (active_gemini_model, custom_gemini_model)
      SELECT 'gemini-2.5-flash'::enum_ai_settings_active_gemini_model, NULL
      WHERE NOT EXISTS (SELECT 1 FROM ai_settings LIMIT 1);
    `)

    console.log('[migrate-ai-settings] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-ai-settings] Error:', err)
  process.exit(1)
})
