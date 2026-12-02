import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar Capacitaciones y ScoringSettings.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Migrando tablas de ScoringSettings, CommunityTrainings y progreso en Users...')
  await client.connect()

  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_tr_quiz_ans AS ENUM ('A', 'B', 'C', 'D');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    -- 1. Global ScoringSettings
    CREATE TABLE IF NOT EXISTS scoring_settings (
      id SERIAL PRIMARY KEY,
      poll_points NUMERIC DEFAULT 25,
      training_completion_points NUMERIC DEFAULT 80,
      capsule_watch_points NUMERIC DEFAULT 10,
      event_participation_points NUMERIC DEFAULT 40,
      tool_or_download_points NUMERIC DEFAULT 5,
      daily_tool_points_cap NUMERIC DEFAULT 25,
      frequency_visit_points NUMERIC DEFAULT 15,
      training_pass_percent NUMERIC DEFAULT 75,
      poll_badge_threshold NUMERIC DEFAULT 5,
      poll_badge_name VARCHAR DEFAULT 'Amante de las Encuestas',
      poll_badge_bonus_points NUMERIC DEFAULT 50,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- 2. Colección CommunityTrainings
    CREATE TABLE IF NOT EXISTS community_trainings (
      id SERIAL PRIMARY KEY,
      title VARCHAR NOT NULL,
      brand_or_destination VARCHAR NOT NULL,
      summary VARCHAR NOT NULL,
      cover_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      cover_image_url VARCHAR,
      badge_label VARCHAR NOT NULL DEFAULT 'Experto Certificado',
      badge_key VARCHAR,
      points_reward NUMERIC DEFAULT 80,
      estimated_total_minutes NUMERIC DEFAULT 15,
      is_active BOOLEAN DEFAULT true,
      "order" NUMERIC DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS community_trainings_cover_img_idx ON community_trainings (cover_image_id);
    CREATE INDEX IF NOT EXISTS community_trainings_created_idx ON community_trainings (created_at);
    CREATE INDEX IF NOT EXISTS community_trainings_updated_idx ON community_trainings (updated_at);

    CREATE TABLE IF NOT EXISTS community_trainings_capsules (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES community_trainings(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      title VARCHAR NOT NULL,
      duration_minutes NUMERIC DEFAULT 5,
      summary VARCHAR,
      video_url VARCHAR,
      resource_media_id INTEGER REFERENCES media(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS ct_capsules_order_idx ON community_trainings_capsules (_order);
    CREATE INDEX IF NOT EXISTS ct_capsules_parent_idx ON community_trainings_capsules (_parent_id);
    CREATE INDEX IF NOT EXISTS ct_capsules_media_idx ON community_trainings_capsules (resource_media_id);

    CREATE TABLE IF NOT EXISTS community_trainings_quiz_questions (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES community_trainings(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      question VARCHAR NOT NULL,
      option_a VARCHAR NOT NULL,
      option_b VARCHAR NOT NULL,
      option_c VARCHAR NOT NULL,
      option_d VARCHAR,
      correct_option enum_tr_quiz_ans NOT NULL DEFAULT 'A',
      explanation VARCHAR
    );

    CREATE INDEX IF NOT EXISTS ct_quiz_order_idx ON community_trainings_quiz_questions (_order);
    CREATE INDEX IF NOT EXISTS ct_quiz_parent_idx ON community_trainings_quiz_questions (_parent_id);

    -- Relación de payload_locked_documents_rels para community_trainings
    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS community_trainings_id INTEGER REFERENCES community_trainings(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS pld_rels_ct_idx ON payload_locked_documents_rels (community_trainings_id);

    -- 3. Progreso de capacitaciones e insignias dinámicas en users
    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS training_progress JSONB,
      ADD COLUMN IF NOT EXISTS earned_certifications JSONB;
  `)

  console.log('✅ Migración de ScoringSettings y CommunityTrainings completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando ScoringSettings / CommunityTrainings:', err)
  process.exit(1)
})
