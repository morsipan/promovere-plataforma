export type MagazinePageType = 'cover' | 'destination' | 'ad' | 'editorial'
export type MagazinePageAdStatus = 'active' | 'available' | 'paused'
export type MagazineCoverTeaserColor = 'green' | 'blue' | 'white'

export interface MagazineCoverTeaserItem {
  kicker: string
  headline: string
  accentColor: MagazineCoverTeaserColor
  targetPageNumber?: number | null
  blogPost?: number | string | null
}

/**
 * Avances / titulares secundarios precargados para la Portada estilo Rolling Stone (Página 1),
 * enlazados directamente a las páginas interiores de destinos y tendencias.
 */
export function buildDefaultCoverTeasers(): MagazineCoverTeaserItem[] {
  return [
    {
      kicker: 'CARIBE MEXICANO',
      headline: 'All-inclusive de nueva generación y claves para el trade',
      accentColor: 'green',
      targetPageNumber: 4,
    },
    {
      kicker: 'BRASIL',
      headline: 'Playas, hospitalidad boutique y rutas combinadas todo el año',
      accentColor: 'blue',
      targetPageNumber: 7,
    },
    {
      kicker: 'GRECIA',
      headline: 'Islas icónicas, circuitos culturales y lunas de miel a medida',
      accentColor: 'white',
      targetPageNumber: 10,
    },
    {
      kicker: 'ISLAS CAIMÁN',
      headline: 'Capital culinaria del Caribe y lujo relajado en Seven Mile Beach',
      accentColor: 'green',
      targetPageNumber: 13,
    },
    {
      kicker: 'TENDENCIAS',
      headline: 'Turismo de lujo, grupos MICE y bodas de destino en LATAM',
      accentColor: 'blue',
      targetPageNumber: 16,
    },
  ]
}

export interface MagazinePageTemplateItem {
  pageNumber: number
  pageType: MagazinePageType
  sourceType: 'editorial_blog' | 'pdf_design' | 'direct_image'
  destinationLabel?: string
  title: string
  subtitle?: string
  body?: string
  blogPost?: number | string | null
  adBrand?: string
  adStatus?: MagazinePageAdStatus
  ctaLabel?: string
  externalUrl?: string
}

export interface MinimalBlogPostRef {
  id: number | string
  title?: string | null
  excerpt?: string | null
  category?: string | null
  brand?: string | null
  slug?: string | null
}

/**
 * Construye la plantilla base coherente de 20 páginas para el Magazine Virtual:
 * - Página 1: Portada vinculada a la nota central del Blog (si existe).
 * - Páginas dedicadas a Publicidad (6 espacios + contratapa = 7 páginas comerciales).
 * - Páginas editoriales por Destino y tendencias (10 páginas).
 * - Páginas editoriales / sumario / agenda trade (2 páginas).
 * Total: 20 páginas listas para editar y previsualizar sin inventar tarifas ni precios.
 */
export function buildDefault20PageTemplate(
  blogPosts: MinimalBlogPostRef[] = [],
): MagazinePageTemplateItem[] {
  const leadPost = blogPosts[0] || null
  const post2 = blogPosts[1] || null
  const post3 = blogPosts[2] || null
  const post4 = blogPosts[3] || null
  const post5 = blogPosts[4] || null

  const rawItems: Array<Omit<MagazinePageTemplateItem, 'sourceType'>> = [
    // Página 1: Portada (Nota Central)
    {
      pageNumber: 1,
      pageType: 'cover',
      destinationLabel: 'Nota Central · Portada',
      title: leadPost?.title || 'Promovêre Magazine — Edición Especial Trade LATAM',
      subtitle:
        leadPost?.excerpt ||
        'Tendencias, novedades de destinos, hotelería y oportunidades comerciales para agencias y operadores de América Latina.',
      body: 'Edición digital interactiva curada por el equipo de Promovêre para conectar marcas y destinos de clase mundial con el trade turístico.',
      blogPost: leadPost?.id ?? null,
      ctaLabel: leadPost ? 'Leer nota central' : 'Comenzar recorrido',
    },
    // Página 2: Editorial / Sumario
    {
      pageNumber: 2,
      pageType: 'editorial',
      destinationLabel: 'Editorial & Sumario',
      title: 'Bienvenidos a nuestra revista digital del trade',
      subtitle:
        'Un formato ágil y visual diseñado para recorrer en 20 páginas las principales novedades de nuestros destinos y partners.',
      body: 'En esta edición reunimos información clave sobre Caribe Mexicano, Brasil, Grecia, Islas Caimán y segmentos de alto valor como lujo a medida, grupos y bodas de destino, junto a espacios destacados para nuestras marcas aliadas.',
      ctaLabel: 'Explorar edición',
    },
    // Página 3: Publicidad #1
    {
      pageNumber: 3,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Apertura',
      title: 'Espacio Publicitario — Apertura de Edición',
      subtitle: 'Página completa reservada para marca o destino partner en apertura de revista.',
      adBrand: 'Partner Destacado #1',
      adStatus: 'available',
      ctaLabel: 'Conocer más',
    },
    // Página 4: Destino — Caribe Mexicano (Parte 1)
    {
      pageNumber: 4,
      pageType: 'destination',
      destinationLabel: 'Caribe Mexicano',
      title: post2?.title || 'Caribe Mexicano: evolución all-inclusive y hospitalidad de autor',
      subtitle:
        post2?.excerpt ||
        'Propuestas renovadas en Riviera Maya, Cancún y Costa Mujeres pensadas para el viajero latinoamericano.',
      body: 'La oferta del Caribe Mexicano continúa diferenciándose con propiedades de diseño, gastronomía de especialidad, conectividad aérea fortalecida y experiencias personalizadas tanto para familias como para solo adultos.',
      blogPost: post2?.id ?? null,
      ctaLabel: post2 ? 'Ver nota vinculada' : '',
    },
    // Página 5: Destino — Caribe Mexicano (Parte 2)
    {
      pageNumber: 5,
      pageType: 'destination',
      destinationLabel: 'Caribe Mexicano · Trade',
      title: 'Claves comerciales para potenciar ventas en el Caribe Mexicano',
      subtitle:
        'Cómo segmentar entre escapadas de bienestar, celebraciones, grupos y estadías premium.',
      body: 'Destacamos los diferenciales operativos, servicios de concierge, clubes exclusivos y beneficios de reserva anticipada que ayudan a las agencias a elevar la conversión y la satisfacción del pasajero.',
    },
    // Página 6: Publicidad #2
    {
      pageNumber: 6,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Caribe',
      title: 'Espacio Publicitario — Campaña Caribe',
      subtitle: 'Ubicación estratégica junto al dossier editorial de Caribe Mexicano.',
      adBrand: 'Partner Caribe',
      adStatus: 'available',
      ctaLabel: 'Visitar partner',
    },
    // Página 7: Destino — Brasil (Parte 1)
    {
      pageNumber: 7,
      pageType: 'destination',
      destinationLabel: 'Brasil',
      title: post3?.title || 'Brasil: naturaleza, playa y hospitalidad boutique todo el año',
      subtitle:
        post3?.excerpt ||
        'Destinos de nordeste, costa verde y experiencias urbanas que impulsan la demanda regional.',
      body: 'Brasil mantiene una posición protagónica para el mercado latinoamericano gracias a su diversidad geográfica, cercanía, amplia red aérea y una hotelería que combina calidez, gastronomía local y alto estándar de servicio.',
      blogPost: post3?.id ?? null,
      ctaLabel: post3 ? 'Ver nota vinculada' : '',
    },
    // Página 8: Destino — Brasil (Parte 2)
    {
      pageNumber: 8,
      pageType: 'destination',
      destinationLabel: 'Brasil · Experiencias',
      title: 'Rutas combinadas y resorts de playa en Brasil',
      subtitle:
        'Ideas de itinerarios flexibles para parejas, familias y viajes de incentivo.',
      body: 'Combinar escapadas culturales con estadías frente al mar permite diseñar propuestas diferenciales fuera de temporada alta, optimizando disponibilidad y experiencia en destino.',
    },
    // Página 9: Publicidad #3
    {
      pageNumber: 9,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Brasil',
      title: 'Espacio Publicitario — Campaña Brasil',
      subtitle: 'Página dedicada a cadenas hoteleras, receptores o destinos partners de Brasil.',
      adBrand: 'Partner Brasil',
      adStatus: 'available',
      ctaLabel: 'Ver campaña',
    },
    // Página 10: Destino — Grecia (Parte 1)
    {
      pageNumber: 10,
      pageType: 'destination',
      destinationLabel: 'Grecia',
      title: post4?.title || 'Grecia: islas icónicas, historia viva y lujo mediterráneo',
      subtitle:
        post4?.excerpt ||
        'Atenas, Santorini, Mykonos y joyas menos exploradas del mar Egeo para pasajeros exigentes.',
      body: 'Grecia se consolida entre los destinos europeos más aspiracionales para LATAM. La planificación anticipada y el asesoramiento especializado resultan esenciales para coordinar ferries, hoteles boutique y recorridos privados.',
      blogPost: post4?.id ?? null,
      ctaLabel: post4 ? 'Ver nota vinculada' : '',
    },
    // Página 11: Destino — Grecia (Parte 2)
    {
      pageNumber: 11,
      pageType: 'destination',
      destinationLabel: 'Grecia · Lunas de Miel',
      title: 'Grecia a medida: lunas de miel y escapadas de autor',
      subtitle:
        'Experiencias náuticas, gastronomía mediterránea y vistas incomparables al atardecer.',
      body: 'El segmento de viajes románticos y celebraciones encuentra en las Cícladas y Creta un escenario inmejorable, con servicios privados y propiedades de colección pensadas para estadías memorables.',
    },
    // Página 12: Publicidad #4
    {
      pageNumber: 12,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Centro',
      title: 'Espacio Publicitario — Página Central Destacada',
      subtitle: 'Ubicación de máxima visibilidad en el corazón de la edición digital.',
      adBrand: 'Partner Central',
      adStatus: 'available',
      ctaLabel: 'Descubrir propuesta',
    },
    // Página 13: Destino — Islas Caimán (Parte 1)
    {
      pageNumber: 13,
      pageType: 'destination',
      destinationLabel: 'Islas Caimán',
      title: post5?.title || 'Islas Caimán: aguas cristalinas, gastronomía y lujo relajado',
      subtitle:
        post5?.excerpt ||
        'Seven Mile Beach, vida marina de primer nivel y seguridad en el corazón del Caribe.',
      body: 'Conocidas como la capital culinaria del Caribe, Islas Caimán ofrecen una combinación única de playas serenas, buceo y snorkel de clase mundial, y hotelería premium orientada a viajeros que buscan exclusividad sin multitudes.',
      blogPost: post5?.id ?? null,
      ctaLabel: post5 ? 'Ver nota vinculada' : '',
    },
    // Página 14: Destino — Islas Caimán (Parte 2)
    {
      pageNumber: 14,
      pageType: 'destination',
      destinationLabel: 'Islas Caimán · Guía Trade',
      title: 'Perfil de pasajero y argumentos clave para vender Islas Caimán',
      subtitle:
        'Un destino diferencial para clientes repetidores del Caribe que buscan un salto de calidad.',
      body: 'Ideal para parejas, familias de alto perfil y amantes del buceo o la buena mesa. Su infraestructura moderna y la hospitalidad local garantizan una experiencia de primer nivel durante todo el año.',
    },
    // Página 15: Publicidad #5
    {
      pageNumber: 15,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Destinos',
      title: 'Espacio Publicitario — Destino o Marca Partner',
      subtitle: 'Página comercial preparada para integrar creatividad desde Media y enlace externo.',
      adBrand: 'Partner Destino',
      adStatus: 'available',
      ctaLabel: 'Más información',
    },
    // Página 16: Destino / Segmento — Turismo de Lujo & Tailor Made
    {
      pageNumber: 16,
      pageType: 'destination',
      destinationLabel: 'Lujo & Tailor Made',
      title: 'Turismo de lujo: personalización, privacidad y experiencias memorables',
      subtitle:
        'Qué valoran hoy los viajeros de alta gama y cómo responder desde la agencia.',
      body: 'Más allá del alojamiento cinco estrellas, el viajero actual prioriza el acceso curado, el tiempo de calidad, la sostenibilidad auténtica y el acompañamiento experto antes, durante y después del viaje.',
    },
    // Página 17: Destino / Segmento — Grupos, MICE & Bodas
    {
      pageNumber: 17,
      pageType: 'destination',
      destinationLabel: 'Grupos, MICE & Bodas',
      title: 'Bodas de destino y viajes de incentivo: motores de crecimiento',
      subtitle:
        'Planificación coordinada y soporte directo con equipos especializados en destino.',
      body: 'Las celebraciones sociales y los programas corporativos representan una oportunidad estratégica para fidelizar clientes y proyectar volumen sostenido a lo largo del calendario anual.',
    },
    // Página 18: Publicidad #6
    {
      pageNumber: 18,
      pageType: 'ad',
      destinationLabel: 'Espacio Comercial · Cierre',
      title: 'Espacio Publicitario — Pre-Cierre de Edición',
      subtitle: 'Página reservable para campañas tácticas, lanzamientos o novedades del mes.',
      adBrand: 'Partner Cierre',
      adStatus: 'available',
      ctaLabel: 'Explorar campaña',
    },
    // Página 19: Editorial — Agenda Trade & Comunidad
    {
      pageNumber: 19,
      pageType: 'editorial',
      destinationLabel: 'Ecosistema Promovêre',
      title: 'Capacitaciones, herramientas y conexión permanente con el trade',
      subtitle:
        'Acompañamos a agencias y operadores de toda América Latina con información actualizada y soporte cercano.',
      body: 'Nuestro enfoque combina representación comercial, prensa especializada, eventos presenciales, webinars y recursos digitales pensados para simplificar el día a día de los profesionales del turismo.',
    },
    // Página 20: Contratapa Publicitaria
    {
      pageNumber: 20,
      pageType: 'ad',
      destinationLabel: 'Contratapa · Cierre',
      title: 'Contratapa — Espacio Partner Institucional',
      subtitle: 'Última hoja de la edición digital reservada para marca destacada de cierre.',
      adBrand: 'Partner Contratapa',
      adStatus: 'available',
      ctaLabel: 'Contactar partner',
    },
  ]

  return rawItems.map((item) => ({
    ...item,
    sourceType: 'editorial_blog' as const,
  }))
}
