import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

/**
 * Seed idempotente de las 6 landings reales replicadas desde promovere.com.ar
 * + 2 slots extensibles en borrador (Arajet y Coris) sin inventar datos ni precios.
 *
 * IMPORTANTE: Todas usan `isPublished: false` para NO alterar la grilla validada
 * de las 8 REPs oficiales en Home (/) ni en la portada abierta de Comunidad (/comunidad).
 * Se renderizan con toda su estructura editable en `/comunidad/dashboard/partners/[slug]`.
 */

const PARTNER_RECORDS: Array<Record<string, any>> = [
  // 1. Nueva York en Tu Idioma
  {
    slug: 'nueva-york-en-tu-idioma',
    title: 'Nueva York',
    brand: 'Nueva York en Tu Idioma',
    country: 'Estados Unidos',
    category: 'Receptivo & Circuitos',
    tag: '100% en español',
    serviceBadge: 'Operador Receptivo',
    locationSubtitle: 'Tours, traslados y experiencias en español',
    tagline: 'Los mejores tours y actividades en español en Nueva York',
    description:
      'Empresa líder en turismo hispanohablante en Nueva York con más de 20 años de experiencia y más de 150.000 viajeros atendidos.',
    introTitle: 'Nueva York en Tu Idioma',
    fullDescription:
      'Nueva York en Tu Idioma, empresa líder en turismo hispanohablante en Nueva York para viajeros de Latinoamérica, España y la comunidad que desean descubrir la ciudad con la tranquilidad de estar acompañados por expertos locales, con más de 20 años de experiencia y más de 150,000 viajeros atendidos. Conocé cada rincón de la ciudad: desde los lugares imprescindibles como Times Square, Central Park, el Puente de Brooklyn, la Estatua de la Libertad y el Empire State Building, hasta barrios emblemáticos como SoHo, Greenwich Village, Harlem, Chelsea, DUMBO y Williamsburg.',
    logo: 195,
    sourceUrl: 'https://www.promovere.com.ar/nueva-york-en-tu-idioma',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 101,
    keyStats: [
      { value: '+20', label: 'Años de experiencia', sublabel: 'Turismo hispanohablante' },
      { value: '+150.000', label: 'Viajeros atendidos', sublabel: 'LATAM y España' },
      { value: '100%', label: 'En español', sublabel: 'Guías expertos y concierge' },
    ],
    sections: [
      {
        blockType: 'differentialsGrid',
        badge: 'NUESTRA PROPUESTA DE VALOR',
        title: 'Por qué elegir Nueva York en Tu Idioma',
        items: [
          { title: 'Única empresa enfocada en turismo hispanohablante', description: 'Tours y experiencias 100% en español.' },
          { title: 'Traslados confortables desde el hotel', description: 'Logística puerta a puerta para mayor tranquilidad.' },
          { title: 'Entradas a los principales atractivos', description: 'Paradas fotográficas en puntos icónicos.' },
          { title: 'Guías expertos', description: 'Seguridad, confianza y acompañamiento durante toda la estancia.' },
          { title: 'Experiencias personalizadas', description: 'Opciones adaptadas para familias, parejas y grupos.' },
          { title: 'Servicio de concierge en español', description: 'Asistencia cercana antes y durante el viaje.' },
        ],
      },
      {
        blockType: 'propertiesCarousel',
        title: 'Los mejores tours y actividades',
        subtitle: 'Recorridos emblemáticos y excursiones operadas en español.',
        slides: [
          {
            name: 'Nueva York Esencial',
            locationTag: 'Manhattan',
            description:
              'Recorrido panorámico por Manhattan de norte a sur. Guía 100% en español, grupos pequeños, historias, contexto y recomendaciones durante todo el recorrido.',
          },
          {
            name: 'El otro Nueva York',
            locationTag: 'Contrastes',
            description:
              'Transporte desde y hasta tu hotel. Guía 100% en español. El Bronx, Estadio de los Yankees, Escaleras del "Joker", Fuerte Apache, Precinto 42, Queens, Brooklyn, Barrio Judío y caminata por el Puente de Brooklyn.',
          },
          {
            name: 'Nueva York Iluminado',
            locationTag: 'Nocturno',
            description:
              'Transporte desde y hasta tu hotel. Queens, Brooklyn, New Jersey, Times Square y Barrio de Dyker Heights.',
          },
          {
            name: 'Washington D.C.',
            locationTag: 'Excursión de día completo',
            description:
              'Cementerio de Arlington, Memorial de Iwo Jima, Lincoln Memorial, Memoriales de Guerra de Corea y Vietnam, Monumento 2da Guerra Mundial, Estanque Reflejante, Casa Blanca y Capitolio.',
          },
          {
            name: 'Boston + Cambridge',
            locationTag: 'Excursión de día completo',
            description:
              'Parada en Harvard y MIT, Beacon Hill, Copley Square, Fenway Park, Quincy Market y Faneuil Hall.',
          },
          {
            name: 'Traslados de Entrada y Salida',
            locationTag: 'Aeropuertos / Hotel',
            description:
              'Transporte hasta y desde tu hotel en cómodas minivans sin límite de equipaje, con televisor y aire acondicionado.',
          },
        ],
      },
    ],
    customCtas: [
      {
        label: 'Quiero trabajar con Nueva York en Tu Idioma',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/1g4IqwJ6g3u3Myxnr9XbYhiRKCz2ob7X0bAPI06Nk9X4/preview',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 2. Lomas Hospitality (Grupo LOMAS)
  {
    slug: 'lomas-hospitality',
    title: 'Riviera Maya',
    brand: 'Lomas Hospitality',
    country: 'México',
    category: 'Cadena Hotelera',
    tag: 'More Inclusive',
    serviceBadge: 'Hotelería & Resorts',
    locationSubtitle: 'Colección de hoteles y resorts en Riviera Maya',
    tagline: 'Diseñado para momentos inolvidables',
    description:
      'División hotelera de Grupo Lomas en la Riviera Maya con su exclusivo concepto More Inclusive.',
    introTitle: 'Lomas Hospitality',
    fullDescription:
      'Lomas Hospitality es la división hotelera de Grupo Lomas, operadora de una exclusiva colección de hoteles y resorts en la Riviera Maya. Desde refugios solo para adultos hasta experiencias familiares y los primeros bungalows sobre el agua en el Caribe Mexicano, cada propiedad refleja la auténtica hospitalidad mexicana a través de un servicio excepcional, una propuesta gastronómica de primer nivel y nuestro exclusivo concepto More Inclusive, que invita a descubrir el destino más allá del hotel.',
    logo: 191,
    coverImageUrl: '/assets/reps/rep-hero-caribe-mexicano.jpg',
    sourceUrl: 'https://www.promovere.com.ar/reps/lomas-hospitality',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 102,
    sections: [
      {
        blockType: 'propertiesCarousel',
        title: 'Nuestros Hoteles',
        subtitle: 'Propiedades frente al mar en la Riviera Maya.',
        slides: [
          {
            name: 'Hotel El Dorado Casitas Royale',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Un escape íntimo con 8 enclaves privados.',
          },
          {
            name: 'Hotel El Dorado Royale',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Solo para adultos con gastronomía de alto nivel.',
          },
          {
            name: 'Hotel Generations Riviera Maya',
            locationTag: 'Oceanfront · Familias',
            description: 'Diseñado para familias multigeneracionales.',
          },
          {
            name: 'Hotel El Dorado Seaside Suites',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Todas las suites son swim-up con canal de nado.',
          },
          {
            name: 'Hotel El Dorado Seaside Palms',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Un refugio entre palmeras.',
          },
          {
            name: 'Hotel Hidden Beach Au Naturel Resort',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Un escape íntimo au naturel.',
          },
          {
            name: 'Hotel El Dorado Maroma',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Un refugio íntimo y personalizado.',
          },
          {
            name: 'Hotel Palafitos Overwater Bungalows',
            locationTag: 'Oceanfront · Solo Adultos',
            description: 'Los únicos bungalows sobre el Caribe Mexicano.',
          },
        ],
      },
      {
        blockType: 'differentialsGrid',
        badge: 'EXPERIENCIA MORE INCLUSIVE',
        title: 'Lo que incluye el More Inclusive',
        subtitle:
          'More Inclusive redefine las vacaciones todo incluido combinando transportación redonda desde el Aeropuerto Internacional de Cancún, experiencias dentro del resort y aventuras más allá del resort.',
        items: [
          {
            title: 'Maroma Beach',
            description:
              'Reconocida entre las playas más hermosas del mundo por Travel Channel y Condé Nast Traveler. Club de playa, catamarán y snorkel, WaveRunner y brunch con más de 20 estaciones de comida.',
          },
          {
            title: 'Aqua Nick Rivera Maya',
            description:
              'El parque acuático temático más exclusivo del Caribe Mexicano, con alimentos y bebidas incluidos. Bronze Award en los Travvy Awards 2024.',
          },
          {
            title: 'Rancho Bonanza',
            description:
              'Conexión con la naturaleza, interacción con animales rescatados y nado en cenote, reconocido entre las 25 mejores actividades al aire libre del mundo por TripAdvisor.',
          },
          {
            title: 'Aktun Chen',
            description:
              'Cenote y cuevas ancestrales, reconocidos entre las 10 mejores caminatas subterráneas por National Geographic.',
          },
        ],
      },
    ],
    customCtas: [
      {
        label: 'Descargá el material',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1Phqd7bALxOmyy2PcMXqXDs6scPQtPbaf?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Solicitá tu conectividad (Omnibees)',
        ctaType: 'connectivity',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/1Zr45JllsscA4jGCXv-G7RlzJ26RxQqT8nLocVN8q4Vw/preview',
        requiresLogin: true,
        visibleFor: 'mayorista',
      },
      {
        label: 'Pedí tu capacitación / contratos',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/e/1FAIpQLSeCJQ_1ceoHb31ug5K3RHhzRuWtigmOVfY_bQSJXFQ2h5BWUw/viewform?usp=sharing&ouid=108571156328830602125',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Contacta a nuestro equipo comercial',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://wa.link/7lzdq8',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 3. Lifestyle Holidays
  {
    slug: 'lifestyle-holidays',
    title: 'Puerto Plata y Cabarete',
    brand: 'Lifestyle Holidays',
    country: 'República Dominicana',
    category: 'Cadena Hotelera',
    tag: 'Todo Incluido & Villas',
    serviceBadge: 'Hotelería & Resorts',
    locationSubtitle: 'Puerto Plata · 1.184 habitaciones',
    tagline: 'Lifestyle, la mejor escapada a República Dominicana',
    description:
      'Referente del turismo de alta gama en Puerto Plata y Cabarete desde 2002, con 1.184 habitaciones y villas privadas.',
    introTitle: 'Lifestyle Holidays Hotels & Resorts',
    fullDescription:
      'Desde su fundación en 2002, Lifestyle Holidays Hotels & Resorts se ha consolidado como el referente del turismo de alta gama en la República Dominicana. Con sede principal en Puerto Plata y una oferta de 1.184 habitaciones, integra villas de alta gama, playas privadas, múltiples piscinas, gastronomía internacional, Sport Center con canchas de tenis y pickleball, deportes acuáticos no motorizados y anfiteatro con espectáculos. Ubicado a 15 minutos del centro, a 35 minutos del Aeropuerto Internacional de Puerto Plata y a una hora del Aeropuerto Internacional de Santiago.',
    logo: 192,
    sourceUrl: 'https://www.promovere.com.ar/reps/lifestyle-holidays',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 103,
    keyStats: [
      { value: '2002', label: 'Fundación', sublabel: 'Puerto Plata, RD' },
      { value: '1.184', label: 'Habitaciones', sublabel: 'Hoteles y villas' },
      { value: '35 min', label: 'Aeropuerto Puerto Plata', sublabel: '15 min del centro' },
    ],
    sections: [
      {
        blockType: 'propertiesCarousel',
        title: 'Nuestros Hoteles',
        subtitle: 'A unos pasos del paraíso dominicano en Puerto Plata y Cabarete.',
        slides: [
          {
            name: 'Lifestyle Tropical',
            locationTag: 'Playa Cofresí · 282 hab.',
            description:
              'A lo largo de 1.5 millas de Playa Cofresí, arquitectura de inspiración mediterránea, cabañas de playa y cuatro piscinas incluyendo área para niños.',
          },
          {
            name: 'Cofresi Palm Beach',
            locationTag: 'Puerto Plata · 456 hab.',
            description:
              'Junior Suites y Superior con habitaciones conectadas para familias, siete piscinas y una piscina exclusiva para niños.',
          },
          {
            name: 'Presidential Suites',
            locationTag: 'Puerto Plata · 180 hab.',
            description:
              'Studio Livingroom con cocina completa, Suites King y Dobles, y habitaciones conectadas con capacidad de hasta ocho personas. Acceso completo a complejos hermanos.',
          },
          {
            name: 'Presidential Suites Cabarete',
            locationTag: 'Cabarete · 75 aptos · EP',
            description:
              'Modalidad EP (solo alojamiento) en el epicentro del windsurf, kitesurf y buceo. Apartamentos modernos de 1 dormitorio (hasta 4) y 2 dormitorios (hasta 6).',
          },
        ],
      },
      {
        blockType: 'closingHighlightBanner',
        title: 'Mapa Lifestyle 2026 — Puerto Plata',
        subtitle:
          'Experimentá lo mejor de Puerto Plata y Cabarete en Lifestyle Holidays Resorts, donde las playas vírgenes se combinan con el lujo.',
        ctaLabel: 'Ver mapa resort (PDF)',
        ctaUrl: 'https://www.lhvcresorts.com/cdn/files/LHVC-RESORT-MAP-2026-Puerto-Plata.pdf',
      },
    ],
    customCtas: [
      {
        label: 'Descargá el material de Lifestyle',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1F7AYWqSlnN4Xa95d5wibw3lmZnXb5qqF?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Ver mapa resort 2026 (PDF)',
        ctaType: 'documentation',
        actionSource: 'external_url',
        url: 'https://www.lhvcresorts.com/cdn/files/LHVC-RESORT-MAP-2026-Puerto-Plata.pdf',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Cofresi Palm Beach — Drive',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1_ub-4rZq7W2q4wJ53UZZbHi2wC34OwQm?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Presidential Suites — Drive',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1_aJ-iGx5pqh9p70IRjjh3ZVmGczuI3rk?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Presidential Cabarete — Drive',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1SAjhRbopGLP7ZHwJlaH8JyLhBuHbm88Y?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Solicitá tu conectividad (Omnibees)',
        ctaType: 'connectivity',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/1Zr45JllsscA4jGCXv-G7RlzJ26RxQqT8nLocVN8q4Vw/preview',
        requiresLogin: true,
        visibleFor: 'mayorista',
      },
      {
        label: 'Pedí tu capacitación / contratos',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/e/1FAIpQLSeCJQ_1ceoHb31ug5K3RHhzRuWtigmOVfY_bQSJXFQ2h5BWUw/viewform?usp=sharing&ouid=108571156328830602125',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Contacta a nuestro equipo comercial',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://wa.link/7lzdq8',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 4. Vila Galé
  {
    slug: 'vila-gale',
    title: 'Portugal, Brasil, España y Cuba',
    brand: 'Vila Galé',
    country: 'Portugal · Brasil · España · Cuba',
    category: 'Cadena Hotelera',
    tag: '54 propiedades',
    serviceBadge: 'Cadena Hotelera',
    locationSubtitle: '+40 años · Más de 25.000 plazas',
    tagline: 'Hoteles y resorts en Portugal, Brasil, España y Cuba',
    description:
      'Segundo grupo hotelero más importante de Portugal, con 54 propiedades en Portugal, España, Brasil y Cuba.',
    introTitle: 'Hoteles Vila Galé',
    fullDescription:
      'Con más de 40 años de trayectoria, Vila Galé es el segundo grupo hotelero más importante de Portugal. Opera 54 propiedades en Portugal, España, Brasil y Cuba, ofreciendo más de 25.000 plazas en destinos de ciudad, playa y montaña. En Brasil cuenta con 15 hoteles distribuidos en 9 estados y en Cuba opera 4 hoteles en La Habana, Varadero, Cayo Santa María y Cayo Paredón Grande.',
    logo: 194,
    sourceUrl: 'https://www.promovere.com.ar/reps/vila-gale',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 104,
    keyStats: [
      { value: '+40', label: 'Años de trayectoria', sublabel: 'Origen Portugal' },
      { value: '54', label: 'Propiedades', sublabel: 'Portugal, Brasil, España y Cuba' },
      { value: '+25.000', label: 'Plazas', sublabel: 'Ciudad, playa y montaña' },
    ],
    sections: [
      {
        blockType: 'propertiesCarousel',
        title: 'Nuestros Destinos',
        subtitle: 'Presencia estratégica en cuatro países.',
        slides: [
          {
            name: 'Portugal',
            locationTag: '+30 hoteles',
            description:
              'Lisboa, Oporto, Algarve y Madeira. Collection Palácio dos Arcos, Collection Braga, Collection Tomar y Vila Galé Tavira.',
          },
          {
            name: 'Brasil',
            locationTag: '15 hoteles · 9 estados',
            description:
              'Resorts all-inclusive y hoteles urbanos. Destacados: Vila Galé Marés, Vila Galé Alagoas, Vila Galé Angra y Vila Galé Lagos.',
          },
          {
            name: 'España',
            locationTag: 'Costa de la Luz',
            description:
              'All-inclusive frente al mar en Isla Canela, ideal para descanso en familia o pareja.',
          },
          {
            name: 'Cuba',
            locationTag: '4 hoteles',
            description:
              'Vila Galé Cayo Santa María, Vila Galé Tropical Varadero, Vila Galé Cayo Paredón y Vila Galé Express Park View (La Habana).',
          },
        ],
      },
      {
        blockType: 'visualHighlights',
        title: 'Nuestras Marcas',
        items: [
          {
            title: 'Vila Galé Collection',
            description:
              'Hoteles boutique en edificios históricos o ubicaciones emblemáticas con servicio premium y atención personalizada.',
          },
          {
            title: 'Vila Galé Resorts',
            description:
              'Grandes complejos frente al mar en Brasil y Cuba con todo incluido para familias y parejas.',
          },
          {
            title: 'Vila Galé Hoteles',
            description:
              'Hoteles 4 estrellas con ubicaciones estratégicas para descanso familiar y viajes corporativos.',
          },
        ],
      },
      {
        blockType: 'differentialsGrid',
        badge: 'MICE Y DIFERENCIALES',
        title: 'Excelencia en grupos, eventos y experiencias',
        subtitle:
          'Centros de convenciones, salones modulares y conceptos exclusivos que distinguen a la cadena.',
        items: [
          {
            title: 'Especialistas en Familias — Nep Kids',
            description:
              'Áreas diseñadas para niños donde los adultos solo ingresan acompañados de un menor.',
          },
          {
            title: 'Cultura del Vino — Val Moreira',
            description:
              'Marca propia de vinos presente en buffets y restaurantes Inevitável con experiencias enoturísticas.',
          },
          {
            title: 'Bienestar — Satsanga SPA & Wellness',
            description:
              'Piscinas climatizadas, saunas, baños turcos y masajes con ingredientes locales como uva y aceite de oliva.',
          },
          {
            title: 'Convenciones, congresos y workshops',
            description:
              'Infraestructura modular y equipos dedicados para reuniones ejecutivas y grandes encuentros.',
          },
          {
            title: 'Viajes de incentivo y lanzamientos',
            description:
              'Programas de reconocimiento, dinámicas de integración y alimentos y bebidas a medida.',
          },
          {
            title: 'Eventos sociales, bodas y deportes',
            description:
              'Celebraciones especiales, aniversarios y grupos temáticos con soporte operativo continuo.',
          },
        ],
      },
    ],
    customCtas: [
      {
        label: 'Descargá el material',
        ctaType: 'multimedia_drive',
        actionSource: 'external_url',
        url: 'https://drive.google.com/drive/folders/1SJuaIcs9kBJN_JcAcf-8iRk4Nwp-HFhJ?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Hoteles de Portugal',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://www.vilagale.com/es/hoteles-portugal/',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Hoteles de Brasil',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://www.vilagale.com/es/hoteles-brasil/',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Hotel de España',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://www.vilagale.com/es/hoteles-espana/',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Hoteles de Cuba',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://www.vilagale.com/es/hoteles-cuba/',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Solicitá tu conectividad (Omnibees)',
        ctaType: 'connectivity',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/1Zr45JllsscA4jGCXv-G7RlzJ26RxQqT8nLocVN8q4Vw/preview',
        requiresLogin: true,
        visibleFor: 'mayorista',
      },
      {
        label: 'Pedí tu capacitación / contratos',
        ctaType: 'training',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/e/1FAIpQLSeCJQ_1ceoHb31ug5K3RHhzRuWtigmOVfY_bQSJXFQ2h5BWUw/viewform?usp=sharing&ouid=108571156328830602125',
        requiresLogin: true,
        visibleFor: 'all',
      },
      {
        label: 'Contacta a nuestro equipo comercial',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://wa.link/7lzdq8',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 5. SunVista (Islas Caimán)
  {
    slug: 'sunvista',
    title: 'Islas Caimán',
    brand: 'SunVista',
    country: 'Islas Caimán',
    category: 'DMC & Circuitos',
    tag: 'DMC Receptivo',
    serviceBadge: 'DMC · Islas Caimán',
    locationSubtitle: 'Experiencias privadas, traslados VIP y eventos',
    tagline: 'Gestión de destinos y experiencias privadas en Islas Caimán',
    description:
      'DMC local en Islas Caimán especializada en recorridos privados, traslados VIP, experiencias náuticas y eventos.',
    introTitle: 'SunVista',
    fullDescription:
      'SunVista es una empresa local de gestión de destinos que opera en las Islas Caimán. Ofrece una variedad de recorridos y experiencias privadas, que incluyen desde la selección de una villa privada y reservas en restaurantes reconocidos con estrellas Michelin, hasta traslados privados de ida y vuelta al aeropuerto y servicios de conductor VIP.',
    logo: 199,
    coverImageUrl: '/assets/reps/rep-hero-islas-caiman.jpg',
    sourceUrl: 'https://www.promovere.com.ar/reps/islas-caim%C3%A1n/sunvista',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 105,
    sections: [
      {
        blockType: 'differentialsGrid',
        badge: 'TRASLADOS Y SERVICIOS',
        title: 'Traslados y servicios VIP',
        items: [
          { title: 'Meet & Greet', description: 'Recepción en el puerto de entrada o aeropuerto.' },
          { title: 'Refrigerio ligero a bordo', description: 'Confort desde el primer momento.' },
          { title: 'WiFi gratuito en el vehículo', description: 'Conectividad durante todo el traslado.' },
          { title: 'Transporte y manipulación de equipaje', description: 'Asistencia integral al arribo y partida.' },
          { title: 'Seguimiento de vuelos', description: 'Monitoreo de llegadas para optimizar cualquier eventualidad.' },
        ],
      },
      {
        blockType: 'visualHighlights',
        title: 'Experiencias en Islas Caimán',
        items: [
          {
            title: 'Tours y Excursiones Acuáticas',
            description:
              'Stingray City, snorkeling, Starfish Point, moto de agua, kayak bioluminiscente, barco con fondo de cristal, Kittiwake, Jardines de Coral/Buceo, experiencia con delfines y pesca en alta mar.',
          },
          {
            title: 'Tours y Excursiones Aventura',
            description:
              'Safari en cuatriciclo, Cuevas de Cristal, tour por la isla, helicóptero, kayak por los manglares, paseo a caballo nocturno, Museo Nacional de Cayman, Castillo de Pedro Santiago y Centro de Tortugas.',
          },
          {
            title: 'Private Luxury Life',
            description:
              'Catamarán privado, navegación en yate con almuerzo o cena, crucero al atardecer, tour en helicóptero entre islas con almuerzo, villa privada con chef personal y cabalgatas.',
          },
        ],
      },
      {
        blockType: 'closingHighlightBanner',
        title: 'Si necesitás generar tu evento, con SunVista es posible.',
        subtitle:
          'Corporativo • Premios • Congresos • Privado • Bodas • Incentivo • Renovación de votos.',
      },
    ],
    customCtas: [
      {
        label: 'Ver brochure / presentación SunVista',
        ctaType: 'documentation',
        actionSource: 'external_url',
        url: 'https://drive.google.com/file/d/10YUjS0lpzaNFATCCthmksfzId06HzqAm/view?usp=drive_link',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 6. Las Vegas en Tu Idioma
  {
    slug: 'las-vegas-en-tu-idioma',
    title: 'Las Vegas',
    brand: 'Las Vegas en Tu Idioma',
    country: 'Estados Unidos',
    category: 'Receptivo & Circuitos',
    tag: '100% en español',
    serviceBadge: 'Operador Receptivo',
    locationSubtitle: 'Tours, shows, bodas y experiencias en español',
    tagline: 'Experiencias en español sin barreras de idioma en Las Vegas',
    description:
      'Empresa líder en turismo hispanohablante en Las Vegas con más de 20 años de experiencia y 150.000 pasajeros asistidos.',
    introTitle: 'Las Vegas en Tu Idioma',
    fullDescription:
      'Las Vegas en Tu Idioma es la empresa líder en turismo hispanohablante en Las Vegas, con más de 20 años de experiencia y un enfoque exclusivo en servicios 100% en español. Ha asistido a 150 mil pasajeros ofreciendo tours clásicos y exclusivos, shows, eventos y actividades temáticas junto a agencias y operadores de Latinoamérica.',
    logo: 196,
    sourceUrl: 'https://www.promovere.com.ar/las-vegas-en-tu-idioma',
    status: 'active',
    isPublished: false,
    featured: false,
    order: 106,
    keyStats: [
      { value: '+20', label: 'Años de experiencia', sublabel: 'Operación en Las Vegas' },
      { value: '150.000', label: 'Pasajeros asistidos', sublabel: 'Canal trade LATAM' },
      { value: '14', label: 'Personas máx.', sublabel: 'Grupos reducidos' },
    ],
    sections: [
      {
        blockType: 'differentialsGrid',
        badge: 'NUESTRA PROPUESTA DE VALOR',
        title: 'Por qué elegir Las Vegas en Tu Idioma',
        items: [
          { title: 'Única empresa enfocada en turismo hispanohablante', description: 'Tours y experiencias 100% en español.' },
          { title: 'Traslados confortables desde el hotel', description: 'Entradas a principales atractivos y paradas fotográficas.' },
          { title: 'Grupos reducidos', description: 'Hasta 14 personas por salida para atención cercana.' },
          { title: 'Guías expertos', description: 'Seguridad, confianza y acompañamiento durante toda la estancia.' },
          { title: 'Experiencias a medida', description: 'Propuestas personalizadas para familias, parejas y grupos.' },
          { title: 'Servicio de concierge en español', description: 'Soporte directo al pasajero.' },
        ],
      },
      {
        blockType: 'propertiesCarousel',
        title: 'Los mejores tours y actividades',
        subtitle: 'Excursiones clásicas, privadas y celebraciones en español.',
        slides: [
          {
            name: 'Tour al Gran Cañón',
            locationTag: 'Con Skywalk',
            description:
              'Transfer in/out desde el hotel en minivan, guía 100% en español, Presa Hoover, Dolan Springs, Parque Nacional del Gran Cañón (Eagle Point, Guano Point, Hualapai Point y Joshua Tree), almuerzo y acceso al Skywalk.',
          },
          {
            name: 'Gran Cañón con Skywalk, Helicóptero y Bote',
            locationTag: 'Aéreo + Náutico',
            description:
              'Transporte ida y vuelta desde el hotel, agua a bordo, almuerzo, Presa Hoover, Dolan Springs, Eagle Point, Guano Point, sobrevuelo y descenso en helicóptero al fondo del cañón + paseo en bote por el Río Colorado.',
          },
          {
            name: 'Tour por las 7 Maravillas de Las Vegas',
            locationTag: 'City Tour',
            description:
              'Señal de Bienvenidos a Las Vegas, Esfinge del Luxor, Fuentes Danzantes del Bellagio, The Sphere, Lago de los Sueños del Wynn, Arco Gigante y pantalla gigante en Las Vegas Viejas.',
          },
          {
            name: 'Tours Privados',
            locationTag: 'A medida',
            description:
              'Las Vegas Viejas, El Precio de la Historia y Locos por los Autos, Montañas Mágicas, Área 51, Presa Hoover, Valle del Fuego, Antelope Canyon y Curva de la Herradura.',
          },
          {
            name: 'Bodas en Las Vegas',
            locationTag: 'Celebraciones',
            description:
              'Ramo para la novia, entrada a la Torre Eiffel, fotografías, ministro y coordinadora 100% en español, transporte en limusina ida y vuelta y opción de hasta 10 invitados.',
          },
          {
            name: 'Despedida de Solteras',
            locationTag: 'VIP Nightlife',
            description:
              'Limusina de lujo con champagne por la Strip, sección VIP para show seleccionado (Excalibur o Sahara), cena en Hard Rock y acceso VIP a centro nocturno o pool party.',
          },
        ],
      },
    ],
    customCtas: [
      {
        label: 'Quiero trabajar con Las Vegas en Tu Idioma',
        ctaType: 'custom',
        actionSource: 'external_url',
        url: 'https://docs.google.com/forms/d/1g4IqwJ6g3u3Myxnr9XbYhiRKCz2ob7X0bAPI06Nk9X4/preview',
        requiresLogin: true,
        visibleFor: 'all',
      },
    ],
  },

  // 7. Slot extensible pendiente — Arajet (NO publicado, sin copy inventado)
  {
    slug: 'arajet',
    title: 'República Dominicana y Cono Sur',
    brand: 'Arajet',
    country: 'República Dominicana',
    category: 'Otro',
    serviceBadge: 'Aerolínea Regional',
    locationSubtitle: 'Pendiente de carga editorial',
    description: 'La aerolínea líder de República Dominicana con Cono Sur.',
    logo: 209,
    status: 'draft',
    isPublished: false,
    featured: false,
    order: 201,
    sections: [],
    customCtas: [],
  },

  // 8. Slot extensible pendiente — Coris (NO publicado, sin copy inventado)
  {
    slug: 'coris',
    title: 'Asistencia al Viajero',
    brand: 'Coris',
    country: 'Latinoamérica',
    category: 'Otro',
    serviceBadge: 'Asistencia al Viajero',
    locationSubtitle: 'Pendiente de carga editorial',
    description: 'Compañía internacional líder en asistencia integral en viaje.',
    logo: 197,
    status: 'draft',
    isPublished: false,
    featured: false,
    order: 202,
    sections: [],
    customCtas: [],
  },
]

async function run() {
  const payload = await getPayload({ config })

  for (const record of PARTNER_RECORDS) {
    const existingRes = await payload.find({
      collection: 'representations',
      where: { slug: { equals: record.slug } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })

    if (existingRes.docs && existingRes.docs.length > 0) {
      const existing = existingRes.docs[0]
      await payload.update({
        collection: 'representations',
        id: existing.id,
        data: record as any,
        overrideAccess: true,
      })
      console.log(`🔄 Actualizado slot partner: ${record.slug} (status=${record.status}, isPublished=${record.isPublished})`)
    } else {
      await payload.create({
        collection: 'representations',
        data: record as any,
        overrideAccess: true,
      })
      console.log(`✅ Creado slot partner: ${record.slug} (status=${record.status}, isPublished=${record.isPublished})`)
    }
  }

  console.log('✅ Seed de 6 landings de partners + 2 slots pendientes (Arajet / Coris) completado.')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en seed-partner-landings:', err)
  process.exit(1)
})
