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
    console.log('[migrate-blog-featured-trade] Agregando columna featured_in_trade_portal en blog_posts...')
    await client.query(`
      ALTER TABLE IF EXISTS blog_posts
      ADD COLUMN IF NOT EXISTS featured_in_trade_portal BOOLEAN DEFAULT false;
    `)

    await client.query(`
      CREATE INDEX IF NOT EXISTS blog_posts_featured_in_trade_portal_idx
      ON blog_posts (featured_in_trade_portal);
    `)

    console.log('[migrate-blog-featured-trade] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-blog-featured-trade] Error:', err)
  process.exit(1)
})
