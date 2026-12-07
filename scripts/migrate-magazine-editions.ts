import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar magazine_editions.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para crear tablas de Magazine Virtual (magazine_editions)...')
  await client.connect()

  await client.query(`
    -- 1. Enums
    DO $$ BEGIN
      CREATE TYPE enum_mag_ed_st AS ENUM ('draft', 'review', 'approved');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_item_type AS ENUM ('blog_post', 'highlight');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_ad_place AS ENUM ('top', 'between_articles', 'bottom');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_ad_st AS ENUM ('active', 'available', 'paused');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_page_type AS ENUM ('cover', 'destination', 'ad', 'editorial');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_page_ad_st AS ENUM ('active', 'available', 'paused');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_teaser_col AS ENUM ('green', 'blue', 'white');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_page_src AS ENUM ('editorial_blog', 'pdf_design', 'direct_image');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_pub_st AS ENUM ('draft_only', 'published_ready', 'needs_republish');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_mag_hs_zone AS ENUM ('full_page', 'top_half', 'bottom_half', 'custom');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    -- 2. Tabla principal magazine_editions
    CREATE TABLE IF NOT EXISTS magazine_editions (
      id SERIAL PRIMARY KEY,
      title VARCHAR NOT NULL,
      subtitle VARCHAR,
      cover_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      editorial_note VARCHAR,
      edition_number VARCHAR,
      period_label VARCHAR,
      slug VARCHAR,
      status enum_mag_ed_st NOT NULL DEFAULT 'draft',
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_cover_image_idx ON magazine_editions (cover_image_id);
    CREATE UNIQUE INDEX IF NOT EXISTS magazine_editions_slug_idx ON magazine_editions (slug);
    CREATE INDEX IF NOT EXISTS magazine_editions_updated_at_idx ON magazine_editions (updated_at);
    CREATE INDEX IF NOT EXISTS magazine_editions_created_at_idx ON magazine_editions (created_at);

    -- 3. Tabla hija magazine_editions_articles
    CREATE TABLE IF NOT EXISTS magazine_editions_articles (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES magazine_editions(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      item_type enum_mag_item_type NOT NULL DEFAULT 'blog_post',
      section_tag VARCHAR,
      "order" NUMERIC,
      blog_post_id INTEGER REFERENCES blog_posts(id) ON DELETE SET NULL,
      featured BOOLEAN DEFAULT false,
      custom_title VARCHAR,
      custom_excerpt VARCHAR,
      custom_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      external_url VARCHAR
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_articles_order_idx ON magazine_editions_articles (_order);
    CREATE INDEX IF NOT EXISTS magazine_editions_articles_parent_id_idx ON magazine_editions_articles (_parent_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_articles_blog_post_idx ON magazine_editions_articles (blog_post_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_articles_custom_image_idx ON magazine_editions_articles (custom_image_id);

    -- 4. Tabla hija magazine_editions_ad_slots
    CREATE TABLE IF NOT EXISTS magazine_editions_ad_slots (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES magazine_editions(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      title VARCHAR,
      alt VARCHAR,
      link_url VARCHAR,
      placement enum_mag_ad_place NOT NULL DEFAULT 'between_articles',
      position NUMERIC NOT NULL DEFAULT 1,
      status enum_mag_ad_st NOT NULL DEFAULT 'active'
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_ad_slots_order_idx ON magazine_editions_ad_slots (_order);
    CREATE INDEX IF NOT EXISTS magazine_editions_ad_slots_parent_id_idx ON magazine_editions_ad_slots (_parent_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_ad_slots_image_idx ON magazine_editions_ad_slots (image_id);

    -- 4b. Tabla hija magazine_editions_pages (Revista Táctil 20 páginas)
    CREATE TABLE IF NOT EXISTS magazine_editions_pages (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES magazine_editions(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      page_number NUMERIC,
      page_type enum_mag_page_type NOT NULL DEFAULT 'destination',
      destination_label VARCHAR,
      blog_post_id INTEGER REFERENCES blog_posts(id) ON DELETE SET NULL,
      ad_brand VARCHAR,
      ad_status enum_mag_page_ad_st DEFAULT 'active',
      title VARCHAR,
      subtitle VARCHAR,
      body VARCHAR,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      cta_label VARCHAR,
      external_url VARCHAR
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_pages_order_idx ON magazine_editions_pages (_order);
    CREATE INDEX IF NOT EXISTS magazine_editions_pages_parent_id_idx ON magazine_editions_pages (_parent_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_pages_blog_post_idx ON magazine_editions_pages (blog_post_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_pages_image_idx ON magazine_editions_pages (image_id);

    -- 4c. Tabla hija magazine_editions_cover_teasers (Avances de tapa estilo Rolling Stone)
    CREATE TABLE IF NOT EXISTS magazine_editions_cover_teasers (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES magazine_editions(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      kicker VARCHAR,
      headline VARCHAR NOT NULL,
      accent_color enum_mag_teaser_col DEFAULT 'green',
      target_page_number NUMERIC,
      blog_post_id INTEGER REFERENCES blog_posts(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_cover_teasers_order_idx ON magazine_editions_cover_teasers (_order);
    CREATE INDEX IF NOT EXISTS magazine_editions_cover_teasers_parent_id_idx ON magazine_editions_cover_teasers (_parent_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_cover_teasers_blog_post_idx ON magazine_editions_cover_teasers (blog_post_id);

    -- 4d. Columnas híbridas (PDF/Blog/Imagen) y estado de publicación final
    ALTER TABLE IF EXISTS magazine_editions
      ADD COLUMN IF NOT EXISTS publish_state enum_mag_pub_st DEFAULT 'draft_only',
      ADD COLUMN IF NOT EXISTS last_published_at TIMESTAMP(3) WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS published_pages_count NUMERIC DEFAULT 0,
      ADD COLUMN IF NOT EXISTS publish_log VARCHAR;

    ALTER TABLE IF EXISTS magazine_editions_pages
      ADD COLUMN IF NOT EXISTS source_type enum_mag_page_src NOT NULL DEFAULT 'editorial_blog',
      ADD COLUMN IF NOT EXISTS pdf_page_index NUMERIC DEFAULT 1,
      ADD COLUMN IF NOT EXISTS pdf_file_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS published_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS magazine_editions_pages_pdf_file_idx ON magazine_editions_pages (pdf_file_id);
    CREATE INDEX IF NOT EXISTS magazine_editions_pages_published_image_idx ON magazine_editions_pages (published_image_id);

    -- 4e. Video opcional por página y zonas interactivas clicables (hotspots)
    ALTER TABLE IF EXISTS magazine_editions_pages
      ADD COLUMN IF NOT EXISTS video_file_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS magazine_editions_pages_video_file_idx ON magazine_editions_pages (video_file_id);

    CREATE TABLE IF NOT EXISTS magazine_editions_pages_hotspots (
      _order INTEGER NOT NULL,
      _parent_id VARCHAR NOT NULL REFERENCES magazine_editions_pages(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR,
      zone_type enum_mag_hs_zone NOT NULL DEFAULT 'custom',
      x NUMERIC DEFAULT 10,
      y NUMERIC DEFAULT 15,
      width NUMERIC DEFAULT 80,
      height NUMERIC DEFAULT 25,
      has_link BOOLEAN DEFAULT true,
      show_badge BOOLEAN DEFAULT false,
      url VARCHAR
    );

    CREATE INDEX IF NOT EXISTS magazine_editions_pages_hotspots_order_idx ON magazine_editions_pages_hotspots (_order);
    CREATE INDEX IF NOT EXISTS magazine_editions_pages_hotspots_parent_id_idx ON magazine_editions_pages_hotspots (_parent_id);

    -- 5. Relación en payload_locked_documents_rels
    ALTER TABLE IF EXISTS payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS magazine_editions_id INTEGER REFERENCES magazine_editions(id) ON DELETE CASCADE;

    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_magazine_editions_id_idx
      ON payload_locked_documents_rels (magazine_editions_id);
  `)

  console.log('✅ Migración de Magazine Virtual (magazine_editions) completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando magazine_editions:', err)
  process.exit(1)
})
