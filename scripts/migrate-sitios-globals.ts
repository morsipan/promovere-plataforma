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
    console.log('[migrate-sitios-globals] Migrando Footer Comunidad en footer...')
    await client.query(`
      ALTER TABLE IF EXISTS footer
      ADD COLUMN IF NOT EXISTS community_footer_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS community_footer_logo_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS community_footer_logo_type_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS community_footer_brand_description VARCHAR,
      ADD COLUMN IF NOT EXISTS community_footer_copyright_text VARCHAR,
      ADD COLUMN IF NOT EXISTS community_footer_disclaimer_text VARCHAR;
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS ft_com_cols (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES footer(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        title VARCHAR NOT NULL
      );
      CREATE INDEX IF NOT EXISTS ft_com_cols_order_idx ON ft_com_cols (_order);
      CREATE INDEX IF NOT EXISTS ft_com_cols_parent_id_idx ON ft_com_cols (_parent_id);

      CREATE TABLE IF NOT EXISTS ft_com_links (
        _order INTEGER NOT NULL,
        _parent_id VARCHAR NOT NULL REFERENCES ft_com_cols(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        label VARCHAR NOT NULL,
        href VARCHAR NOT NULL
      );
      CREATE INDEX IF NOT EXISTS ft_com_links_order_idx ON ft_com_links (_order);
      CREATE INDEX IF NOT EXISTS ft_com_links_parent_id_idx ON ft_com_links (_parent_id);
    `)

    console.log('[migrate-sitios-globals] Migrando Branding, Fondos y Avanzadas en site_settings...')
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_ss_bg_cat') THEN
          CREATE TYPE enum_ss_bg_cat AS ENUM ('general', 'hero', 'banner', 'comunidad');
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_ss_notion_mode') THEN
          CREATE TYPE enum_ss_notion_mode AS ENUM ('auto', 'manual');
        END IF;
      END$$;
    `)

    await client.query(`
      ALTER TABLE IF EXISTS site_settings
      ADD COLUMN IF NOT EXISTS brand_logo_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS brand_isotype_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS brand_primary_color VARCHAR DEFAULT '#1b87c7',
      ADD COLUMN IF NOT EXISTS brand_secondary_color VARCHAR DEFAULT '#3cac59',
      ADD COLUMN IF NOT EXISTS brand_dark_color VARCHAR DEFAULT '#4d4e4f',
      ADD COLUMN IF NOT EXISTS brand_light_color VARCHAR DEFAULT '#f9f9f9',
      ADD COLUMN IF NOT EXISTS advanced_config_notion_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS advanced_config_gmail_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS advanced_config_gemini_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS advanced_config_notion_sync_mode enum_ss_notion_mode DEFAULT 'auto',
      ADD COLUMN IF NOT EXISTS advanced_config_gmail_from_name VARCHAR DEFAULT 'Promovêre',
      ADD COLUMN IF NOT EXISTS advanced_config_integration_notes VARCHAR;
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS ss_bg_repo (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES site_settings(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        name VARCHAR NOT NULL,
        category enum_ss_bg_cat DEFAULT 'general',
        notes VARCHAR,
        image_id INTEGER REFERENCES media(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS ss_bg_repo_order_idx ON ss_bg_repo (_order);
      CREATE INDEX IF NOT EXISTS ss_bg_repo_parent_id_idx ON ss_bg_repo (_parent_id);
      CREATE INDEX IF NOT EXISTS ss_bg_repo_image_idx ON ss_bg_repo (image_id);

      CREATE TABLE IF NOT EXISTS ss_integrations (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES site_settings(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        name VARCHAR NOT NULL,
        provider VARCHAR,
        env_var_reference VARCHAR,
        enabled BOOLEAN DEFAULT true,
        notes VARCHAR
      );
      CREATE INDEX IF NOT EXISTS ss_integrations_order_idx ON ss_integrations (_order);
      CREATE INDEX IF NOT EXISTS ss_integrations_parent_id_idx ON ss_integrations (_parent_id);
    `)

    console.log('[migrate-sitios-globals] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-sitios-globals] Error:', err)
  process.exit(1)
})
