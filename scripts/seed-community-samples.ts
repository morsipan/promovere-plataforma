import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

interface MediaDoc {
  id: number | string
  filename?: string | null
  alt?: string | null
  mimeType?: string | null
}

function findBestMedia(
  mediaDocs: MediaDoc[],
  keywords: string[],
  fallbackIndex: number,
): MediaDoc | null {
  const imageDocs = mediaDocs.filter((m) =>
    String(m.mimeType || '').toLowerCase().startsWith('image/'),
  )
  const pool = imageDocs.length > 0 ? imageDocs : mediaDocs
  if (pool.length === 0) return null

  for (const kw of keywords) {
    const needle = kw.toLowerCase()
    const hit = pool.find((m) => {
      const hay = `${m.filename || ''} ${m.alt || ''}`.toLowerCase()
      return hay.includes(needle)
    })
    if (hit) return hit
  }

  return pool[fallbackIndex % pool.length]
}

async function run() {
  const payload = await getPayload({ config })

  console.log('=== DIAGNÓSTICO INICIAL EN POSTGRESQL ===')
  const [initAssets, initTemplates, initPolls, initPromoLinks] = await Promise.all([
    payload.count({ collection: 'marketing-assets' as any, overrideAccess: true }),
    payload.count({ collection: 'flyer-templates' as any, overrideAccess: true }),
    payload.count({ collection: 'community-polls' as any, overrideAccess: true }),
    payload.count({ collection: 'promo-select-links' as any, overrideAccess: true }),
  ])
  console.log(
    `Conteo previo -> marketing-assets: ${initAssets.totalDocs}, flyer-templates: ${initTemplates.totalDocs}, community-polls: ${initPolls.totalDocs}, promo-select-links: ${initPromoLinks.totalDocs}`,
  )

  // 1. Obtener medios reales existentes en PostgreSQL (incluyendo Hero Banners de REPs)
  const mediaRes = await payload.find({
    collection: 'media',
    sort: '-id',
    limit: 120,
    depth: 0,
    overrideAccess: true,
  })
  const mediaDocs = (mediaRes.docs || []) as MediaDoc[]
  if (mediaDocs.length === 0) {
    throw new Error('No se encontraron registros en la colección Media para vincular.')
  }

  const mCaribe = findBestMedia(mediaDocs, ['caribe', 'mexicano', 'cancun', 'riviera'], 0)!
  const mBrasil = findBestMedia(mediaDocs, ['brasil', 'mais', 'rio'], 1)!
  const mGrecia = findBestMedia(mediaDocs, ['grecia', 'hellenic', 'turquia', 'santorini'], 2)!
  const mAtelier = findBestMedia(mediaDocs, ['atelier', 'playa', 'mujeres'], 3)!
  const mCaiman = findBestMedia(mediaDocs, ['caiman', 'cayman', 'islas'], 4)!
  const mXplorer = findBestMedia(mediaDocs, ['xplorer', 'usa', 'miami', 'new-york'], 5)!

  // 2. Sembrar 3 Plantillas en FlyerTemplates (idempotente por `name`)
  console.log('\n=== SEMBRANDO FLYER TEMPLATES (3) ===')
  const flyerSeeds = [
    {
      name: 'Caribe Mexicano — Post Feed (1:1)',
      aspectRatio: 'post_1_1' as const,
      accentColor: '#1b87c7' as const,
      overlayOpacity: 35,
      backgroundImage: mCaribe.id,
      defaultHeadline: 'Descubrí los 12 destinos del Caribe Mexicano',
    },
    {
      name: 'Mais Brasil — Story Instagram (9:16)',
      aspectRatio: 'story_9_16' as const,
      accentColor: '#3cac59' as const,
      overlayOpacity: 35,
      backgroundImage: mBrasil.id,
      defaultHeadline: 'Viví Brasil a medida: hotelería, eventos y grupos',
    },
    {
      name: 'Circuitos Grecia y Turquía — Post Feed (1:1)',
      aspectRatio: 'post_1_1' as const,
      accentColor: '#1b87c7' as const,
      overlayOpacity: 35,
      backgroundImage: mGrecia.id,
      defaultHeadline: 'Salidas garantizadas por Grecia, Turquía y combinados',
    },
  ]

  for (const tpl of flyerSeeds) {
    const existing = await payload.find({
      collection: 'flyer-templates' as any,
      where: { name: { equals: tpl.name } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      const updated = await payload.update({
        collection: 'flyer-templates' as any,
        id: existing.docs[0].id,
        data: tpl as any,
        overrideAccess: true,
      })
      console.log(
        `[UPDATED] FlyerTemplate #${updated.id}: "${tpl.name}" (Media #${tpl.backgroundImage})`,
      )
    } else {
      const created = await payload.create({
        collection: 'flyer-templates' as any,
        data: tpl as any,
        overrideAccess: true,
      })
      console.log(
        `[CREATED] FlyerTemplate #${created.id}: "${tpl.name}" (Media #${tpl.backgroundImage})`,
      )
    }
  }

  // 3. Sembrar 3 Recursos Descargables en MarketingAssets (idempotente por `title`)
  console.log('\n=== SEMBRANDO MARKETING ASSETS (3) ===')
  const assetSeeds = [
    {
      title: 'Atelier Playa Mujeres — Kit Visual Solo Adultos',
      assetType: 'image_post' as const,
      destinationOrBrand: 'Atelier de Hoteles' as const,
      file: mAtelier.id,
      thumbnail: mAtelier.id,
      suggestedCaption:
        'Lujo contemporáneo, gastronomía de autor y hospitalidad hecha a mano frente al mar turquesa de Playa Mujeres. Consultanos para armar la estadía ideal en Atelier Playa Mujeres (Solo Adultos).',
      visibleFor: ['mayorista', 'minorista'],
    },
    {
      title: 'Islas Caimán — Placa Gastronomía y Playas',
      assetType: 'image_story' as const,
      destinationOrBrand: 'Islas Caimán' as const,
      file: mCaiman.id,
      thumbnail: mCaiman.id,
      suggestedCaption:
        'Seven Mile Beach, aguas cristalinas y la capital gastronómica del Caribe. Escribinos y diseñamos juntos tu próxima escapada a Islas Caimán con asesoramiento profesional.',
      visibleFor: ['mayorista', 'minorista'],
    },
    {
      title: 'Xplorer USA — Experiencias VIP a Medida',
      assetType: 'image_post' as const,
      destinationOrBrand: 'Xplorer USA' as const,
      file: mXplorer.id,
      thumbnail: mXplorer.id,
      suggestedCaption:
        'Estados Unidos a tu ritmo: traslados privados, hotelería boutique y experiencias curadas en cada ciudad. Consultanos para cotizar tu viaje a medida con el respaldo de Xplorer USA.',
      visibleFor: ['mayorista', 'minorista'],
    },
  ]

  for (const asset of assetSeeds) {
    const existing = await payload.find({
      collection: 'marketing-assets' as any,
      where: { title: { equals: asset.title } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      const updated = await payload.update({
        collection: 'marketing-assets' as any,
        id: existing.docs[0].id,
        data: asset as any,
        overrideAccess: true,
      })
      console.log(
        `[UPDATED] MarketingAsset #${updated.id}: "${asset.title}" (Media #${asset.file})`,
      )
    } else {
      const created = await payload.create({
        collection: 'marketing-assets' as any,
        data: asset as any,
        overrideAccess: true,
      })
      console.log(
        `[CREATED] MarketingAsset #${created.id}: "${asset.title}" (Media #${asset.file})`,
      )
    }
  }

  // 4. Sembrar 2 Encuestas Activas en CommunityPolls (idempotente por `question`)
  console.log('\n=== SEMBRANDO COMMUNITY POLLS (2) ===')
  const pollSeeds = [
    {
      question: '¿Qué destinos de lujo te están pidiendo más tus pasajeros para 2027?',
      categoryTag: 'lujo',
      pointsReward: 25,
      isActive: true,
      options: [
        { label: 'Caribe Mexicano Solo Adultos / Playa Mujeres', votesCount: 0 },
        { label: 'Islas Caimán (Gastronomía y Playas)', votesCount: 0 },
        { label: 'Circuitos por Grecia y Turquía', votesCount: 0 },
        { label: 'Experiencias VIP a medida en Estados Unidos', votesCount: 0 },
      ],
    },
    {
      question: '¿Qué herramientas comerciales te resultan más útiles para cerrar ventas hoy?',
      categoryTag: 'caribe',
      pointsReward: 25,
      isActive: true,
      options: [
        { label: 'Placas y reels editables con mi logo', votesCount: 0 },
        { label: 'Itinerarios día por día generados con IA', votesCount: 0 },
        { label: 'Copies listos para Instagram y WhatsApp', votesCount: 0 },
        { label: 'Capacitaciones en vivo con las marcas', votesCount: 0 },
      ],
    },
  ]

  for (const poll of pollSeeds) {
    const existing = await payload.find({
      collection: 'community-polls' as any,
      where: { question: { equals: poll.question } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      console.log(
        `[EXISTS] CommunityPoll #${existing.docs[0].id}: "${poll.question}"`,
      )
    } else {
      const created = await payload.create({
        collection: 'community-polls' as any,
        data: poll as any,
        overrideAccess: true,
      })
      console.log(`[CREATED] CommunityPoll #${created.id}: "${poll.question}"`)
    }
  }

  // 5. Sembrar 2 Enlaces Aprobados en PromoSelectLinks (idempotente por `campaignTitle`)
  console.log('\n=== SEMBRANDO PROMO SELECT LINKS (2) ===')
  const [usersRes, repsRes] = await Promise.all([
    payload.find({
      collection: 'users',
      where: { role: { in: ['mayorista', 'admin'] } },
      sort: 'id',
      limit: 10,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'representations',
      limit: 30,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  const mayoristaOrAdmin =
    (usersRes.docs as any[]).find((u) => u.role === 'mayorista') ||
    (usersRes.docs as any[])[0]

  if (!mayoristaOrAdmin) {
    console.warn('⚠️ No se encontró ningún usuario mayorista/admin para vincular PromoSelectLinks.')
  } else {
    const reps = (repsRes.docs || []) as any[]
    const atelierRep = reps.find((r) =>
      `${r.brand || ''} ${r.title || ''}`.toLowerCase().includes('atelier'),
    )
    const solarisRep = reps.find((r) =>
      `${r.brand || ''} ${r.title || ''}`.toLowerCase().includes('solaris'),
    )

    const promoLinkSeeds = [
      {
        campaignTitle: 'Especial Promo Week — Atelier Playa Mujeres',
        mayoristaUser: mayoristaOrAdmin.id,
        brandOrRep: atelierRep?.id || undefined,
        brandName: 'Atelier de Hoteles',
        externalPromoUrl: 'https://www.promovere.com.ar/comunidad',
        status: 'approved' as const,
      },
      {
        campaignTitle: 'Especial Promo Select — Hoteles Solaris Cancún y Los Cabos',
        mayoristaUser: mayoristaOrAdmin.id,
        brandOrRep: solarisRep?.id || undefined,
        brandName: 'Hoteles Solaris',
        externalPromoUrl: 'https://www.promovere.com.ar/comunidad',
        status: 'approved' as const,
      },
    ]

    for (const pl of promoLinkSeeds) {
      const existing = await payload.find({
        collection: 'promo-select-links' as any,
        where: { campaignTitle: { equals: pl.campaignTitle } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })

      if (existing.docs.length > 0) {
        const updated = await payload.update({
          collection: 'promo-select-links' as any,
          id: existing.docs[0].id,
          data: pl as any,
          overrideAccess: true,
        })
        console.log(
          `[UPDATED] PromoSelectLink #${updated.id}: "${pl.campaignTitle}" (status: ${pl.status})`,
        )
      } else {
        const created = await payload.create({
          collection: 'promo-select-links' as any,
          data: pl as any,
          overrideAccess: true,
        })
        console.log(
          `[CREATED] PromoSelectLink #${created.id}: "${pl.campaignTitle}" (status: ${pl.status})`,
        )
      }
    }
  }

  console.log('\n=== VERIFICACIÓN FINAL DE CONTEOS ===')
  const [finalAssets, finalTemplates, finalPolls, finalPromoLinks] = await Promise.all([
    payload.count({ collection: 'marketing-assets' as any, overrideAccess: true }),
    payload.count({ collection: 'flyer-templates' as any, overrideAccess: true }),
    payload.count({ collection: 'community-polls' as any, overrideAccess: true }),
    payload.count({ collection: 'promo-select-links' as any, overrideAccess: true }),
  ])
  console.log(
    `Conteo final -> marketing-assets: ${finalAssets.totalDocs}, flyer-templates: ${finalTemplates.totalDocs}, community-polls: ${finalPolls.totalDocs}, promo-select-links: ${finalPromoLinks.totalDocs}`,
  )

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error ejecutando seed-community-samples:', err)
  process.exit(1)
})
