import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar pages_blocks_press_cta_banner.')
  process.exit(1)
}

async function ensureTable() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  await client.query(`
    CREATE TABLE IF NOT EXISTS pages_blocks_press_cta_banner (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      _path TEXT NOT NULL,
      id VARCHAR PRIMARY KEY,
      block_name VARCHAR,
      appearance_background_color CHARACTER VARYING DEFAULT 'blancoHumo',
      appearance_theme CHARACTER VARYING DEFAULT 'light',
      appearance_background_preset CHARACTER VARYING,
      appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      appearance_overlay_opacity CHARACTER VARYING DEFAULT 'media',
      appearance_overlay_color CHARACTER VARYING DEFAULT 'antracita',
      appearance_overlay_intensity NUMERIC DEFAULT 0,
      appearance_accent_color CHARACTER VARYING DEFAULT 'azul',
      appearance_button_color CHARACTER VARYING DEFAULT 'azul',
      appearance_badge_color CHARACTER VARYING DEFAULT 'verde',
      is_active BOOLEAN DEFAULT true,
      open_in_new_tab BOOLEAN DEFAULT false,
      badge VARCHAR,
      title VARCHAR NOT NULL,
      subtitle VARCHAR,
      cta_text VARCHAR,
      cta_url VARCHAR,
      thumbnail_id INTEGER REFERENCES media(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS pages_blocks_press_cta_banner_order_idx
      ON pages_blocks_press_cta_banner (_order);
    CREATE INDEX IF NOT EXISTS pages_blocks_press_cta_banner_parent_id_idx
      ON pages_blocks_press_cta_banner (_parent_id);
    CREATE INDEX IF NOT EXISTS pages_blocks_press_cta_banner_path_idx
      ON pages_blocks_press_cta_banner (_path);
    CREATE INDEX IF NOT EXISTS pages_blocks_press_cta_banner_appearance_bg_idx
      ON pages_blocks_press_cta_banner (appearance_background_image_id);
    CREATE INDEX IF NOT EXISTS pages_blocks_press_cta_banner_thumbnail_idx
      ON pages_blocks_press_cta_banner (thumbnail_id);
  `)

  await client.end()
  console.log('✅ Tabla PostgreSQL pages_blocks_press_cta_banner verificada/creada.')
}

async function seedHomePressBanner() {
  const payload = await getPayload({ config })

  const homeRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const homeDoc = homeRes.docs?.[0] as any
  if (!homeDoc || !Array.isArray(homeDoc.layout)) {
    console.error('❌ No se encontró la página Home en Payload.')
    process.exit(1)
  }

  const alreadyHasBanner = homeDoc.layout.some(
    (b: any) => b?.blockType === 'pressCtaBanner'
  )

  if (!alreadyHasBanner) {
    const newBannerBlock = {
      blockType: 'pressCtaBanner',
      isActive: true,
      badge: 'Prensa y Apariciones',
      title:
        'Notas en medios especializados, entrevistas y coberturas audiovisuales',
      subtitle: '',
      ctaText: 'Ver Prensa y Apariciones',
      ctaUrl: '/prensa',
      openInNewTab: false,
      appearance: {
        backgroundColor: 'blancoHumo',
        theme: 'light',
        overlayColor: 'antracita',
        overlayIntensity: 0,
      },
    }

    const prMetricsIndex = homeDoc.layout.findIndex(
      (b: any) => b?.blockType === 'prMetrics'
    )

    const updatedLayout = [...homeDoc.layout]
    if (prMetricsIndex >= 0) {
      updatedLayout.splice(prMetricsIndex + 1, 0, newBannerBlock)
    } else {
      updatedLayout.push(newBannerBlock)
    }

    await payload.update({
      collection: 'pages',
      id: homeDoc.id,
      data: { layout: updatedLayout },
      overrideAccess: true,
    })

    console.log(
      '✅ Bloque editable pressCtaBanner insertado inmediatamente debajo de Métricas de PR en la Home.'
    )
  } else {
    console.log(
      'ℹ️ La Home ya contiene el bloque pressCtaBanner. Seed idempotente omitido.'
    )
  }

  // Asegurar que en el Footer global exista Términos y Condiciones -> /terminos-y-condiciones dentro de Comunidad & Legal
  const footerDoc = (await payload
    .findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
    .catch(() => null)) as any

  if (footerDoc && Array.isArray(footerDoc.columns)) {
    const updatedColumns = footerDoc.columns.map((col: any) => {
      const colTitle = String(col?.title || '').toLowerCase()
      if (!colTitle.includes('comunidad') && !colTitle.includes('legal')) {
        return col
      }
      const links = Array.isArray(col.links) ? [...col.links] : []
      const termsIdx = links.findIndex((l: any) =>
        String(l?.label || '').toLowerCase().includes('términos')
      )
      if (termsIdx >= 0) {
        links[termsIdx] = {
          ...links[termsIdx],
          label: 'Términos y Condiciones',
          href: '/terminos-y-condiciones',
        }
      } else {
        links.push({
          label: 'Términos y Condiciones',
          href: '/terminos-y-condiciones',
        })
      }
      return { ...col, links }
    })

    await payload.updateGlobal({
      slug: 'footer',
      overrideAccess: true,
      data: { columns: updatedColumns },
    })
    console.log(
      '✅ Global Footer verificado: Términos y Condiciones apunta a /terminos-y-condiciones en Comunidad & Legal.'
    )
  }
}

async function run() {
  await ensureTable()
  await seedHomePressBanner()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error migrando/seedeando pressCtaBanner:', err)
  process.exit(1)
})
