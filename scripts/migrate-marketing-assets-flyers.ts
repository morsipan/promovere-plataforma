import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar marketing_assets y flyer_templates.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para crear marketing_assets, flyer_templates y welcome_canva_guide_url...')
  await client.connect()

  await client.query(`
    -- 1. Enums para marketing_assets
    DO $$ BEGIN
      CREATE TYPE enum_mkt_asset_type AS ENUM ('video_reel', 'image_post', 'image_story', 'kit_pdf');
    EXCEPTION WHEN duplicate_object THEN null; END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mkt_asset_brand AS ENUM (
        'Caribe Mexicano', 'Atelier de Hoteles', 'Hoteles Solaris', 'Enjoy Travel Group',
        'Islas Caimán', 'Xplorer USA', 'Mais Brasil', 'Hellenic Travel Network', 'General'
      );
    EXCEPTION WHEN duplicate_object THEN null; END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mkt_asset_vis AS ENUM ('mayorista', 'minorista');
    EXCEPTION WHEN duplicate_object THEN null; END $$;

    CREATE TABLE IF NOT EXISTS marketing_assets (
      id SERIAL PRIMARY KEY,
      title VARCHAR NOT NULL,
      asset_type enum_mkt_asset_type NOT NULL DEFAULT 'image_post',
      destination_or_brand enum_mkt_asset_brand NOT NULL DEFAULT 'General',
      file_id INTEGER NOT NULL REFERENCES media(id) ON DELETE SET NULL,
      thumbnail_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      suggested_caption VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS marketing_assets_file_idx ON marketing_assets (file_id);
    CREATE INDEX IF NOT EXISTS marketing_assets_thumbnail_idx ON marketing_assets (thumbnail_id);
    CREATE INDEX IF NOT EXISTS marketing_assets_updated_at_idx ON marketing_assets (updated_at);
    CREATE INDEX IF NOT EXISTS marketing_assets_created_at_idx ON marketing_assets (created_at);

    CREATE TABLE IF NOT EXISTS marketing_assets_visible_for (
      "order" INTEGER NOT NULL,
      parent_id INTEGER NOT NULL REFERENCES marketing_assets(id) ON DELETE CASCADE,
      value enum_mkt_asset_vis,
      id SERIAL PRIMARY KEY
    );
    CREATE INDEX IF NOT EXISTS marketing_assets_visible_for_order_idx ON marketing_assets_visible_for ("order");
    CREATE INDEX IF NOT EXISTS marketing_assets_visible_for_parent_idx ON marketing_assets_visible_for (parent_id);

    -- 2. Enums y tabla para flyer_templates
    DO $$ BEGIN
      CREATE TYPE enum_flyer_ratio AS ENUM ('post_1_1', 'story_9_16');
    EXCEPTION WHEN duplicate_object THEN null; END $$;

    DO $$ BEGIN
      CREATE TYPE enum_flyer_accent AS ENUM ('#3cac59', '#1b87c7');
    EXCEPTION WHEN duplicate_object THEN null; END $$;

    CREATE TABLE IF NOT EXISTS flyer_templates (
      id SERIAL PRIMARY KEY,
      name VARCHAR NOT NULL,
      aspect_ratio enum_flyer_ratio NOT NULL DEFAULT 'post_1_1',
      accent_color enum_flyer_accent NOT NULL DEFAULT '#3cac59',
      overlay_opacity NUMERIC DEFAULT 35,
      background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      default_headline VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS flyer_templates_background_image_idx ON flyer_templates (background_image_id);
    CREATE INDEX IF NOT EXISTS flyer_templates_updated_at_idx ON flyer_templates (updated_at);
    CREATE INDEX IF NOT EXISTS flyer_templates_created_at_idx ON flyer_templates (created_at);

    -- 3. Columna opcional en community_settings
    ALTER TABLE IF EXISTS community_settings
      ADD COLUMN IF NOT EXISTS welcome_canva_guide_url VARCHAR;

    -- 4. Columnas en payload_locked_documents_rels
    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS marketing_assets_id INTEGER REFERENCES marketing_assets(id) ON DELETE CASCADE,
      ADD COLUMN IF NOT EXISTS flyer_templates_id INTEGER REFERENCES flyer_templates(id) ON DELETE CASCADE;

    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_marketing_assets_id_idx
      ON payload_locked_documents_rels (marketing_assets_id);
    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_flyer_templates_id_idx
      ON payload_locked_documents_rels (flyer_templates_id);
  `)

  console.log('✅ Migración de marketing_assets, flyer_templates y community_settings completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando marketing_assets/flyer_templates:', err)
  process.exit(1)
})
