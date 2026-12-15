import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

async function migrateBlockTable() {
  const connectionString = process.env.DATABASE_URI || ''
  if (!connectionString) {
    throw new Error('Falta DATABASE_URI para crear la tabla del bloque CommunityRepsGrid.')
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  console.log('🔄 Creando tabla PostgreSQL pages_blocks_community_reps_grid...')

  await client.query(`
    CREATE TABLE IF NOT EXISTS pages_blocks_community_reps_grid (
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
      appearance_badge_color VARCHAR DEFAULT 'azul',
      appearance_background_preset VARCHAR,
      appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      badge VARCHAR DEFAULT 'MARCAS Y REPRESENTACIONES OFICIALES',
      title VARCHAR NOT NULL DEFAULT 'Conocé las marcas y destinos que representamos',
      subtitle VARCHAR,
      cta_label VARCHAR DEFAULT 'Ver ficha completa',
      block_name VARCHAR
    );

    CREATE INDEX IF NOT EXISTS pages_blocks_community_reps_grid_order_idx
      ON pages_blocks_community_reps_grid (_order);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_reps_grid_parent_id_idx
      ON pages_blocks_community_reps_grid (_parent_id);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_reps_grid_path_idx
      ON pages_blocks_community_reps_grid (_path);
    CREATE INDEX IF NOT EXISTS pages_blocks_community_reps_grid_bg_img_idx
      ON pages_blocks_community_reps_grid (appearance_background_image_id);
  `)

  console.log('✅ Tabla pages_blocks_community_reps_grid lista en PostgreSQL.')
  await client.end()
}

async function run() {
  await migrateBlockTable()

  const payload = await getPayload({ config })

  // 1. Actualizar Header -> communityNav.communityLinks agregando "Representaciones" (#reps)
  const headerDoc = (await payload.findGlobal({
    slug: 'header',
    depth: 0,
    overrideAccess: true,
  })) as any

  const existingLinks: Array<{ id?: string; label: string; href: string }> =
    Array.isArray(headerDoc?.communityNav?.communityLinks) &&
    headerDoc.communityNav.communityLinks.length > 0
      ? headerDoc.communityNav.communityLinks
      : [
          { label: 'Herramientas', href: '#herramientas' },
          { label: 'Promos y Eventos', href: '#promociones' },
          { label: 'Herramientas IA', href: '#ia' },
          { label: 'Destinos y Marcas', href: '#destinos' },
          { label: 'Novedades y Prensa', href: '#novedades' },
        ]

  const hasRepsLink = existingLinks.some(
    (l) => l.href === '#reps' || l.label.toLowerCase().includes('representaciones')
  )

  if (!hasRepsLink) {
    const destinosIdx = existingLinks.findIndex((l) => l.href === '#destinos')
    const nextLinks = [...existingLinks]
    const newItem = { label: 'Representaciones', href: '#reps' }
    if (destinosIdx >= 0) {
      nextLinks.splice(destinosIdx, 0, newItem)
    } else {
      nextLinks.push(newItem)
    }

    await payload.updateGlobal({
      slug: 'header',
      overrideAccess: true,
      data: {
        communityNav: {
          ...(headerDoc?.communityNav || {}),
          communityLinks: nextLinks,
        },
      } as any,
    })
    console.log('✅ Enlace "Representaciones" (#reps) agregado a Header.communityNav.')
  } else {
    console.log('ℹ️  Header.communityNav ya incluye "Representaciones" (#reps).')
  }

  // 2. Insertar el bloque `communityRepsGrid` en la página `comunidad` (idempotente)
  const pagesRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'comunidad' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  const comunidadPage = pagesRes.docs?.[0] as any
  if (!comunidadPage) {
    console.warn('⚠️  No se encontró la página con slug "comunidad".')
    process.exit(0)
  }

  const layout: any[] = Array.isArray(comunidadPage.layout) ? comunidadPage.layout : []
  const alreadyExists = layout.some((b) => b?.blockType === 'communityRepsGrid')

  if (alreadyExists) {
    console.log('ℹ️  La página "comunidad" ya contiene el bloque communityRepsGrid. Sin cambios.')
  } else {
    const newBlock = {
      blockType: 'communityRepsGrid',
      badge: 'MARCAS Y REPRESENTACIONES OFICIALES',
      title: 'Conocé las marcas y destinos que representamos',
      subtitle:
        'Explorá nuestras representaciones oficiales en América Latina. Iniciá sesión en Comunidad para descargar material comercial, fotos, videos y acceder a beneficios exclusivos.',
      ctaLabel: 'Ver ficha completa',
      appearance: {
        backgroundColor: 'blancoHumo',
        theme: 'light',
        overlayOpacity: 'media',
        overlayColor: 'antracita',
        overlayIntensity: 50,
        accentColor: 'azul',
        buttonColor: 'azul',
        badgeColor: 'azul',
      },
    }

    const nextLayout = [...layout]
    const featuredIdx = nextLayout.findIndex(
      (b) => b?.blockType === 'communityFeaturedProducts'
    )
    const promosIdx = nextLayout.findIndex(
      (b) => b?.blockType === 'communityPromotionsPreview'
    )
    const insertIdx =
      featuredIdx >= 0 ? featuredIdx + 1 : promosIdx >= 0 ? promosIdx + 1 : nextLayout.length
    nextLayout.splice(insertIdx, 0, newBlock)

    await payload.update({
      collection: 'pages',
      id: comunidadPage.id,
      data: { layout: nextLayout },
      overrideAccess: true,
    })
    console.log(
      `✅ Bloque communityRepsGrid insertado en página "comunidad" (id=${comunidadPage.id}) en posición ${insertIdx}.`
    )
  }

  // 3. Verificar las 8 REPs publicadas
  const repsRes = await payload.find({
    collection: 'representations',
    where: { isPublished: { equals: true } },
    sort: 'order',
    depth: 0,
    limit: 50,
    overrideAccess: true,
  })
  console.log(
    `✅ REPs publicadas verificadas (${repsRes.docs.length}):`,
    (repsRes.docs as any[]).map((r) => r.slug).join(', ')
  )

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando bloque CommunityRepsGrid:', err)
  process.exit(1)
})
