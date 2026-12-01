import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar ai_generations y cuotas IA.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar cuotas IA en users y crear ai_generations...')
  await client.connect()

  await client.query(`
    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS daily_ai_limit NUMERIC DEFAULT 5,
      ADD COLUMN IF NOT EXISTS daily_ai_usage_count NUMERIC DEFAULT 0,
      ADD COLUMN IF NOT EXISTS last_ai_usage_date VARCHAR;

    DO $$ BEGIN
      CREATE TYPE enum_ai_gen_tool AS ENUM ('itinerary', 'social_copy');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TYPE enum_ai_gen_tool ADD VALUE IF NOT EXISTS 'social_copy';

    CREATE TABLE IF NOT EXISTS ai_generations (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tool enum_ai_gen_tool DEFAULT 'itinerary',
      destination VARCHAR NOT NULL,
      travel_month VARCHAR,
      travel_profile VARCHAR,
      hotel_type VARCHAR,
      included_services VARCHAR,
      interests VARCHAR,
      result_json JSONB,
      result_text VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS ai_generations_user_idx ON ai_generations (user_id);
    CREATE INDEX IF NOT EXISTS ai_generations_updated_at_idx ON ai_generations (updated_at);
    CREATE INDEX IF NOT EXISTS ai_generations_created_at_idx ON ai_generations (created_at);

    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS ai_generations_id INTEGER REFERENCES ai_generations(id) ON DELETE CASCADE;

    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_ai_generations_id_idx
      ON payload_locked_documents_rels (ai_generations_id);
  `)

  console.log('✅ Migración de ai_generations y cuotas IA completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando ai_generations:', err)
  process.exit(1)
})
