import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar los campos SEO y AEO.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar campos SEO & AEO en pages, blog_posts y press_items...')
  await client.connect()

  await client.query(`
    -- 1. Pages: grupo AEO (SEO ya existe vía @payloadcms/plugin-seo)
    ALTER TABLE IF EXISTS pages
      ADD COLUMN IF NOT EXISTS aeo_summary VARCHAR,
      ADD COLUMN IF NOT EXISTS aeo_target_query VARCHAR;

    CREATE TABLE IF NOT EXISTS pages_aeo_key_takeaways (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      point VARCHAR
    );
    CREATE INDEX IF NOT EXISTS pages_aeo_key_takeaways_order_idx ON pages_aeo_key_takeaways (_order);
    CREATE INDEX IF NOT EXISTS pages_aeo_key_takeaways_parent_id_idx ON pages_aeo_key_takeaways (_parent_id);

    CREATE TABLE IF NOT EXISTS pages_aeo_faqs (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      question VARCHAR,
      answer VARCHAR
    );
    CREATE INDEX IF NOT EXISTS pages_aeo_faqs_order_idx ON pages_aeo_faqs (_order);
    CREATE INDEX IF NOT EXISTS pages_aeo_faqs_parent_id_idx ON pages_aeo_faqs (_parent_id);

    -- 2. BlogPosts: grupos SEO + AEO
    ALTER TABLE IF EXISTS blog_posts
      ADD COLUMN IF NOT EXISTS seo_meta_title VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_meta_description VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_og_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS aeo_summary VARCHAR,
      ADD COLUMN IF NOT EXISTS aeo_target_query VARCHAR;

    CREATE INDEX IF NOT EXISTS blog_posts_seo_og_image_idx ON blog_posts (seo_og_image_id);

    CREATE TABLE IF NOT EXISTS blog_posts_aeo_key_takeaways (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      point VARCHAR
    );
    CREATE INDEX IF NOT EXISTS blog_posts_aeo_key_takeaways_order_idx ON blog_posts_aeo_key_takeaways (_order);
    CREATE INDEX IF NOT EXISTS blog_posts_aeo_key_takeaways_parent_id_idx ON blog_posts_aeo_key_takeaways (_parent_id);

    -- 3. PressItems: grupos SEO + AEO
    ALTER TABLE IF EXISTS press_items
      ADD COLUMN IF NOT EXISTS seo_meta_title VARCHAR,
      ADD COLUMN IF NOT EXISTS seo_meta_description VARCHAR,
      ADD COLUMN IF NOT EXISTS aeo_summary VARCHAR;

    CREATE TABLE IF NOT EXISTS press_items_aeo_key_takeaways (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES press_items(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      point VARCHAR
    );
    CREATE INDEX IF NOT EXISTS press_items_aeo_key_takeaways_order_idx ON press_items_aeo_key_takeaways (_order);
    CREATE INDEX IF NOT EXISTS press_items_aeo_key_takeaways_parent_id_idx ON press_items_aeo_key_takeaways (_parent_id);
  `)

  console.log('✅ Migración SEO & AEO completada con éxito en pages, blog_posts y press_items.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando campos SEO & AEO:', err)
  process.exit(1)
})
