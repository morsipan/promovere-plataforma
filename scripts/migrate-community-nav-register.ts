import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar communityNav y approvalStatus.')
  process.exit(1)
}

async function ensureSchema() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  await client.query(`
    -- 1. Columnas y tabla de communityNav en Header
    ALTER TABLE IF EXISTS header
      ADD COLUMN IF NOT EXISTS community_nav_back_to_site_label VARCHAR DEFAULT 'Volver al sitio',
      ADD COLUMN IF NOT EXISTS community_nav_back_to_site_url VARCHAR DEFAULT '/',
      ADD COLUMN IF NOT EXISTS community_nav_secondary_action_label VARCHAR DEFAULT 'Iniciar sesión',
      ADD COLUMN IF NOT EXISTS community_nav_secondary_action_url VARCHAR DEFAULT '/login',
      ADD COLUMN IF NOT EXISTS community_nav_primary_cta_label VARCHAR DEFAULT 'Registrarme',
      ADD COLUMN IF NOT EXISTS community_nav_primary_cta_url VARCHAR DEFAULT '/register';

    CREATE TABLE IF NOT EXISTS header_community_nav_community_links (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES header(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR NOT NULL,
      href VARCHAR NOT NULL
    );

    CREATE INDEX IF NOT EXISTS header_community_nav_community_links_order_idx
      ON header_community_nav_community_links (_order);
    CREATE INDEX IF NOT EXISTS header_community_nav_community_links_parent_id_idx
      ON header_community_nav_community_links (_parent_id);

    -- 2. Campo approval_status en Users (usuarios existentes quedan 'approved')
    DO $$ BEGIN
      CREATE TYPE enum_users_approval_status AS ENUM ('pending', 'approved', 'rejected');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS approval_status enum_users_approval_status DEFAULT 'approved',
      ADD COLUMN IF NOT EXISTS registered_at TIMESTAMP(3) WITH TIME ZONE DEFAULT now();

    UPDATE users SET approval_status = 'approved' WHERE approval_status IS NULL;
    UPDATE users SET registered_at = created_at WHERE registered_at IS NULL;
  `)

  await client.end()
  console.log('✅ Esquema PostgreSQL actualizado (header.communityNav + users.approvalStatus).')
}

async function seedHeaderCommunityNav() {
  const payload = await getPayload({ config })
  const headerDoc = (await payload
    .findGlobal({ slug: 'header', depth: 0, overrideAccess: true })
    .catch(() => null)) as any

  if (
    headerDoc &&
    (!Array.isArray(headerDoc?.communityNav?.communityLinks) ||
      headerDoc.communityNav.communityLinks.length === 0)
  ) {
    await payload.updateGlobal({
      slug: 'header',
      overrideAccess: true,
      data: {
        communityNav: {
          backToSiteLabel: 'Volver al sitio',
          backToSiteUrl: '/',
          communityLinks: [
            { label: 'Herramientas', href: '#herramientas' },
            { label: 'Promos y Eventos', href: '#promociones' },
            { label: 'Herramientas IA', href: '#ia' },
            { label: 'Destinos y Marcas', href: '#destinos' },
          ],
          secondaryActionLabel: 'Iniciar sesión',
          secondaryActionUrl: '/login',
          primaryCtaLabel: 'Registrarme',
          primaryCtaUrl: '/register',
        },
      } as any,
    })
    console.log('✅ Header.communityNav inicializado con los 4 anclas y CTAs de Comunidad.')
  } else {
    console.log('ℹ️ Header.communityNav ya estaba poblado. Seed idempotente omitido.')
  }
}

async function run() {
  await ensureSchema()
  await seedHeaderCommunityNav()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error migrando communityNav/approvalStatus:', err)
  process.exit(1)
})
