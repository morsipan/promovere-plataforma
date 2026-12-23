import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

async function run() {
  const payload = await getPayload({ config })

  // 1. Actualizar Barra Superior Contextual de Comunidad (header.communityNav)
  const existingHeader = (await payload.findGlobal({
    slug: 'header',
    depth: 0,
    overrideAccess: true,
  })) as any

  await payload.updateGlobal({
    slug: 'header',
    data: {
      communityNav: {
        ...(existingHeader?.communityNav || {}),
        backToSiteLabel: existingHeader?.communityNav?.backToSiteLabel || 'Volver',
        backToSiteUrl: existingHeader?.communityNav?.backToSiteUrl || '/',
        communityLinks: [
          { label: 'Herramientas', href: '#herramientas' },
          { label: 'Incentivos', href: '#incentivos' },
          { label: 'Destinos', href: '#destinos' },
          { label: 'Capacitaciones', href: '#capacitaciones' },
          { label: 'Guías y novedades', href: '#novedades' },
        ],
        secondaryActionLabel: 'Acceder',
        secondaryActionUrl: '/login',
        primaryCtaLabel: 'Registrarme',
        primaryCtaUrl: '/register',
      },
    } as any,
    overrideAccess: true,
  })
  console.log('✅ header.communityNav actualizado en el orden solicitado.')

  // 2. Reordenar y depurar la página abierta de Comunidad (slug: 'comunidad')
  const pageRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'comunidad' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  const comunidadPage = pageRes?.docs?.[0] as any
  if (!comunidadPage) {
    console.warn('⚠️ No se encontró página slug="comunidad".')
    process.exit(0)
  }

  const currentLayout: any[] = Array.isArray(comunidadPage.layout) ? comunidadPage.layout : []
  const byType = new Map<string, any>()
  for (const block of currentLayout) {
    if (block?.blockType && !byType.has(block.blockType)) {
      byType.set(block.blockType, block)
    }
  }

  const nextLayout: any[] = []

  // 1) Hero
  if (byType.has('communityHero')) {
    nextLayout.push(byType.get('communityHero'))
  }

  // 2) Herramientas en tiempo real (flyers/itinerarios) + 3) Pasaportes y Vuelos debajo
  if (byType.has('communitySmartTools')) {
    nextLayout.push({
      ...byType.get('communitySmartTools'),
      badge: 'Herramientas en Tiempo Real',
      title: 'Herramientas en tiempo real',
      subtitle:
        'Accedé a generadores de itinerarios, diseñador de flyers personalizados y utilidades operativas desarrolladas para agilizar la gestión diaria de tu agencia.',
    })
  }
  if (byType.has('communityCommercialTools')) {
    nextLayout.push({
      ...byType.get('communityCommercialTools'),
      badge: 'Pasaportes y Vuelos',
      title: 'Pasaportes y Vuelos en Vivo',
      subtitle:
        'Consultá requisitos migratorios actualizados y realizá el seguimiento de vuelos de tus pasajeros directamente desde tu panel.',
    })
  }

  // 4) Incentivos y promos exclusivas para agentes de viajes
  if (byType.has('communityPromotionsPreview')) {
    nextLayout.push({
      ...byType.get('communityPromotionsPreview'),
      badge: 'Tarifas de agentes e Incentivos',
      title: 'Incentivos y promos exclusivas para agentes de viajes',
      subtitle:
        'Accedé a tarifas de agentes, planes de incentivos por ventas, descuentos especiales y promociones vigentes dentro del portal privado.',
    })
  }

  // 5) Destinos y catálogos (REPs landings + preview de 3 webinars debajo)
  if (byType.has('communityRepsGrid')) {
    nextLayout.push({
      ...byType.get('communityRepsGrid'),
      badge: 'DESTINOS Y CATÁLOGOS',
      title: 'Destinos y catálogos',
      subtitle:
        'Explorá las fichas completas de nuestras marcas y representaciones oficiales en América Latina. Iniciá sesión en Comunidad para descargar material comercial, fotos, videos y acceder a beneficios exclusivos.',
    })
  }

  // 6) Guías comerciales y tendencias para potenciar tus ventas (3 notas + botón)
  if (byType.has('communityNewsBlog')) {
    nextLayout.push({
      ...byType.get('communityNewsBlog'),
      badge: 'GUÍAS COMERCIALES Y NOVEDADES',
      title: 'Guías comerciales y tendencias para potenciar tus ventas',
      subtitle:
        'Recursos editoriales, lanzamientos de destinos y novedades de nuestras marcas representadas para profesionales del turismo.',
      itemsLimit: 3,
      ctaLabel: 'Acceder a Guías comerciales y novedades',
      ctaUrl: '/blog',
    })
  }

  // 7) Cierre con botón "Registrate ahora, es 100% gratis" + Comunidad de WhatsApp
  // NOTA: Se elimina explícitamente `communityPressMedia` (Prensa y comunicación)
  //       y `communityFeaturedProducts` (duplicado de Destinos).
  if (byType.has('communityWhatsApp')) {
    nextLayout.push(byType.get('communityWhatsApp'))
  }

  await payload.update({
    collection: 'pages',
    id: comunidadPage.id,
    data: {
      layout: nextLayout,
    } as any,
    overrideAccess: true,
  })

  console.log(
    '✅ Página /comunidad sincronizada:',
    nextLayout.map((b) => `${b.blockType}: ${b.title || ''}`)
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando /comunidad:', err)
  process.exit(1)
})
