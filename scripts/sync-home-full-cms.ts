import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'
import {
  contactContent,
  representationsContent,
  siteConfig,
} from '../data/content'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para sincronizar la Home en PostgreSQL.')
  process.exit(1)
}

async function ensureColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_reps_card_type AS ENUM ('rep', 'cta');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE IF EXISTS pages_blocks_representations_items
      ADD COLUMN IF NOT EXISTS card_type enum_reps_card_type DEFAULT 'rep',
      ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS location_subtitle VARCHAR,
      ADD COLUMN IF NOT EXISTS service_badge VARCHAR,
      ADD COLUMN IF NOT EXISTS popup_summary VARCHAR,
      ADD COLUMN IF NOT EXISTS popup_highlights VARCHAR,
      ADD COLUMN IF NOT EXISTS cta_label VARCHAR,
      ADD COLUMN IF NOT EXISTS cta_href VARCHAR;

    ALTER TABLE IF EXISTS pages_blocks_services_services_list
      ADD COLUMN IF NOT EXISTS slug VARCHAR;

    ALTER TABLE IF EXISTS pages_blocks_partners_partners_list
      ADD COLUMN IF NOT EXISTS url VARCHAR;

    ALTER TABLE IF EXISTS pages_blocks_blog
      ADD COLUMN IF NOT EXISTS max_items NUMERIC DEFAULT 6;

    ALTER TABLE IF EXISTS pages_blocks_press
      ADD COLUMN IF NOT EXISTS max_items NUMERIC DEFAULT 6;

    ALTER TABLE IF EXISTS pages_blocks_contact
      ADD COLUMN IF NOT EXISTS office_title VARCHAR,
      ADD COLUMN IF NOT EXISTS office_description VARCHAR,
      ADD COLUMN IF NOT EXISTS submit_button_label VARCHAR,
      ADD COLUMN IF NOT EXISTS success_title VARCHAR,
      ADD COLUMN IF NOT EXISTS success_message VARCHAR;
  `)

  await client.end()
  console.log('✅ Columnas PostgreSQL de bloques de la Home verificadas/agregadas.')
}

async function syncHomePage() {
  const payload = await getPayload({ config })

  // 1. Obtener la página Home actual (depth: 0 para conservar IDs numéricos de Media)
  const homeRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  const homeDoc = homeRes.docs?.[0] as any
  if (!homeDoc) {
    console.error('❌ No se encontró la página con slug "home".')
    process.exit(1)
  }

  // 2. Obtener las 8 REPs oficiales publicadas de la colección `representations` (en orden 1..8)
  const repsRes = await payload.find({
    collection: 'representations',
    where: { isPublished: { equals: true } },
    sort: 'order',
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })

  const publishedReps = (repsRes.docs || []) as any[]

  // Construir los 8 ítems de REPs oficiales combinando colección `representations` (Media IDs reales) + fallback oficial
  const officialRepItems = publishedReps.slice(0, 8).map((rep: any, idx: number) => {
    const fallback = representationsContent.items[idx]
    const mediaId =
      typeof rep.coverImage === 'number'
        ? rep.coverImage
        : typeof rep.coverImage === 'object' && rep.coverImage?.id
          ? rep.coverImage.id
          : undefined

    return {
      cardType: 'rep' as const,
      isPublished: true,
      brand: rep.brand || fallback?.brand || rep.title,
      title: rep.title || fallback?.title || rep.brand,
      locationSubtitle: rep.locationSubtitle || fallback?.locationSubtitle || '',
      country: rep.country || fallback?.country || 'LATAM',
      serviceBadge: rep.serviceBadge || fallback?.serviceBadge || rep.category || '',
      tag: rep.tag || fallback?.tag || '',
      category: rep.category || fallback?.category || rep.serviceBadge || '',
      description: rep.description || fallback?.description || '',
      popupSummary: rep.popupSummary || fallback?.popupSummary || rep.description || '',
      popupHighlights: '',
      ...(mediaId ? { image: mediaId } : {}),
      imageUrl: rep.coverImageUrl || fallback?.image || '',
    }
  })

  // 9.ª Tarjeta CTA comercial editable
  const ctaCardItem = {
    cardType: 'cta' as const,
    isPublished: true,
    brand: 'Tu marca puede estar acá',
    title: 'Tu marca puede estar acá',
    locationSubtitle: '',
    country: 'LATAM',
    serviceBadge: '',
    tag: 'Vê REPS® LATAM',
    category: 'CTA Comercial',
    description:
      'Impulsamos destinos, cadenas hoteleras y DMCs internacionales en los mercados de Argentina y Cono Sur con representación comercial dedicada, PR y marketing turístico.',
    ctaLabel: 'Sumar mi marca a las representaciones',
    ctaHref: '#contacto',
  }

  const fullNineRepItems = [...officialRepItems, ctaCardItem]

  // 3. Actualizar cada bloque de la Home preservando diseños, imágenes Media y textos ya validados
  const existingLayout = Array.isArray(homeDoc.layout) ? homeDoc.layout : []
  const updatedLayout = existingLayout.map((block: any) => {
    if (block.blockType === 'representations') {
      // Si ya existe una 9.ª tarjeta CTA personalizada, preservar sus textos editados
      const existingCta = Array.isArray(block.items)
        ? block.items.find((it: any) => it?.cardType === 'cta')
        : null

      const mergedCta = existingCta
        ? {
            ...ctaCardItem,
            brand: existingCta.brand || ctaCardItem.brand,
            title: existingCta.title || ctaCardItem.title,
            tag: existingCta.tag || ctaCardItem.tag,
            description: existingCta.description || ctaCardItem.description,
            ctaLabel: existingCta.ctaLabel || ctaCardItem.ctaLabel,
            ctaHref: existingCta.ctaHref || ctaCardItem.ctaHref,
            isPublished: existingCta.isPublished !== false,
          }
        : ctaCardItem

      return {
        ...block,
        badge: block.badge || representationsContent.badge,
        title: block.title || representationsContent.title,
        subtitle: block.subtitle || representationsContent.subtitle,
        items: [...officialRepItems, mergedCta],
      }
    }

    if (block.blockType === 'contact') {
      return {
        ...block,
        badge: block.badge || contactContent.badge,
        title: block.title || contactContent.title,
        subtitle: block.subtitle || contactContent.subtitle,
        email: block.email || siteConfig.email,
        phone: block.phone || siteConfig.phone,
        address: block.address || siteConfig.address,
        addressDetail: block.addressDetail || siteConfig.addressDetail,
        schedule: block.schedule || 'Lunes a Viernes 09:00 - 18:00 (GMT-3)',
        officeTitle: block.officeTitle || 'Oficinas Centrales en Buenos Aires',
        officeDescription:
          block.officeDescription ||
          'Representamos y conectamos destinos internacionales desde el corazón financiero y turístico de la región.',
        submitButtonLabel: block.submitButtonLabel || contactContent.form.submitLabel,
        successTitle: block.successTitle || '¡Mensaje Enviado con Éxito!',
        successMessage:
          block.successMessage ||
          'Muchas gracias por comunicarte con Promovêre. Un asesor de nuestro equipo comercial te responderá a la brevedad.',
      }
    }

    return block
  })

  await payload.update({
    collection: 'pages',
    id: homeDoc.id,
    data: {
      layout: updatedLayout,
    },
    overrideAccess: true,
  })

  // 4. Verificación final leyendo la Home persistida
  const verifyRes = await payload.findByID({
    collection: 'pages',
    id: homeDoc.id,
    depth: 0,
    overrideAccess: true,
  })

  const summary = ((verifyRes as any).layout || []).map((b: any, i: number) => {
    const arrayCounts = Object.entries(b)
      .filter(([, v]) => Array.isArray(v))
      .map(([k, v]) => `${k}:${(v as any[]).length}`)
    return {
      order: i + 1,
      blockType: b.blockType,
      title: b.title || '',
      arrays: arrayCounts.join(', ') || 'campos directos',
    }
  })

  console.log('✅ Home sincronizada completamente en Payload CMS:')
  console.table(summary)
  console.log(`✅ Total ítems en bloque REPs: ${fullNineRepItems.length} (8 REPs oficiales con Media + 1 Tarjeta CTA comercial)`)
}

async function run() {
  await ensureColumns()
  await syncHomePage()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando la Home en Payload CMS:', err)
  process.exit(1)
})
