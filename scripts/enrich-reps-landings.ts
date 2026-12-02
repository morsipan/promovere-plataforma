import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

async function migrateDb() {
  const connectionString = process.env.DATABASE_URI || ''
  if (!connectionString) {
    throw new Error('Falta DATABASE_URI para migrar los campos de Landing Completa de Reps.')
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  console.log('🔄 Migrando PostgreSQL para Landing Completa de Marca en representations...')
  await client.query(`
    ALTER TABLE IF EXISTS representations
      ADD COLUMN IF NOT EXISTS tagline VARCHAR,
      ADD COLUMN IF NOT EXISTS full_description VARCHAR,
      ADD COLUMN IF NOT EXISTS official_website_url VARCHAR,
      ADD COLUMN IF NOT EXISTS brochure_or_kit_id INTEGER REFERENCES media(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS representations_brochure_idx ON representations (brochure_or_kit_id);

    CREATE TABLE IF NOT EXISTS representations_key_stats (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      value VARCHAR NOT NULL,
      label VARCHAR NOT NULL
    );
    CREATE INDEX IF NOT EXISTS representations_key_stats_order_idx ON representations_key_stats (_order);
    CREATE INDEX IF NOT EXISTS representations_key_stats_parent_idx ON representations_key_stats (_parent_id);

    CREATE TABLE IF NOT EXISTS representations_highlights (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      title VARCHAR NOT NULL,
      description VARCHAR NOT NULL
    );
    CREATE INDEX IF NOT EXISTS representations_highlights_order_idx ON representations_highlights (_order);
    CREATE INDEX IF NOT EXISTS representations_highlights_parent_idx ON representations_highlights (_parent_id);

    CREATE TABLE IF NOT EXISTS representations_target_segments (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      segment VARCHAR NOT NULL
    );
    CREATE INDEX IF NOT EXISTS representations_target_segments_order_idx ON representations_target_segments (_order);
    CREATE INDEX IF NOT EXISTS representations_target_segments_parent_idx ON representations_target_segments (_parent_id);

    CREATE TABLE IF NOT EXISTS representations_gallery (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES representations(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      caption VARCHAR
    );
    CREATE INDEX IF NOT EXISTS representations_gallery_order_idx ON representations_gallery (_order);
    CREATE INDEX IF NOT EXISTS representations_gallery_parent_idx ON representations_gallery (_parent_id);
    CREATE INDEX IF NOT EXISTS representations_gallery_image_idx ON representations_gallery (image_id);
  `)
  await client.end()
  console.log('✅ Migración de representations completada.')
}

interface RepEnrichment {
  matchSlugs: string[]
  matchKeyword: string
  tagline: string
  fullDescription: string
  officialWebsiteUrl?: string
  keyStats: Array<{ value: string; label: string }>
  highlights: Array<{ title: string; description: string }>
  targetSegments: Array<{ segment: string }>
}

const REPS_ENRICHMENT: RepEnrichment[] = [
  {
    matchSlugs: ['caribe-mexicano'],
    matchKeyword: 'caribe mexicano',
    tagline: '12 destinos únicos que combinan playas turquesas, cultura maya, gastronomía y conectividad líder en América Latina.',
    fullDescription:
      'El Caribe Mexicano (Quintana Roo) reúne 12 destinos icónicos: Cancún, Riviera Maya, Playa del Carmen, Tulum, Costa Mujeres, Isla Mujeres, Cozumel, Puerto Morelos, Holbox, Bacalar, Mahahual y Chetumal. Su infraestructura hotelera de clase mundial, parques temáticos, cenotes, zonas arqueológicas frente al mar y liderazgo en conectividad aérea desde toda Latinoamérica lo convierten en un pilar indispensable en el portafolio comercial de cualquier agencia de viajes.',
    officialWebsiteUrl: 'https://www.caribemexicano.travel',
    keyStats: [
      { value: '12', label: 'Destinos turísticos en Quintana Roo' },
      { value: '+130.000', label: 'Habitaciones de hotelería internacional' },
      { value: '4', label: 'Aeropuertos internacionales (CUN, TQO, CZM, CTM)' },
      { value: '365', label: 'Días de experiencias de sol, cultura y naturaleza' },
    ],
    highlights: [
      {
        title: 'Diversidad de 12 Destinos Complementarios',
        description:
          'Permite diseñar desde escapadas all inclusive en Cancún y Costa Mujeres hasta viajes de autor en Holbox, Bacalar y Tulum.',
      },
      {
        title: 'Conectividad Aérea Líder en LATAM',
        description:
          'Vuelos directos y conexiones ágiles desde Argentina, Chile, Uruguay, Paraguay, Colombia, Perú y Brasil.',
      },
      {
        title: 'Cultura Maya, Cenotes y Gastronomía',
        description:
          'Valor agregado único combinando playas del Caribe con sitios arqueológicos, gastronomía con estrellas Michelin y ecoturismo.',
      },
      {
        title: 'Líder en Bodas Destino y Grupos MICE',
        description:
          'Centros de convenciones, resorts especializados en bodas y proveedores certificados para viajes de incentivo.',
      },
    ],
    targetSegments: [
      { segment: 'Parejas y Lunas de Miel' },
      { segment: 'Familias Multigeneracionales' },
      { segment: 'Solo Adultos y Bienestar' },
      { segment: 'Grupos, Bodas e Incentivos MICE' },
      { segment: 'Viajeros de Lujo y Experiencias' },
    ],
  },
  {
    matchSlugs: ['atelier-de-hoteles'],
    matchKeyword: 'atelier',
    tagline: 'Hospitalidad Hecha a Mano®: lujo contemporáneo mexicano, arte y gastronomía de autor en Playa Mujeres.',
    fullDescription:
      'ATELIER de Hoteles es una operadora hotelera mexicana reconocida por su concepto innovador de Hospitalidad Hecha a Mano®, servicio adictivo® y diseño contemporáneo inspirado en el arte y la cultura de México. Su propiedad insignia, ATELIER Playa Mujeres (All-Inclusive Solo Adultos +16), se destaca por su altísimo estándar gastronómico —incluyendo María Dolores by Edgar Núñez—, suites amplias con vistas al mar o campo de golf diseñado por Greg Norman y experiencias personalizadas de nivel superior.',
    officialWebsiteUrl: 'https://www.atelierdehoteles.com',
    keyStats: [
      { value: '+25', label: 'Centros de consumo y bares de autor' },
      { value: '+16', label: 'Concepto Solo Adultos de lujo contemporáneo' },
      { value: '18', label: 'Hoyos de campo de golf diseñado por Greg Norman' },
      { value: '5★', label: 'Estándar AAA Four Diamond y servicio personalizado' },
    ],
    highlights: [
      {
        title: 'Hospitalidad Hecha a Mano®',
        description:
          'Atención personalizada en cada detalle, mayordomía en categorías INSPIRA y enfoque genuino en la experiencia del huésped.',
      },
      {
        title: 'Gastronomía de Autor y Coctelería Premium',
        description:
          'Más de 25 restaurantes y bares con propuestas culinarias de altísimo nivel y mixología artesanal incluida.',
      },
      {
        title: 'Suites Amplias con Diseño Mexicano Contemporáneo',
        description:
          'Habitaciones de gran metraje, categorías Swim Out, Rooftop y beneficios exclusivos en el club INSPIRA.',
      },
      {
        title: 'Bodas de Lujo, Golf y Grupos Corporativos',
        description:
          'Salones equipados, locaciones frente al mar en Playa Mujeres y equipo dedicado de especialistas en eventos.',
      },
    ],
    targetSegments: [
      { segment: 'Solo Adultos (+16) de Alto Nivel' },
      { segment: 'Parejas y Lunas de Miel Premium' },
      { segment: 'Amantes de la Gastronomía y el Golf' },
      { segment: 'Grupos de Incentivos y Bodas de Lujo' },
    ],
  },
  {
    matchSlugs: ['hoteles-solaris'],
    matchKeyword: 'solaris',
    tagline: 'Tradición all inclusive en Cancún y Los Cabos con hospitalidad cálida, entretenimiento familiar y ubicación privilegiada.',
    fullDescription:
      'Hoteles Solaris ofrece una propuesta all inclusive consolidada y altamente confiable para el mercado latinoamericano, con propiedades estratégicamente ubicadas en Cancún (Royal Solaris Cancún, GR Solaris Cancún, GR Caribe Deluxe y GR Solaris Lighthouse) y Los Cabos (Royal Solaris Los Cabos). Combina habitaciones renovadas, parque acuático familiar, espectáculos nocturnos, gastronomía variada y una relación valor-experiencia muy valorada por agencias y operadores.',
    officialWebsiteUrl: 'https://www.clubsolaris.com',
    keyStats: [
      { value: '5', label: 'Propiedades All Inclusive en México' },
      { value: '2', label: 'Destinos icónicos: Cancún y Los Cabos' },
      { value: '+30', label: 'Años de trayectoria en hospitalidad mexicana' },
      { value: '100%', label: 'Enfoque en familias, parejas y grupos' },
    ],
    highlights: [
      {
        title: 'Ubicación Estratégica Frente al Mar',
        description:
          'Propiedades en Zona Hotelera de Cancún y San José del Cabo con acceso directo a playas y cercanía a los aeropuertos.',
      },
      {
        title: 'Ideal para Familias y Mini Club',
        description:
          'Parques acuáticos infantiles, clubes de niños supervisados y actividades recreativas para todas las edades.',
      },
      {
        title: 'Entretenimiento y Gastronomía Todo Incluido',
        description:
          'Restaurantes de especialidades, buffets temáticos y shows nocturnos en vivo incluidos durante toda la estadía.',
      },
      {
        title: 'Opciones Boutique y Relax (GR Caribe)',
        description:
          'Alternativas de ambiente más tranquilo con acceso a instalaciones hermanas para pasajeros que buscan calma.',
      },
    ],
    targetSegments: [
      { segment: 'Familias con Niños y Adolescentes' },
      { segment: 'Parejas Buscando Todo Incluido Confiable' },
      { segment: 'Grupos de Amigos y Salidas Grupales' },
      { segment: 'Bodas Frente al Mar' },
    ],
  },
  {
    matchSlugs: ['enjoy-travel-group'],
    matchKeyword: 'enjoy',
    tagline: 'Operador mayorista y DMC receptivo internacional con operación propia en más de 10 países y producto multidestino.',
    fullDescription:
      'Enjoy Travel Group es un operador turístico verticalmente integrado con más de dos décadas de trayectoria y oficinas propias en mercados clave de América Latina, Caribe y Europa. Especializado en producto receptivo y circuitos multidestino en Cuba, México, República Dominicana, Colombia, Europa y más, brinda a operadores mayoristas y agencias de viajes soporte operativo 24/7, cupos aéreos estratégicos y experiencias curadas a medida.',
    officialWebsiteUrl: 'https://www.enjoytravelgroup.com',
    keyStats: [
      { value: '+10', label: 'Países con operación y oficinas propias' },
      { value: '+20', label: 'Años de experiencia internacional en el trade' },
      { value: '24/7', label: 'Asistencia operativa en destino para pasajeros' },
      { value: '100%', label: 'Vocación B2B para operadores y agencias' },
    ],
    highlights: [
      {
        title: 'Operación Receptiva Propia Multidestino',
        description:
          'Equipos locales propios garantizando control de calidad en traslados, excursiones y hotelería seleccionada.',
      },
      {
        title: 'Especialistas en Caribe, Cuba y Combinados',
        description:
          'Amplio conocimiento técnico en destinos del Caribe, circuitos culturales y programas combinados de sol y ciudad.',
      },
      {
        title: 'Soluciones para Grupos, MICE y Eventos',
        description:
          'Diseño integral de congresos, convenciones, viajes de incentivo y grupos temáticos de gran escala.',
      },
      {
        title: 'Accesibilidad y Turismo Inclusivo',
        description:
          'Programas pioneros en turismo accesible y experiencias culturales responsables en destino.',
      },
    ],
    targetSegments: [
      { segment: 'Operadores Mayoristas y Consolidadores' },
      { segment: 'Agencias de Viajes Multidestino' },
      { segment: 'Grupos Culturales, Corporativos y MICE' },
      { segment: 'Viajeros de Circuitos y Combinados' },
    ],
  },
  {
    matchSlugs: ['islas-caiman'],
    matchKeyword: 'caim',
    tagline: 'Capital culinaria del Caribe: aguas cristalinas, Seven Mile Beach y +365 sitios de buceo en un entorno seguro y exclusivo.',
    fullDescription:
      'Islas Caimán —integrado por Gran Caimán, Caimán Brac y Pequeño Caimán— representa la faceta más sofisticada, segura y auténtica del Caribe. Reconocido mundialmente por Seven Mile Beach, Stingray City y una escena gastronómica sin igual con más de 200 restaurantes, ofrece una propuesta ideal para viajeros que buscan playas vírgenes, buceo y snorkel de clase mundial, hotelería boutique de lujo y tranquilidad absoluta.',
    officialWebsiteUrl: 'https://www.visitcaymanislands.com',
    keyStats: [
      { value: '+365', label: 'Sitios de buceo y snorkel certificados' },
      { value: '3', label: 'Islas únicas: Gran Caimán, Caimán Brac y Pequeño Caimán' },
      { value: '+200', label: 'Restaurantes en la Capital Culinaria del Caribe' },
      { value: '11 km', label: 'De arena blanca en la icónica Seven Mile Beach' },
    ],
    highlights: [
      {
        title: 'Capital Culinaria del Caribe',
        description:
          'Desde alta gastronomía de chefs internacionales hasta experiencias locales frente al mar y festivales culinarios.',
      },
      {
        title: 'Naturaleza Marina y Stingray City',
        description:
          'Arrecifes preservados, paredes submarinas, encuentro con mantarrayas y aguas con visibilidad excepcional.',
      },
      {
        title: 'Seguridad, Privacidad y Hotelería de Lujo',
        description:
          'Uno de los destinos más seguros del Caribe, con resorts cinco estrellas, villas privadas y propiedades boutique.',
      },
      {
        title: 'Fácil Combinación vía Miami o Panamá',
        description:
          'Excelente conectividad regional para combinar con Estados Unidos o estadías exclusivas de descanso.',
      },
    ],
    targetSegments: [
      { segment: 'Viajeros de Lujo y Experiencias Exclusivas' },
      { segment: 'Parejas, Lunas de Miel y Aniversarios' },
      { segment: 'Amantes del Buceo, Snorkel y Naturaleza' },
      { segment: 'Familias Buscando Seguridad y Confort' },
    ],
  },
  {
    matchSlugs: ['xplorer-dmc', 'xplorer-usa'],
    matchKeyword: 'xplorer',
    tagline: 'DMC experto en Estados Unidos a medida: +500 experiencias curadas, traslados privados y servicio VIP en cada ciudad.',
    fullDescription:
      'Xplorer USA (Xplorer DMC) es un operador receptivo especializado en diseñar viajes a medida por todo Estados Unidos para el público latinoamericano. Desde Nueva York, Miami y Orlando hasta la Costa Oeste, Parques Nacionales, Hawái y grandes eventos deportivos o musicales, combina acceso a experiencias VIP, hotelería seleccionada, guías en español y logística privada puerta a puerta para que cada itinerario supere las expectativas del pasajero.',
    officialWebsiteUrl: 'https://www.xplorerdmc.com',
    keyStats: [
      { value: '+500', label: 'Experiencias y excursiones curadas en EE. UU.' },
      { value: '+30', label: 'Ciudades y parques nacionales operados' },
      { value: '100%', label: 'Itinerarios a medida y atención en español' },
      { value: 'VIP', label: 'Traslados privados, entradas y accesos preferenciales' },
    ],
    highlights: [
      {
        title: 'Viajes Tailor-Made por Todo Estados Unidos',
        description:
          'Diseño flexible de rutas urbanas, fly & drive, Costa Oeste, Nueva Inglaterra, Parques Nacionales y Hawái.',
      },
      {
        title: 'Experiencias VIP y Eventos Especiales',
        description:
          'Accesos exclusivos a espectáculos, eventos deportivos, gastronomía, helicópteros y tours privados en español.',
      },
      {
        title: 'Soporte Especializado para Parques y Familias',
        description:
          'Planificación inteligente para Orlando, California y combinados familiares con traslados privados confiables.',
      },
      {
        title: 'Atención B2B Ágil y Cercana',
        description:
          'Equipo bilingüe enfocado en resolver requerimientos complejos de agencias minoristas y mayoristas de LATAM.',
      },
    ],
    targetSegments: [
      { segment: 'Familias y Viajes a Parques Temáticos' },
      { segment: 'Viajeros de Lujo y Experiencias VIP' },
      { segment: 'Parejas, Shopping y Escapadas Urbanas' },
      { segment: 'Grupos de Amigos, Deportes y Eventos' },
    ],
  },
  {
    matchSlugs: ['mais-brasil'],
    matchKeyword: 'mais brasil',
    tagline: 'DMC especialista en Brasil con más de 7.000 hoteles y servicios para leisure, lujo, grupos, eventos e incentivos.',
    fullDescription:
      'Mais Brasil es un DMC líder especializado en todo el territorio brasileño, conectando a operadores y agencias de América Latina con más de 7.000 hoteles y servicios en destinos emblemáticos como Río de Janeiro, Búzios, Nordeste (Bahía, Maceió, Porto de Galinhas, Natal, Fortaleza), Iguazú, San Pablo, Pantanal y Amazonas. Su solidez operativa abarca desde vacaciones familiares y resorts all inclusive hasta hotelería boutique de autor, bodas, grupos MICE y grandes eventos.',
    officialWebsiteUrl: 'https://www.maisbrasilturismo.com.br',
    keyStats: [
      { value: '+7.000', label: 'Hoteles y servicios contratados en Brasil' },
      { value: '26', label: 'Estados y destinos icónicos cubiertos' },
      { value: '24/7', label: 'Soporte receptivo en español y portugués' },
      { value: 'MICE', label: 'División especializada en grupos, bodas y eventos' },
    ],
    highlights: [
      {
        title: 'Cobertura Nacional Integral en Brasil',
        description:
          'Desde playas del Nordeste y resorts all inclusive hasta Río, Búzios, Cataratas, Amazonas y ecoturismo.',
      },
      {
        title: 'Curaduría de Hotelería Boutique y Lujo',
        description:
          'Selección de pousadas con encanto y hoteles de autor en Trancoso, Pipa, Paraty, Fernando de Noronha y Gramado.',
      },
      {
        title: 'Especialistas en Grupos, Incentivos y Eventos',
        description:
          'Operación llave en mano para convenciones, congresos, Carnaval de Río, recitales y viajes corporativos.',
      },
      {
        title: 'Equipo Dedicado al Trade Latinoamericano',
        description:
          'Atención fluida en español con profundo conocimiento de las preferencias de los pasajeros de la región.',
      },
    ],
    targetSegments: [
      { segment: 'Familias y Resorts All Inclusive' },
      { segment: 'Parejas, Lunas de Miel y Pousadas Boutique' },
      { segment: 'Grupos Corporativos, Incentivos y Eventos' },
      { segment: 'Viajeros de Naturaleza y Escapadas Cortas' },
    ],
  },
  {
    matchSlugs: ['hellenic-travel-network'],
    matchKeyword: 'hellenic',
    tagline: 'DMC experto en Grecia, Turquía y Mediterráneo Oriental con más de 50 circuitos garantizados y cruceros por las islas.',
    fullDescription:
      'Hellenic Travel Network (HTN) es un DMC referente en Grecia, Turquía y destinos combinados del Mediterráneo Oriental (incluyendo Egipto y Europa). Reconocido por sus más de 50 circuitos regulares garantizados en español, operación propia de cruceros por las Islas Griegas (Santorini, Mykonos, Creta, Rodas) y diseño de itinerarios privados de lujo, brinda a las agencias de Latinoamérica seguridad operativa total y conocimiento local inigualable.',
    officialWebsiteUrl: 'https://www.htn.gr',
    keyStats: [
      { value: '+50', label: 'Circuitos regulares garantizados en español' },
      { value: '+25', label: 'Islas griegas y puertos del Egeo operados' },
      { value: '100%', label: 'Operación local experta en Grecia y Turquía' },
      { value: '360°', label: 'Circuitos, cruceros, combinados y viajes privados' },
    ],
    highlights: [
      {
        title: 'Salidas Regulares Garantizadas en Español',
        description:
          'Más de 50 programas por Atenas, Grecia Clásica, Meteora, Islas Griegas y combinados con Estambul y Capadocia.',
      },
      {
        title: 'Especialistas en Islas Griegas y Cruceros',
        description:
          'Logística optimizada de ferries, vuelos domésticos, cruceros por el Egeo y hoteles seleccionados con vista a la caldera.',
      },
      {
        title: 'Itinerarios Privados, Lunas de Miel y Lujo',
        description:
          'Programas a medida con traslados privados, yates, catas enológicas y experiencias culturales exclusivas.',
      },
      {
        title: 'Respaldo Local Directo en Destino',
        description:
          'Asistencia en español durante todo el recorrido y acompañamiento cercano al agente desde la cotización hasta el regreso.',
      },
    ],
    targetSegments: [
      { segment: 'Viajeros Culturales y de Circuitos Europeos' },
      { segment: 'Parejas y Lunas de Miel en Islas Griegas' },
      { segment: 'Grupos Acompañados y Salidas Grupales' },
      { segment: 'Pasajeros de Lujo y Combinados Mediterráneos' },
    ],
  },
]

async function run() {
  await migrateDb()

  const payload = await getPayload({ config })
  const allRepsRes = await payload.find({
    collection: 'representations',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  })
  const allReps = (allRepsRes.docs || []) as any[]
  console.log(`\n📋 Representaciones encontradas en PostgreSQL: ${allReps.length}`)

  let updatedCount = 0

  for (const spec of REPS_ENRICHMENT) {
    const match = allReps.find((r) => {
      const slug = String(r.slug || '').toLowerCase()
      const hay = `${r.brand || ''} ${r.title || ''} ${slug}`.toLowerCase()
      return spec.matchSlugs.includes(slug) || hay.includes(spec.matchKeyword)
    })

    if (!match) {
      console.warn(`⚠️ No se encontró Rep para "${spec.matchKeyword}" (${spec.matchSlugs.join(', ')})`)
      continue
    }

    const updated = await payload.update({
      collection: 'representations',
      id: match.id,
      overrideAccess: true,
      data: {
        tagline: spec.tagline,
        fullDescription: spec.fullDescription,
        keyStats: spec.keyStats,
        highlights: spec.highlights,
        targetSegments: spec.targetSegments,
        officialWebsiteUrl: match.officialWebsiteUrl || match.websiteUrl || spec.officialWebsiteUrl,
      } as any,
    })

    updatedCount += 1
    console.log(
      `✅ [UPDATED] Rep #${updated.id} (${match.slug}) — ${match.brand || match.title}: ${spec.keyStats.length} hitos, ${spec.highlights.length} pilares, ${spec.targetSegments.length} segmentos.`,
    )
  }

  console.log(`\n🎉 Enriquecimiento finalizado: ${updatedCount}/8 representaciones actualizadas en PostgreSQL.`)
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en enrich-reps-landings:', err)
  process.exit(1)
})
