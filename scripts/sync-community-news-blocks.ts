import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

async function migrateBlockTables() {
  const connectionString = process.env.DATABASE_URI || ''
  if (!connectionString) {
    throw new Error('Falta DATABASE_URI para crear las tablas de bloques de Comunidad.')
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  console.log('🔄 Creando tablas PostgreSQL para CommunityNewsBlog y CommunityPressMedia...')

  await client.query(`
    CREATE TABLE IF NOT EXISTS pages_blocks_community_news_blog (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      appearance_background_color VARCHAR DEFAULT 'blancoHumo',
      appearance_theme VARCHAR DEFAULT 'light',
      appearance_overlay_opacity VARCHAR DEFAULT 'media',
      appearance_overlay_color VARCHAR DEFAULT 'antracita',
      appearance_overlay_intensity NUMERIC DEFAULT 50,
      appearance_accent_color VARCHAR DEFAULT 'azul',
      appearance_button_color VARCHAR DEFAULT 'azul',
      appearance_badge_color VARCHAR DEFAULT 'verde',
      appearance_background_preset VARCHAR,
      appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      badge VARCHAR DEFAULT 'GUÍAS PRÁCTICAS Y NOVEDADES',
      title VARCHAR NOT NULL DEFAULT 'Actualidad y tendencias para potenciar tus ventas',
      subtitle VARCHAR,
      items_limit NUMERIC DEFAULT 6,
      cta_label VARCHAR DEFAULT 'Explorar todas las guías y novedades',
      cta_url VARCHAR DEFAULT '/blog',
      block_name VARCHAR
    );

    CREATE INDEX IF NOT EXISTS pages_blocks_community_news_blog_order_idx ON pages_blocks_community_news_blog (_order);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_news_blog_parent_id_idx ON pages_blocks_community_news_blog (_parent_id);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_news_blog_path_idx ON pages_blocks_community_news_blog (_path);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_news_blog_bg_img_idx ON pages_blocks_community_news_blog (appearance_background_image_id);

    CREATE TABLE IF NOT EXISTS pages_blocks_community_press_media (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      appearance_background_color VARCHAR DEFAULT 'blanco',
      appearance_theme VARCHAR DEFAULT 'light',
      appearance_overlay_opacity VARCHAR DEFAULT 'media',
      appearance_overlay_color VARCHAR DEFAULT 'antracita',
      appearance_overlay_intensity NUMERIC DEFAULT 50,
      appearance_accent_color VARCHAR DEFAULT 'azul',
      appearance_button_color VARCHAR DEFAULT 'azul',
      appearance_badge_color VARCHAR DEFAULT 'azul',
      appearance_background_preset VARCHAR,
      appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      badge VARCHAR DEFAULT 'PRENSA Y COMUNICACIONES',
      title VARCHAR NOT NULL DEFAULT 'Promovêre en medios y coberturas del sector',
      subtitle VARCHAR,
      press_limit NUMERIC DEFAULT 3,
      videos_limit NUMERIC DEFAULT 3,
      cta_label VARCHAR DEFAULT 'Ver sección completa de Prensa y Coberturas',
      cta_url VARCHAR DEFAULT '/prensa',
      block_name VARCHAR
    );

    CREATE INDEX IF NOT EXISTS pages_blocks_community_press_media_order_idx ON pages_blocks_community_press_media (_order);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_press_media_parent_id_idx ON pages_blocks_community_press_media (_parent_id);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_press_media_path_idx ON pages_blocks_community_press_media (_path);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_press_media_bg_img_idx ON pages_blocks_community_press_media (appearance_background_image_id);
  `)

  console.log('✅ Tablas pages_blocks_community_news_blog y pages_blocks_community_press_media listas.')
  await client.end()
}

async function run() {
  await migrateBlockTables()

  const payload = await getPayload({ config })

  // 1. Actualizar Header -> communityNav.communityLinks agregando "Novedades y Prensa" (#novedades)
  const headerDoc = (await payload.findGlobal({
    slug: 'header',
    depth: 0,
    overrideAccess: true,
  })) as any

  const existingCommunityLinks: Array<{ id?: string; label: string; href: string }> =
    Array.isArray(headerDoc?.communityNav?.communityLinks) &&
    headerDoc.communityNav.communityLinks.length > 0
      ? headerDoc.communityNav.communityLinks
      : [
          { label: 'Herramientas', href: '#herramientas' },
          { label: 'Promos y Eventos', href: '#promociones' },
          { label: 'Herramientas IA', href: '#ia' },
          { label: 'Destinos y Marcas', href: '#destinos' },
        ]

  const hasNovedadesLink = existingCommunityLinks.some(
    (l) => l.href === '#novedades' || l.label.toLowerCase().includes('novedades'),
  )

  if (!hasNovedadesLink) {
    await payload.updateGlobal({
      slug: 'header',
      overrideAccess: true,
      data: {
        communityNav: {
          ...(headerDoc?.communityNav || {}),
          communityLinks: [
            ...existingCommunityLinks.map((l) => ({ label: l.label, href: l.href })),
            { label: 'Novedades y Prensa', href: '#novedades' },
          ],
        },
      } as any,
    })
    console.log('✅ Enlace "Novedades y Prensa" (#novedades) agregado a Header -> communityNav.')
  } else {
    console.log('ℹ️ Header -> communityNav ya incluye el enlace "Novedades y Prensa".')
  }

  // 2. Actualizar la página "comunidad" agregando CommunityNewsBlog y CommunityPressMedia antes de CommunityWhatsApp
  const pagesRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'comunidad' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  if (!pagesRes.docs.length) {
    throw new Error('No se encontró la página con slug "comunidad" en la colección Pages.')
  }

  const comunidadPage = pagesRes.docs[0] as any
  const currentLayout: any[] = Array.isArray(comunidadPage.layout) ? [...comunidadPage.layout] : []

  const hasNewsBlog = currentLayout.some((b) => b.blockType === 'communityNewsBlog')
  const hasPressMedia = currentLayout.some((b) => b.blockType === 'communityPressMedia')

  const newBlocksToInsert: any[] = []
  if (!hasNewsBlog) {
    newBlocksToInsert.push({
      blockType: 'communityNewsBlog',
      badge: 'GUÍAS PRÁCTICAS Y NOVEDADES',
      title: 'Actualidad y tendencias para potenciar tus ventas',
      subtitle:
        'Recursos editoriales, lanzamientos de destinos y novedades de nuestras marcas representadas para profesionales del turismo.',
      itemsLimit: 6,
      ctaLabel: 'Explorar todas las guías y novedades',
      ctaUrl: '/blog',
      appearance: {
        backgroundColor: 'blancoHumo',
        theme: 'light',
        overlayColor: 'antracita',
        overlayIntensity: 0,
        accentColor: 'azul',
        buttonColor: 'azul',
        badgeColor: 'verde',
      },
    })
  }
  if (!hasPressMedia) {
    newBlocksToInsert.push({
      blockType: 'communityPressMedia',
      badge: 'PRENSA Y COMUNICACIONES',
      title: 'Promovêre en medios y coberturas del sector',
      subtitle:
        'Notas en prensa especializada, entrevistas y cobertura de eventos junto a nuestros destinos y cadenas aliadas.',
      pressLimit: 3,
      videosLimit: 3,
      ctaLabel: 'Ver sección completa de Prensa y Coberturas',
      ctaUrl: '/prensa',
      appearance: {
        backgroundColor: 'blanco',
        theme: 'light',
        overlayColor: 'antracita',
        overlayIntensity: 0,
        accentColor: 'azul',
        buttonColor: 'azul',
        badgeColor: 'azul',
      },
    })
  }

  if (newBlocksToInsert.length > 0) {
    const waIdx = currentLayout.findIndex((b) => b.blockType === 'communityWhatsApp')
    const nextLayout =
      waIdx >= 0
        ? [
            ...currentLayout.slice(0, waIdx),
            ...newBlocksToInsert,
            ...currentLayout.slice(waIdx),
          ]
        : [...currentLayout, ...newBlocksToInsert]

    await payload.update({
      collection: 'pages',
      id: comunidadPage.id,
      overrideAccess: true,
      data: {
        layout: nextLayout,
      } as any,
    })

    console.log(
      `✅ Página "comunidad" (#${comunidadPage.id}) actualizada con ${newBlocksToInsert.length} bloque(s) nuevo(s) antes de CommunityWhatsApp. Total bloques: ${nextLayout.length}.`,
    )
  } else {
    console.log(
      `ℹ️ La página "comunidad" (#${comunidadPage.id}) ya contiene CommunityNewsBlog y CommunityPressMedia.`,
    )
  }

  // 3. Confirmar contenidos reales disponibles en Blog y Prensa
  const [blogCount, pressNotesCount, pressVideosCount] = await Promise.all([
    payload.count({
      collection: 'blog-posts',
      where: { status: { equals: 'published' } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'press-items',
      where: {
        and: [{ status: { equals: 'published' } }, { format: { equals: 'nota' } }],
      },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'press-items',
      where: {
        and: [{ status: { equals: 'published' } }, { format: { equals: 'video' } }],
      },
      overrideAccess: true,
    }),
  ])

  console.log(
    `📊 Contenidos reales listos para renderizar en /comunidad -> Blog (published): ${blogCount.totalDocs}, Prensa Notas: ${pressNotesCount.totalDocs}, Entrevistas/Videos: ${pressVideosCount.totalDocs}`,
  )

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en sync-community-news-blocks:', err)
  process.exit(1)
})
