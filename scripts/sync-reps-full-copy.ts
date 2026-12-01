import { getPayload } from 'payload'
import config from '../payload.config'

interface OfficialRepRecord {
  order: number
  slug: string
  brand: string
  title: string
  serviceBadge: string
  tag: string
  country: string
  locationSubtitle: string
  description: string
  popupSummary: string
  popupHighlights: string
  fallbackImageUrl: string
}

const OFFICIAL_8_REPS: OfficialRepRecord[] = [
  {
    order: 1,
    slug: 'caribe-mexicano',
    brand: 'Caribe Mexicano',
    title: 'Caribe Mexicano',
    serviceBadge: 'Destino',
    tag: 'Cultura, arqueología y playas',
    country: 'México',
    locationSubtitle: '12 destinos para explorar',
    description:
      'Promoción turística de los destinos del Caribe Mexicano, conectando su diversidad cultural, gastronómica y hotelera.',
    popupSummary:
      'Desarrollamos los servicios de relaciones públicas y gestión de prensa para el destino con foco en el mercado argentino logrando generar posicionamiento tanto en el trade como en el público B2C.',
    popupHighlights: '12 destinos',
    fallbackImageUrl: '/assets/reps/rep-hero-caribe-mexicano.jpg',
  },
  {
    order: 2,
    slug: 'atelier-de-hoteles',
    brand: 'Atelier de Hoteles',
    title: 'Atelier de Hoteles',
    serviceBadge: 'Cadena hotelera solo adultos',
    tag: 'Lujo descalzo, gastronomía a la carta',
    country: 'México',
    locationSubtitle: 'Playa Mujeres',
    description:
      'Cadena hotelera 100% mexicana reconocida por su concepto de Hospitalidad Hecha a Mano, lujo y arte contemporáneo, con experiencias gastronómicas y de wellness.',
    popupSummary:
      'Desde su inauguración en el año 2019 impulsamos la promoción de su propiedad ATELIER Playa Mujeres para mayores de 16 años en segmento lujo, tailor made, serendipians y virtuoso con foco en leisure, romance, bodas y MICE.',
    popupHighlights: '+25 centros de consumo',
    fallbackImageUrl: '/assets/reps/rep-hero-atelier-de-hoteles.jpg',
  },
  {
    order: 3,
    slug: 'hoteles-solaris',
    brand: 'Hoteles Solaris',
    title: 'Hoteles Solaris',
    serviceBadge: 'Cadena hotelera familiar y solo adultos',
    tag: 'Resorts 4* y 5*',
    country: 'México',
    locationSubtitle: 'Cancún y Los Cabos',
    description:
      'Hoteles todo incluido ubicados en el Caribe y el Pacífico mexicano con propuestas pensadas para familias, parejas y solo adultos, combinando servicio personalizado, entretenimiento y gastronomía.',
    popupSummary:
      'Acercamos la propuesta hotelera a tour operadores con venta de paquetes con cupos aéreos confirmados, y agencias especializadas en comercialización de FIT, y grupos tanto sociales como de segmento Bodas.',
    popupHighlights: '5 propiedades',
    fallbackImageUrl: '/assets/reps/rep-hero-hoteles-solaris.jpg',
  },
  {
    order: 4,
    slug: 'enjoy-travel-group',
    brand: 'Enjoy Travel Group',
    title: 'Enjoy Travel Group',
    serviceBadge: 'DMC - Receptivo',
    tag: 'Plataforma de confirmación inmediata',
    country: 'América y Europa',
    locationSubtitle: 'Multidestino',
    description:
      'DMC con más de 20 años de trayectoria con operación receptiva en diversos destinos de América y Europa. Cuenta con EnjoyPro una plataforma dedicada al trade con confirmación inmediata de hotelería y servicios.',
    popupSummary:
      'Desde el año 2021 trabajamos en el posicionamiento de los servicios de este DMC que se destaca por su servicio personalizado más allá de su plataforma online. Durante los últimos 2 años acompañamos las aperturas de sus nuevos receptivos en México, República Dominicana, Canadá, Argentina y Europa.',
    popupHighlights: '+10 países',
    fallbackImageUrl: '/assets/reps/rep-hero-enjoy-travel-group.jpg',
  },
  {
    order: 5,
    slug: 'islas-caiman',
    brand: 'Islas Caimán',
    title: 'Islas Caimán',
    serviceBadge: 'Destino',
    tag: 'Ultra lujo, gastronomía, playas',
    country: 'Islas Caimán',
    locationSubtitle: 'Capital culinaria del Caribe',
    description:
      'Promoción turística de las tres islas que conforman este maravilloso destino: Grand Cayman, Cayman Brac y Little Cayman, que destacan por su gastronomía y hotelería de primer nivel, sus atractivos naturales y playas y sus +365 sitios de buceo.',
    popupSummary:
      'Desde hace 5 años gestionamos tanto actividades trade como de PR para el destino en el mercado de Argentina, desarrollando acciones consistentes a aumentar el volumen de turistas argentinos con ingreso y pernocte en el destino.',
    popupHighlights: '+365 sitios de buceo',
    fallbackImageUrl: '/assets/reps/rep-hero-islas-caiman.jpg',
  },
  {
    order: 6,
    slug: 'xplorer-dmc',
    brand: 'Xplorer USA',
    title: 'Xplorer USA',
    serviceBadge: 'DMC - Receptivo',
    tag: 'Casas, yates, campervans, lujo',
    country: 'Estados Unidos',
    locationSubtitle: 'La Florida, Costa Oeste y Costa Este',
    description:
      'Operador receptivo integral en los Estados Unidos, especializado en circuitos guiados en español, hotelería y servicios así como experiencias a medida para pasajeros exigentes, VIP y que buscan lujo.',
    popupSummary:
      'Nos enfocamos en la promoción, comercialización y distribución entre tour operadores y agencias de viajes de los mercados de Cono Sur que buscan soluciones de producto diferencial en USA.',
    popupHighlights: '+500 experiencias',
    fallbackImageUrl: '/assets/reps/rep-hero-xplorer-usa.jpg',
  },
  {
    order: 7,
    slug: 'mais-brasil',
    brand: 'Mais Brasil',
    title: 'Mais Brasil',
    serviceBadge: 'DMC - Receptivo',
    tag: 'Plataforma online, eventos y grupos',
    country: 'Brasil',
    locationSubtitle: '+7.000 hoteles y servicios con confirmación inmediata',
    description:
      'Receptivo DMC con operación en todo el territorio brasilero que se destaca por su plataforma tecnológica, integrada a varios channels como también por su servicio personalizado, la comercialización de grandes eventos (Fórmula 1 y espectáculos internacionales), así como por el manejo de grupos tanto sociales como corporativos.',
    popupSummary:
      'Incorporada en 2026 como representación turística, promoveremos sus servicios y valores agregados entre tour operadores de Argentina, y la región, gestionando también su presencia en medios.',
    popupHighlights: '+7.000 hoteles y servicios',
    fallbackImageUrl: '/assets/reps/rep-hero-mais-brasil.jpg',
  },
  {
    order: 8,
    slug: 'hellenic-travel-network',
    brand: 'Hellenic Travel Network',
    title: 'Hellenic Travel Network',
    serviceBadge: 'DMC - Receptivo',
    tag: '+50 circuitos con salidas garantizadas',
    country: 'Europa',
    locationSubtitle: 'Grecia, Turquía y combinados',
    description:
      'DMC con sede en Atenas, y operación de circuitos garantizados en todo Grecia, Turquía y combinados con destinos de Europa y Oriente. Cuenta con un amplio catálogo así como con una plataforma de confirmación inmediata. Asimismo, ofrece armado a medida de propuestas tanto para individuales como para grupos.',
    popupSummary:
      'Desde el año 2023 somos sus representantes para toda la región, logrando no solo afianzar mercados maduros como Argentina y Uruguay sino también aperturar y generar ventas en nuevas plazas como Paraguay, Bolivia y Perú.',
    popupHighlights: '+50 circuitos garantizados',
    fallbackImageUrl: '/assets/reps/rep-hero-hellenic-travel-network.jpg',
  },
]

async function run() {
  const payload = await getPayload({ config })

  // 1. Actualizar colección `representations` preservando sus coverImage (Media IDs)
  const mediaBySlug = new Map<string, number>()

  for (const rep of OFFICIAL_8_REPS) {
    const found = await payload.find({
      collection: 'representations',
      where: { slug: { equals: rep.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const doc = found.docs?.[0] as any
    if (doc) {
      if (typeof doc.coverImage === 'number') {
        mediaBySlug.set(rep.slug, doc.coverImage)
      }
      await payload.update({
        collection: 'representations',
        id: doc.id,
        overrideAccess: true,
        data: {
          order: rep.order,
          isPublished: true,
          brand: rep.brand,
          title: rep.title,
          serviceBadge: rep.serviceBadge,
          tag: rep.tag,
          country: rep.country,
          locationSubtitle: rep.locationSubtitle,
          description: rep.description,
          popupSummary: rep.popupSummary,
          popupHighlights: rep.popupHighlights,
          coverImageUrl: doc.coverImageUrl || rep.fallbackImageUrl,
        } as any,
      })
    }
  }
  console.log(`✅ Colección Reps actualizada con textos exactos: ${OFFICIAL_8_REPS.length}/8`)

  // 2. Actualizar bloque `representations` en la página Home (8 REPs + 9.ª tarjeta CTA intacta)
  const homeRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const homeDoc = homeRes.docs?.[0] as any
  if (!homeDoc || !Array.isArray(homeDoc.layout)) {
    console.error('❌ No se encontró el layout de la página Home.')
    process.exit(1)
  }

  const updatedLayout = homeDoc.layout.map((block: any) => {
    if (block.blockType !== 'representations') return block

    const existingCta = Array.isArray(block.items)
      ? block.items.find((it: any) => it?.cardType === 'cta')
      : null

    const ctaCard = existingCta || {
      cardType: 'cta',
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

    const synced8Items = OFFICIAL_8_REPS.map((rep) => {
      const mediaId = mediaBySlug.get(rep.slug)
      return {
        cardType: 'rep' as const,
        isPublished: true,
        brand: rep.brand,
        title: rep.title,
        serviceBadge: rep.serviceBadge,
        tag: rep.tag,
        category: rep.serviceBadge,
        country: rep.country,
        locationSubtitle: rep.locationSubtitle,
        description: rep.description,
        popupSummary: rep.popupSummary,
        popupHighlights: rep.popupHighlights,
        ...(mediaId ? { image: mediaId } : {}),
        imageUrl: rep.fallbackImageUrl,
      }
    })

    return {
      ...block,
      items: [...synced8Items, ctaCard],
    }
  })

  await payload.update({
    collection: 'pages',
    id: homeDoc.id,
    data: { layout: updatedLayout },
    overrideAccess: true,
  })

  console.log('✅ Bloque REPs en Home sincronizado (8 REPs con textoCard + textoPopup + 9.ª CTA).')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando textos de REPs:', err)
  process.exit(1)
})
