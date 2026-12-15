import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar los bloques modulares de representations.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar estructura 100% editable de representations...')
  await client.connect()

  await client.query(`
    -- 1. Enums para customCtas
    DO $$ BEGIN
      CREATE TYPE enum_rep_cta_type AS ENUM ('multimedia_drive', 'documentation', 'connectivity', 'training', 'contract', 'custom');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_rep_cta_src AS ENUM ('external_url', 'media_file');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_rep_cta_vis AS ENUM ('all', 'mayorista', 'minorista');
    EXCEPTION WHEN duplicate_object THEN null;
    END $$;

    -- 2. Columnas escalares / grupos en representations y representations_key_stats
    ALTER TABLE IF EXISTS representations
      ADD COLUMN IF NOT EXISTS back_to_community_label VARCHAR DEFAULT 'Volver a Comunidad',
      ADD COLUMN IF NOT EXISTS back_to_community_url VARCHAR DEFAULT '/comunidad#reps',
      ADD COLUMN IF NOT EXISTS intro_title VARCHAR,
      ADD COLUMN IF NOT EXISTS strategic_alliance_enabled BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS strategic_alliance_partner_name VARCHAR,
      ADD COLUMN IF NOT EXISTS strategic_alliance_partner_logo_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS strategic_alliance_description VARCHAR,
      ADD COLUMN IF NOT EXISTS featured_video_title VARCHAR,
      ADD COLUMN IF NOT EXISTS featured_video_youtube_or_embed_url VARCHAR,
      ADD COLUMN IF NOT EXISTS featured_video_fallback_notice VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_meta_title VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_meta_description VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_aeo_summary VARCHAR;

    CREATE INDEX IF NOT EXISTS representations_strategic_alliance_partner_logo_idx
      ON representations (strategic_alliance_partner_logo_id);

    ALTER TABLE IF EXISTS representations_key_stats
      ADD COLUMN IF NOT EXISTS sublabel VARCHAR;

    -- 3. Arrays: customCtas y promoSelectCustom
    CREATE TABLE IF NOT EXISTS representations_custom_ctas (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR NOT NULL,
      cta_type enum_rep_cta_type DEFAULT 'multimedia_drive',
      action_source enum_rep_cta_src DEFAULT 'external_url',
      visible_for enum_rep_cta_vis DEFAULT 'all',
      requires_login BOOLEAN DEFAULT true,
      url VARCHAR,
      media_file_id INTEGER REFERENCES media(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS representations_custom_ctas_order_idx ON representations_custom_ctas (_order);
    CREATE INDEX IF NOT EXISTS representations_custom_ctas_parent_id_idx ON representations_custom_ctas (_parent_id);
    CREATE INDEX IF NOT EXISTS representations_custom_ctas_media_file_idx ON representations_custom_ctas (media_file_id);

    CREATE TABLE IF NOT EXISTS representations_promo_select_custom (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      operator_name VARCHAR NOT NULL,
      tag VARCHAR,
      operator_logo_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      promo_url VARCHAR NOT NULL
    );
    CREATE INDEX IF NOT EXISTS representations_promo_select_custom_order_idx ON representations_promo_select_custom (_order);
    CREATE INDEX IF NOT EXISTS representations_promo_select_custom_parent_id_idx ON representations_promo_select_custom (_parent_id);
    CREATE INDEX IF NOT EXISTS representations_promo_select_custom_logo_idx ON representations_promo_select_custom (operator_logo_id);

    -- 4. Bloques modulares de sections
    -- 4.1 photoGallery
    CREATE TABLE IF NOT EXISTS representations_blocks_photo_gallery (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      title VARCHAR,
      subtitle VARCHAR,
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_pg_order_idx ON representations_blocks_photo_gallery (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_pg_parent_idx ON representations_blocks_photo_gallery (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_pg_path_idx ON representations_blocks_photo_gallery (_path);

    CREATE TABLE IF NOT EXISTS representations_blocks_photo_gallery_images (
      _order INTEGER NOT NULL,
      _parent_id VARCHAR NOT NULL REFERENCES representations_blocks_photo_gallery(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      image_url VARCHAR,
      caption VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_pg_img_order_idx ON representations_blocks_photo_gallery_images (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_pg_img_parent_idx ON representations_blocks_photo_gallery_images (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_pg_img_media_idx ON representations_blocks_photo_gallery_images (image_id);

    -- 4.2 visualHighlights
    CREATE TABLE IF NOT EXISTS representations_blocks_visual_highlights (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      title VARCHAR,
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_vh_order_idx ON representations_blocks_visual_highlights (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_vh_parent_idx ON representations_blocks_visual_highlights (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_vh_path_idx ON representations_blocks_visual_highlights (_path);

    CREATE TABLE IF NOT EXISTS representations_blocks_visual_highlights_items (
      _order INTEGER NOT NULL,
      _parent_id VARCHAR NOT NULL REFERENCES representations_blocks_visual_highlights(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      image_url VARCHAR,
      title VARCHAR NOT NULL,
      description VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_vh_it_order_idx ON representations_blocks_visual_highlights_items (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_vh_it_parent_idx ON representations_blocks_visual_highlights_items (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_vh_it_media_idx ON representations_blocks_visual_highlights_items (image_id);

    -- 4.3 propertiesCarousel
    CREATE TABLE IF NOT EXISTS representations_blocks_properties_carousel (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      title VARCHAR,
      subtitle VARCHAR,
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_pc_order_idx ON representations_blocks_properties_carousel (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_pc_parent_idx ON representations_blocks_properties_carousel (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_pc_path_idx ON representations_blocks_properties_carousel (_path);

    CREATE TABLE IF NOT EXISTS representations_blocks_properties_carousel_slides (
      _order INTEGER NOT NULL,
      _parent_id VARCHAR NOT NULL REFERENCES representations_blocks_properties_carousel(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      image_url VARCHAR,
      name VARCHAR NOT NULL,
      location_tag VARCHAR,
      description VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_pc_sl_order_idx ON representations_blocks_properties_carousel_slides (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_pc_sl_parent_idx ON representations_blocks_properties_carousel_slides (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_pc_sl_media_idx ON representations_blocks_properties_carousel_slides (image_id);

    -- 4.4 differentialsGrid
    CREATE TABLE IF NOT EXISTS representations_blocks_differentials_grid (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      badge VARCHAR,
      title VARCHAR NOT NULL,
      subtitle VARCHAR,
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_dg_order_idx ON representations_blocks_differentials_grid (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_dg_parent_idx ON representations_blocks_differentials_grid (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_dg_path_idx ON representations_blocks_differentials_grid (_path);

    CREATE TABLE IF NOT EXISTS representations_blocks_differentials_grid_items (
      _order INTEGER NOT NULL,
      _parent_id VARCHAR NOT NULL REFERENCES representations_blocks_differentials_grid(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      title VARCHAR NOT NULL,
      description VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_dg_it_order_idx ON representations_blocks_differentials_grid_items (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_dg_it_parent_idx ON representations_blocks_differentials_grid_items (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_dg_it_media_idx ON representations_blocks_differentials_grid_items (image_id);

    -- 4.5 virtualTourVr
    CREATE TABLE IF NOT EXISTS representations_blocks_virtual_tour_vr (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      title VARCHAR DEFAULT 'Recorrido Virtual 360°',
      description VARCHAR,
      vr_embed_url VARCHAR NOT NULL,
      cta_label VARCHAR DEFAULT 'Abrir experiencia VR en pantalla completa',
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_vr_order_idx ON representations_blocks_virtual_tour_vr (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_vr_parent_idx ON representations_blocks_virtual_tour_vr (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_vr_path_idx ON representations_blocks_virtual_tour_vr (_path);

    -- 4.6 closingHighlightBanner
    CREATE TABLE IF NOT EXISTS representations_blocks_closing_highlight_banner (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      title VARCHAR NOT NULL,
      subtitle VARCHAR,
      background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      cta_label VARCHAR,
      cta_url VARCHAR,
      block_name VARCHAR
    );
    CREATE INDEX IF NOT EXISTS rep_blk_cb_order_idx ON representations_blocks_closing_highlight_banner (_order);
    CREATE INDEX IF NOT EXISTS rep_blk_cb_parent_idx ON representations_blocks_closing_highlight_banner (_parent_id);
    CREATE INDEX IF NOT EXISTS rep_blk_cb_path_idx ON representations_blocks_closing_highlight_banner (_path);
    CREATE INDEX IF NOT EXISTS rep_blk_cb_bg_idx ON representations_blocks_closing_highlight_banner (background_image_id);
  `)

  console.log('✅ Migración modular de representations completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando representations modular:', err)
  process.exit(1)
})
