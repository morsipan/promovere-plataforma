import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar Contracts, Users scoring/badges, CommunityPolls y PromoSelectLinks.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar Contracts, Scoring/Badges, CommunityPolls y PromoSelectLinks...')
  await client.connect()

  // 1. Contracts: agregar 'en_renovacion' al enum + columnas operational_conditions y attachment_id
  await client.query(`
    ALTER TYPE enum_contracts_status ADD VALUE IF NOT EXISTS 'en_renovacion';

    ALTER TABLE IF EXISTS contracts
      ADD COLUMN IF NOT EXISTS operational_conditions VARCHAR,
      ADD COLUMN IF NOT EXISTS attachment_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS contracts_attachment_idx ON contracts (attachment_id);
  `)

  // 2. Users: scoring_points, daily_tool_points_count, last_tool_points_date y tabla users_badges
  await client.query(`
    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS scoring_points NUMERIC DEFAULT 0,
      ADD COLUMN IF NOT EXISTS daily_tool_points_count NUMERIC DEFAULT 0,
      ADD COLUMN IF NOT EXISTS last_tool_points_date VARCHAR;

    DO $$ BEGIN
      CREATE TYPE enum_users_badges AS ENUM (
        'promo_select',
        'elite_partner',
        'top_learner',
        'embajador_comunidad'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS users_badges (
      "order" INTEGER NOT NULL,
      parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      value enum_users_badges,
      id SERIAL PRIMARY KEY
    );
    CREATE INDEX IF NOT EXISTS users_badges_order_idx ON users_badges ("order");
    CREATE INDEX IF NOT EXISTS users_badges_parent_idx ON users_badges (parent_id);
  `)

  // 3. CommunityPolls + opciones
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_community_polls_category_tag AS ENUM (
        'lujo',
        'caribe',
        'brasil',
        'europa',
        'usa',
        'all_inclusive',
        'solo_adultos',
        'familiar',
        'grupos_bodas',
        'cruceros_circuitos'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS community_polls (
      id SERIAL PRIMARY KEY,
      question VARCHAR NOT NULL,
      category_tag enum_community_polls_category_tag,
      points_reward NUMERIC DEFAULT 25,
      is_active BOOLEAN DEFAULT true,
      expires_at TIMESTAMP(3) WITH TIME ZONE,
      voted_users JSONB,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS community_polls_updated_at_idx ON community_polls (updated_at);
    CREATE INDEX IF NOT EXISTS community_polls_created_at_idx ON community_polls (created_at);

    CREATE TABLE IF NOT EXISTS community_polls_options (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES community_polls(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR NOT NULL,
      votes_count NUMERIC DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS community_polls_options_order_idx ON community_polls_options (_order);
    CREATE INDEX IF NOT EXISTS community_polls_options_parent_id_idx ON community_polls_options (_parent_id);

    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS community_polls_id INTEGER REFERENCES community_polls(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_community_polls_id_idx
      ON payload_locked_documents_rels (community_polls_id);
  `)

  // 4. PromoSelectLinks
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_promo_select_links_status AS ENUM (
        'pending',
        'approved',
        'expired'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS promo_select_links (
      id SERIAL PRIMARY KEY,
      campaign_title VARCHAR NOT NULL,
      mayorista_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status enum_promo_select_links_status NOT NULL DEFAULT 'pending',
      brand_or_rep_id INTEGER REFERENCES representations(id) ON DELETE SET NULL,
      brand_name VARCHAR,
      external_promo_url VARCHAR NOT NULL,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS promo_select_links_mayorista_user_idx ON promo_select_links (mayorista_user_id);
    CREATE INDEX IF NOT EXISTS promo_select_links_brand_or_rep_idx ON promo_select_links (brand_or_rep_id);
    CREATE INDEX IF NOT EXISTS promo_select_links_updated_at_idx ON promo_select_links (updated_at);
    CREATE INDEX IF NOT EXISTS promo_select_links_created_at_idx ON promo_select_links (created_at);

    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS promo_select_links_id INTEGER REFERENCES promo_select_links(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_promo_select_links_id_idx
      ON payload_locked_documents_rels (promo_select_links_id);
  `)

  console.log('✅ Migración de Contracts, Scoring/Badges, CommunityPolls y PromoSelectLinks completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando Contracts/Polls/PromoSelect:', err)
  process.exit(1)
})
