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
    console.log('[migrate-blog-settings-lists] Verificando columnas en blog_settings...')
    await client.query(`
      ALTER TABLE IF EXISTS blog_settings
      ADD COLUMN IF NOT EXISTS contents_show_dates BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS contents_show_outlet_badge BOOLEAN DEFAULT true;
    `)

    console.log('[migrate-blog-settings-lists] Creando tablas bs_prensa_banners y bs_contenidos_banners...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS bs_prensa_banners (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES blog_settings(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        enabled BOOLEAN DEFAULT true,
        "order" NUMERIC DEFAULT 0,
        title VARCHAR,
        image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
        mobile_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
        image_url VARCHAR,
        mobile_image_url VARCHAR,
        href VARCHAR
      );
      CREATE INDEX IF NOT EXISTS bs_prensa_banners_order_idx ON bs_prensa_banners (_order);
      CREATE INDEX IF NOT EXISTS bs_prensa_banners_parent_id_idx ON bs_prensa_banners (_parent_id);
      CREATE INDEX IF NOT EXISTS bs_prensa_banners_image_idx ON bs_prensa_banners (image_id);
      CREATE INDEX IF NOT EXISTS bs_prensa_banners_mobile_image_idx ON bs_prensa_banners (mobile_image_id);
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS bs_contenidos_banners (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES blog_settings(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        enabled BOOLEAN DEFAULT true,
        "order" NUMERIC DEFAULT 0,
        title VARCHAR,
        image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
        mobile_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
        image_url VARCHAR,
        mobile_image_url VARCHAR,
        href VARCHAR
      );
      CREATE INDEX IF NOT EXISTS bs_contenidos_banners_order_idx ON bs_contenidos_banners (_order);
      CREATE INDEX IF NOT EXISTS bs_contenidos_banners_parent_id_idx ON bs_contenidos_banners (_parent_id);
      CREATE INDEX IF NOT EXISTS bs_contenidos_banners_image_idx ON bs_contenidos_banners (image_id);
      CREATE INDEX IF NOT EXISTS bs_contenidos_banners_mobile_image_idx ON bs_contenidos_banners (mobile_image_id);
    `)

    // Migrar datos legacy de blog_settings_banners si las tablas dedicadas están vacías
    const hasLegacy = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'blog_settings_banners'
      ) AS exists;
    `)

    if (hasLegacy.rows[0]?.exists) {
      const prensaCount = await client.query(`SELECT COUNT(*)::int AS cnt FROM bs_prensa_banners`)
      if ((prensaCount.rows[0]?.cnt ?? 0) === 0) {
        await client.query(`
          INSERT INTO bs_prensa_banners
            (_order, _parent_id, id, enabled, "order", title, image_id, mobile_image_id, image_url, mobile_image_url, href)
          SELECT
            ROW_NUMBER() OVER (ORDER BY _order),
            _parent_id,
            'prensa-' || id,
            enabled,
            "order",
            title,
            image_id,
            mobile_image_id,
            image_url,
            mobile_image_url,
            href
          FROM blog_settings_banners
          WHERE placement::text IN ('prensa', 'ambos');
        `)
      }

      const contenidosCount = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM bs_contenidos_banners`,
      )
      if ((contenidosCount.rows[0]?.cnt ?? 0) === 0) {
        await client.query(`
          INSERT INTO bs_contenidos_banners
            (_order, _parent_id, id, enabled, "order", title, image_id, mobile_image_id, image_url, mobile_image_url, href)
          SELECT
            ROW_NUMBER() OVER (ORDER BY _order),
            _parent_id,
            'contenidos-' || id,
            enabled,
            "order",
            title,
            image_id,
            mobile_image_id,
            image_url,
            mobile_image_url,
            href
          FROM blog_settings_banners
          WHERE placement::text IN ('contenidos', 'ambos');
        `)
      }
    }

    console.log('[migrate-blog-settings-lists] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-blog-settings-lists] Error:', err)
  process.exit(1)
})
