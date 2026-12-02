import pg from 'pg'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar blog_settings.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar columnas ampliadas de blog_settings...')
  await client.connect()

  await client.query(`
    DO $$ BEGIN CREATE TYPE enum_bs_blog_align AS ENUM ('left', 'center'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_blog_theme AS ENUM ('light', 'dark'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_blog_bg AS ENUM ('#f9f9f9', '#ffffff', '#4d4e4f', '#1b87c7', '#3cac59'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_blog_ovl_clr AS ENUM ('#4d4e4f', '#1b87c7', '#000000'); EXCEPTION WHEN duplicate_object THEN null; END $$;

    DO $$ BEGIN CREATE TYPE enum_bs_press_align AS ENUM ('left', 'center'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_press_theme AS ENUM ('light', 'dark'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_press_bg AS ENUM ('#f9f9f9', '#ffffff', '#4d4e4f', '#1b87c7', '#3cac59'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_press_ovl_clr AS ENUM ('#4d4e4f', '#1b87c7', '#000000'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_press_bdg_clr AS ENUM ('#1b87c7', '#3cac59', '#4d4e4f'); EXCEPTION WHEN duplicate_object THEN null; END $$;

    DO $$ BEGIN CREATE TYPE enum_bs_cnt_align AS ENUM ('left', 'center'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_cnt_theme AS ENUM ('light', 'dark'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_cnt_bg AS ENUM ('#f9f9f9', '#ffffff', '#4d4e4f', '#1b87c7', '#3cac59'); EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN CREATE TYPE enum_bs_cnt_ovl_clr AS ENUM ('#4d4e4f', '#1b87c7', '#000000'); EXCEPTION WHEN duplicate_object THEN null; END $$;

    ALTER TABLE IF EXISTS blog_settings
      ADD COLUMN IF NOT EXISTS blog_eyebrow VARCHAR DEFAULT 'PROMO NEWS • ACTUALIDAD DEL TRADE',
      ADD COLUMN IF NOT EXISTS blog_header_align enum_bs_blog_align DEFAULT 'left',
      ADD COLUMN IF NOT EXISTS blog_header_theme enum_bs_blog_theme DEFAULT 'light',
      ADD COLUMN IF NOT EXISTS blog_header_bg_color enum_bs_blog_bg DEFAULT '#f9f9f9',
      ADD COLUMN IF NOT EXISTS blog_header_bg_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS blog_header_overlay_opacity NUMERIC DEFAULT 50,
      ADD COLUMN IF NOT EXISTS blog_header_overlay_color enum_bs_blog_ovl_clr DEFAULT '#4d4e4f',
      ADD COLUMN IF NOT EXISTS show_reading_time BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS show_brand_filter BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS show_search BOOLEAN DEFAULT true,

      ADD COLUMN IF NOT EXISTS press_eyebrow VARCHAR DEFAULT 'PRENSA Y APARICIONES EN MEDIOS',
      ADD COLUMN IF NOT EXISTS press_title VARCHAR DEFAULT 'Promovêre en los Medios Especializados',
      ADD COLUMN IF NOT EXISTS press_subtitle VARCHAR DEFAULT 'Coberturas, lanzamientos y presencia de nuestras marcas representadas en los principales medios de turismo de Latinoamérica.',
      ADD COLUMN IF NOT EXISTS press_header_align enum_bs_press_align DEFAULT 'left',
      ADD COLUMN IF NOT EXISTS press_header_theme enum_bs_press_theme DEFAULT 'dark',
      ADD COLUMN IF NOT EXISTS press_header_bg_color enum_bs_press_bg DEFAULT '#4d4e4f',
      ADD COLUMN IF NOT EXISTS press_header_bg_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS press_header_overlay_opacity NUMERIC DEFAULT 50,
      ADD COLUMN IF NOT EXISTS press_header_overlay_color enum_bs_press_ovl_clr DEFAULT '#4d4e4f',
      ADD COLUMN IF NOT EXISTS press_show_search BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS press_show_media_filter BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS press_show_dates BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS press_badge_color enum_bs_press_bdg_clr DEFAULT '#1b87c7',
      ADD COLUMN IF NOT EXISTS press_external_cta_label VARCHAR DEFAULT 'Leer nota en el medio',

      ADD COLUMN IF NOT EXISTS contents_eyebrow VARCHAR DEFAULT 'ENTREVISTAS Y COBERTURAS',
      ADD COLUMN IF NOT EXISTS contents_title VARCHAR DEFAULT 'Entrevistas, Ferias y Coberturas Audiovisuales',
      ADD COLUMN IF NOT EXISTS contents_subtitle VARCHAR DEFAULT 'Reviví nuestras entrevistas en medios, programas especiales de destinos y coberturas audiovisuales de la industria turística.',
      ADD COLUMN IF NOT EXISTS contents_header_align enum_bs_cnt_align DEFAULT 'left',
      ADD COLUMN IF NOT EXISTS contents_header_theme enum_bs_cnt_theme DEFAULT 'light',
      ADD COLUMN IF NOT EXISTS contents_header_bg_color enum_bs_cnt_bg DEFAULT '#f9f9f9',
      ADD COLUMN IF NOT EXISTS contents_header_bg_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS contents_header_overlay_opacity NUMERIC DEFAULT 50,
      ADD COLUMN IF NOT EXISTS contents_header_overlay_color enum_bs_cnt_ovl_clr DEFAULT '#4d4e4f';

    CREATE INDEX IF NOT EXISTS blog_settings_blog_hdr_img_idx ON blog_settings (blog_header_bg_image_id);
    CREATE INDEX IF NOT EXISTS blog_settings_press_hdr_img_idx ON blog_settings (press_header_bg_image_id);
    CREATE INDEX IF NOT EXISTS blog_settings_cnt_hdr_img_idx ON blog_settings (contents_header_bg_image_id);
  `)

  console.log('✅ Migración ampliada de blog_settings completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando blog_settings:', err)
  process.exit(1)
})
