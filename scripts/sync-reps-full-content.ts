import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

interface RepSourceSpec {
  slug: string
  officialUrl: string
  introTitle: string
  strategicAlliance?: {
    enabled: boolean
    partnerName: string
    description: string
  }
  defaultSections: any[]
  defaultCustomCtas: Array<{
    label: string
    ctaType: 'multimedia_drive' | 'documentation' | 'connectivity' | 'training' | 'contract' | 'custom'
    actionSource: 'external_url' | 'media_file'
    url?: string
    requiresLogin: boolean
    visibleFor: 'all' | 'mayorista' | 'minorista'
  }>
}

const REP_SPECS: RepSourceSpec[] = [
  {
    slug: 'caribe-mexicano',
    officialUrl: 'https://www.promovere.com.ar/reps/caribe-mexicano',
    introTitle: '12 paraísos en un mismo destino',
    strategicAlliance: {
      enabled: true,
      partnerName: 'Interlux Group',
      description:
        'Firma internacional en el marco de la alianza estratégica como representante oficial de Caribe Mexicano en Latinoamérica.',
    },
    defaultSections: [
      {
        blockType: 'propertiesCarousel',
        title: '12 Paraísos en un Mismo Destino',
        subtitle:
          'Desde playas icónicas hasta pueblos mágicos, islas de ensueño y zonas arqueológicas frente al mar Caribe.',
        slides: [
          {
            name: 'Cancún',
            locationTag: 'Caribe Mexicano',
            description: 'Conectividad aérea líder, hotelería all-inclusive y vida nocturna de clase mundial.',
          },
          {
            name: 'Riviera Maya',
            locationTag: 'Caribe Mexicano',
            description: 'Playas de arena blanca, cenotes, parques temáticos y resorts de lujo.',
          },
          {
            name: 'Costa Mujeres',
            locationTag: 'Caribe Mexicano',
            description: 'Zona en expansión con propiedades de nueva generación y entorno natural exclusivo.',
          },
          {
            name: 'Tulum',
            locationTag: 'Caribe Mexicano',
            description: 'Arqueología frente al mar, bienestar, gastronomía y hoteles boutique.',
          },
          {
            name: 'Isla Mujeres & Cozumel',
            locationTag: 'Caribe Mexicano',
            description: 'Arrecifes coralinos, buceo de renombre internacional y playas tranquilas.',
          },
          {
            name: 'Holbox & Bacalar',
            locationTag: 'Caribe Mexicano',
            description: 'Naturaleza virgen, laguna de los siete colores y experiencias sustentables.',
          },
        ],
      },
      {
        blockType: 'differentialsGrid',
        badge: 'SEGMENTOS Y DIFERENCIALES',
        title: 'Claves comerciales para vender Caribe Mexicano',
        items: [
          {
            title: 'Conectividad aérea estratégica',
            description: 'Vuelos directos y conexiones ágiles desde los principales mercados emisores de América Latina.',
          },
          {
            title: 'Diversidad hotelera y gastronómica',
            description: 'Desde resorts familiares hasta propiedades solo adultos, boutique y ultra lujo.',
          },
          {
            title: 'Cultura, bodas y MICE',
            description: 'Infraestructura líder para grupos, incentivos, lunas de miel y turismo cultural.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Caribe Mexicano',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Caribe%20Mexicano',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'atelier-de-hoteles',
    officialUrl: 'https://www.promovere.com.ar/reps/atelier-de-hoteles',
    introTitle: 'Hospitalidad Hecha a Mano en Playa Mujeres',
    defaultSections: [
      {
        blockType: 'differentialsGrid',
        badge: 'DIFERENCIALES DE LUJO',
        title: 'ATELIER Playa Mujeres — Solo Adultos (+16)',
        subtitle: 'Arte mexicano contemporáneo, gastronomía de autor y servicio personalizado en Costa Mujeres.',
        items: [
          {
            title: 'Gastronomía de especialidad',
            description: 'Más de 25 centros de consumo, incluyendo María Dolores by Edgar Núñez.',
          },
          {
            title: 'Suites de diseño y categoría INSPIRA',
            description: 'Espacios amplios, amenidades exclusivas y beneficios diferenciales para pasajeros VIP.',
          },
          {
            title: 'Romance, Bodas y MICE',
            description: 'Espacios dedicados para bodas de destino, incentivos y viajes a medida.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Atelier de Hoteles',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Atelier%20de%20Hoteles',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'hoteles-solaris',
    officialUrl: 'https://www.promovere.com.ar/reps/hoteles-solaris',
    introTitle: 'Cancún y Los Cabos — All Inclusive para Familias y Solo Adultos',
    defaultSections: [
      {
        blockType: 'propertiesCarousel',
        title: 'Nuestros Hoteles Solaris',
        subtitle: 'Propiedades todo incluido ubicadas frente al mar en Cancún y Los Cabos.',
        slides: [
          {
            name: 'Royal Solaris Cancún',
            locationTag: 'Cancún · Familiar',
            description: 'Resort familiar todo incluido en la Zona Hotelera con parque acuático y entretenimiento.',
          },
          {
            name: 'GR Solaris Cancún',
            locationTag: 'Cancún · Familiar',
            description: 'Ubicación privilegiada frente al mar con gastronomía variada y actividades diarias.',
          },
          {
            name: 'GR Caribe Deluxe by Solaris',
            locationTag: 'Cancún · Familiar & Parejas',
            description: 'Arquitectura mediterránea, ambiente íntimo y acceso a instalaciones hermanas.',
          },
          {
            name: 'GR Solaris Lighthouse',
            locationTag: 'Los Cabos · Todo Incluido',
            description: 'Propiedad renovada frente al Mar de Cortés ideal para familias y parejas.',
          },
          {
            name: 'Royal Solaris Los Cabos',
            locationTag: 'Los Cabos · Familiar',
            description: 'Resort todo incluido en San José del Cabo con vistas panorámicas y servicio cálido.',
          },
        ],
      },
      {
        blockType: 'closingHighlightBanner',
        title: 'Hoteles Solaris disponibles para el trade de América Latina',
        subtitle:
          'Consultá disponibilidad para grupos sociales, bodas de destino y cupos aéreos confirmados a través de operadores mayoristas oficiales.',
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Hoteles Solaris',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Hoteles%20Solaris',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'enjoy-travel-group',
    officialUrl: 'https://www.promovere.com.ar/reps/enjoy-travel-group',
    introTitle: 'DMC Multidestino en América y Europa',
    defaultSections: [
      {
        blockType: 'differentialsGrid',
        badge: 'PLATAFORMA Y OPERACIÓN',
        title: 'Soluciones integrales para el trade turístico',
        items: [
          {
            title: 'Plataforma EnjoyPro',
            description: 'Confirmación inmediata de hotelería, traslados y servicios en destino.',
          },
          {
            title: 'Operación receptiva propia',
            description: 'Presencia en México, República Dominicana, Cuba, Canadá, Argentina y Europa.',
          },
          {
            title: 'Soporte personalizado B2B',
            description: 'Acompañamiento comercial dedicado para individuales, grupos y programas a medida.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Solicitá tu conectividad / acceso EnjoyPro',
        ctaType: 'connectivity',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Conectividad%20Enjoy%20Travel%20Group',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'mais-brasil',
    officialUrl: 'https://www.promovere.com.ar/reps/mais-brasil',
    introTitle: 'Receptivo DMC con Cobertura en Todo Brasil',
    defaultSections: [
      {
        blockType: 'differentialsGrid',
        badge: 'CONECTIVIDAD Y SERVICIOS',
        title: 'Tecnología y servicio personalizado en todo Brasil',
        items: [
          {
            title: '+7.000 hoteles y servicios',
            description: 'Amplio inventario con confirmación inmediata e integración vía canales XML/API.',
          },
          {
            title: 'Grandes eventos y espectáculos',
            description: 'Operación especializada para Fórmula 1, shows internacionales y eventos corporativos.',
          },
          {
            title: 'Grupos sociales y MICE',
            description: 'Atención integral en playas del nordeste, Río de Janeiro, San Pablo y destinos de naturaleza.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Solicitá tu conectividad con Mais Brasil',
        ctaType: 'connectivity',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Conectividad%20Mais%20Brasil',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'hellenic-travel-network',
    officialUrl: 'https://www.promovere.com.ar/reps/hellenic-travel-network',
    introTitle: 'Grecia, Turquía y Combinados en Español',
    defaultSections: [
      {
        blockType: 'differentialsGrid',
        badge: 'CIRCUITOS GARANTIZADOS',
        title: 'Especialistas en el Mediterráneo Oriental',
        items: [
          {
            title: '+50 circuitos con salidas garantizadas',
            description: 'Programación regular en español por Atenas, Grecia Clásica, Islas Griegas y Turquía.',
          },
          {
            title: 'Armado a medida y lunas de miel',
            description: 'Hoteles boutique, ferries, traslados privados y experiencias culturales curadas.',
          },
          {
            title: 'Plataforma de confirmación inmediata',
            description: 'Herramienta ágil para operadores y agencias de Argentina, Uruguay, Paraguay, Bolivia y Perú.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Grecia y Turquía',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Hellenic%20Travel%20Network',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'xplorer-dmc',
    officialUrl: 'https://www.promovere.com.ar/reps/xplorer-dmc',
    introTitle: 'Experiencias a Medida y Lujo en Estados Unidos',
    defaultSections: [
      {
        blockType: 'differentialsGrid',
        badge: 'TAILOR MADE USA',
        title: 'Florida, Costa Oeste y Costa Este',
        items: [
          {
            title: '+500 experiencias curadas',
            description: 'Circuitos guiados en español, parques, gastronomía y recorridos exclusivos.',
          },
          {
            title: 'Casas, yates y campervans',
            description: 'Soluciones de alojamiento y movilidad diferencial para familias y viajeros VIP.',
          },
          {
            title: 'Atención personalizada en destino',
            description: 'Soporte directo para agencias y tour operadores del Cono Sur.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Xplorer USA',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Xplorer%20USA',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
  {
    slug: 'islas-caiman',
    officialUrl: 'https://www.promovere.com.ar/reps/islas-caim%C3%A1n',
    introTitle: 'Tres Islas Únicas en el Corazón del Caribe',
    defaultSections: [
      {
        blockType: 'propertiesCarousel',
        title: 'Descubrí las Tres Islas Caimán',
        subtitle: 'Capital culinaria del Caribe, aguas cristalinas y hospitalidad de primer nivel.',
        slides: [
          {
            name: 'Grand Cayman',
            locationTag: 'Seven Mile Beach',
            description: 'Playa icónica, gastronomía de autor, Stingray City y hotelería ultra lujo.',
          },
          {
            name: 'Cayman Brac',
            locationTag: 'Naturaleza & Aventura',
            description: 'Acantilados, senderismo, cuevas y sitios emblemáticos de buceo.',
          },
          {
            name: 'Little Cayman',
            locationTag: 'Exclusividad & Buceo',
            description: 'Santuario natural, tranquilidad absoluta y paredes de coral de clase mundial.',
          },
        ],
      },
    ],
    defaultCustomCtas: [
      {
        label: 'Pedí tu capacitación de Islas Caimán',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'mailto:marketing@promovere.com.ar?subject=Capacitaci%C3%B3n%20Islas%20Caim%C3%A1n',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },
]

async function extractExternalSignals(url: string): Promise<{
  youtubeUrl?: string
  vrUrl?: string
  driveUrl?: string
}> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'PromovereSyncBot/1.0' },
    })
    clearTimeout(timer)
    if (!res.ok) return {}
    const html = await res.text()

    const ytMatch = html.match(
      /https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)[a-zA-Z0-9_-]{11}/i
    )
    const vrMatch = html.match(
      /https?:\/\/(?:my\.matterport\.com\/show\/\?m=[a-zA-Z0-9_-]+|kuula\.co\/share\/[a-zA-Z0-9/_-]+|tour\.atelier[a-zA-Z0-9./?=&_-]+)/i
    )
    const driveMatch = html.match(
      /https?:\/\/drive\.google\.com\/(?:drive\/folders|file\/d)\/[a-zA-Z0-9_-]+/i
    )

    return {
      youtubeUrl: ytMatch?.[0],
      vrUrl: vrMatch?.[0],
      driveUrl: driveMatch?.[0],
    }
  } catch {
    return {}
  }
}

async function run() {
  console.log('🔄 Sincronizando contenido completo y editable de las 8 REPs en PostgreSQL...')
  const payload = await getPayload({ config })

  for (const spec of REP_SPECS) {
    const found = await payload.find({
      collection: 'representations',
      where: { slug: { equals: spec.slug } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })

    const doc = found.docs?.[0] as any
    if (!doc) {
      console.warn(`⚠️  No se encontró la REP con slug "${spec.slug}".`)
      continue
    }

    const signals = await extractExternalSignals(spec.officialUrl)
    const updateData: Record<string, any> = {}

    if (!doc.introTitle) {
      updateData.introTitle = spec.introTitle
    }
    if (!doc.backToCommunityLabel) {
      updateData.backToCommunityLabel = 'Volver a Comunidad'
    }
    if (!doc.backToCommunityUrl) {
      updateData.backToCommunityUrl = '/comunidad#reps'
    }
    if (spec.strategicAlliance && !doc.strategicAlliance?.enabled) {
      updateData.strategicAlliance = spec.strategicAlliance
    }
    if (signals.youtubeUrl && !doc.featuredVideo?.youtubeOrEmbedUrl) {
      updateData.featuredVideo = {
        title: `Descubrí ${doc.brand || doc.title} en video`,
        youtubeOrEmbedUrl: signals.youtubeUrl,
        fallbackNotice: 'Video institucional temporalmente no disponible.',
      }
    }

    const existingSections: any[] = Array.isArray(doc.sections) ? doc.sections : []
    const cleanedExistingSections = existingSections.filter(
      (s) =>
        !(
          s?.blockType === 'virtualTourVr' &&
          typeof s?.vrEmbedUrl === 'string' &&
          (s.vrEmbedUrl.includes('googleusercontent.com') || s.vrEmbedUrl.includes('google.com/url'))
        )
    )
    if (cleanedExistingSections.length !== existingSections.length) {
      updateData.sections = cleanedExistingSections
    } else if (existingSections.length === 0) {
      const nextSections = [...spec.defaultSections]
      if (signals.vrUrl) {
        nextSections.push({
          blockType: 'virtualTourVr',
          title: `Recorrido Virtual 360° — ${doc.brand || doc.title}`,
          description: 'Explorá los espacios y facilidades en formato interactivo 360°.',
          vrEmbedUrl: signals.vrUrl,
          ctaLabel: 'Abrir experiencia VR en pantalla completa',
        })
      }
      updateData.sections = nextSections
    }

    const existingCtas: any[] = Array.isArray(doc.customCtas) ? doc.customCtas : []
    const cleanedCtas = existingCtas.filter(
      (c) => !(typeof c?.url === 'string' && c.url.includes('drive.google.com/viewer/main'))
    )
    if (cleanedCtas.length !== existingCtas.length) {
      updateData.customCtas = cleanedCtas
    }
    if (typeof doc.mediaKitUrl === 'string' && doc.mediaKitUrl.includes('drive.google.com/viewer/main')) {
      updateData.mediaKitUrl = signals.driveUrl || null
    }
    if (existingCtas.length === 0) {
      const nextCtas = [...spec.defaultCustomCtas]
      if (signals.driveUrl) {
        nextCtas.unshift({
          label: 'Descargar material multimedia (Drive)',
          ctaType: 'multimedia_drive',
          actionSource: 'external_url',
          url: signals.driveUrl,
          requiresLogin: true,
          visibleFor: 'all',
        })
        if (!doc.mediaKitUrl) {
          updateData.mediaKitUrl = signals.driveUrl
        }
      }
      updateData.customCtas = nextCtas
    }

    if (!doc.seo?.metaTitle) {
      updateData.seo = {
        metaTitle: `${doc.brand || doc.title} — Representación Oficial | Comunidad Promovêre`,
        metaDescription: doc.tagline || doc.description || '',
        aeoSummary: doc.description || '',
      }
    }

    if (Object.keys(updateData).length > 0) {
      await payload.update({
        collection: 'representations',
        id: doc.id,
        data: updateData,
        overrideAccess: true,
      })
      console.log(
        `✅ ${spec.slug} actualizada (${Object.keys(updateData).join(', ')})` +
          (signals.youtubeUrl ? ' [YouTube detectado]' : '') +
          (signals.vrUrl ? ' [VR detectado]' : '') +
          (signals.driveUrl ? ' [Drive detectado]' : '')
      )
    } else {
      console.log(`ℹ️  ${spec.slug} ya tenía su estructura modular completa.`)
    }
  }

  console.log('✅ Sincronización de las 8 REPs finalizada.')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando REPs:', err)
  process.exit(1)
})
