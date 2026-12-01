import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar faqAppearance en footer.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para agregar columnas faq_appearance_* en footer...')
  await client.connect()

  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_footer_faq_bg_style AS ENUM ('solid', 'gradient', 'image');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_footer_faq_bg_color AS ENUM (
        'blanco_humo', 'blanco_puro', 'gris_antracita', 'azul_brillante', 'verde_corporativo'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE footer
      ADD COLUMN IF NOT EXISTS faq_appearance_background_style enum_footer_faq_bg_style DEFAULT 'solid',
      ADD COLUMN IF NOT EXISTS faq_appearance_background_color enum_footer_faq_bg_color DEFAULT 'blanco_humo',
      ADD COLUMN IF NOT EXISTS faq_appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS faq_appearance_overlay_color VARCHAR DEFAULT 'antracita',
      ADD COLUMN IF NOT EXISTS faq_appearance_overlay_intensity NUMERIC DEFAULT 55;

    CREATE INDEX IF NOT EXISTS footer_faq_appearance_faq_appearance_background_image_idx
      ON footer (faq_appearance_background_image_id);
  `)

  console.log('✅ Migración de faqAppearance en footer completada.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando faqAppearance en footer:', err)
  process.exit(1)
})
