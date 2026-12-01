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
    throw new Error('Falta DATABASE_URI para migrar encuestas y dashboard_tools_cards.')
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  console.log('🔄 Migrando PostgreSQL (amante_encuestas, completed_polls_count, community_settings_dashboard_tools_cards)...')
  await client.query(`
    ALTER TYPE enum_users_badges ADD VALUE IF NOT EXISTS 'amante_encuestas';

    ALTER TABLE IF EXISTS users
      ADD COLUMN IF NOT EXISTS completed_polls_count NUMERIC DEFAULT 0;

    CREATE TABLE IF NOT EXISTS community_settings_dashboard_tools_cards (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES community_settings(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      title VARCHAR NOT NULL,
      badge VARCHAR,
      description VARCHAR,
      cta_label VARCHAR,
      href VARCHAR NOT NULL,
      is_active BOOLEAN DEFAULT true
    );

    CREATE INDEX IF NOT EXISTS community_settings_dashboard_tools_cards_order_idx
      ON community_settings_dashboard_tools_cards (_order);
    CREATE INDEX IF NOT EXISTS community_settings_dashboard_tools_cards_parent_id_idx
      ON community_settings_dashboard_tools_cards (_parent_id);
  `)
  await client.end()
  console.log('✅ Migración PostgreSQL completada.')
}

const TEN_POLLS = [
  {
    question: '¿Qué destinos de lujo te están pidiendo más tus pasajeros para 2027?',
    categoryTag: 'lujo',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Caribe Mexicano Solo Adultos / Playa Mujeres', votesCount: 0 },
      { label: 'Islas Caimán (Gastronomía y Playas)', votesCount: 0 },
      { label: 'Circuitos exclusivos por Grecia y Turquía', votesCount: 0 },
      { label: 'Experiencias VIP a medida en Estados Unidos', votesCount: 0 },
    ],
  },
  {
    question: '¿Cuál es la conformación principal de tus grupos y pasajeros hoy?',
    categoryTag: 'grupos_bodas',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Parejas, lunas de miel y bodas destino', votesCount: 0 },
      { label: 'Familias multigeneracionales', votesCount: 0 },
      { label: 'Grupos de amigos y salidas acompañadas', votesCount: 0 },
      { label: 'Viajes corporativos, MICE e incentivos', votesCount: 0 },
    ],
  },
  {
    question: '¿Sobre qué marcas te gustaría participar en los próximos webinars de capacitación?',
    categoryTag: 'caribe',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Caribe Mexicano y sus 12 destinos', votesCount: 0 },
      { label: 'Atelier de Hoteles y Hoteles Solaris', votesCount: 0 },
      { label: 'Islas Caimán y Enjoy Travel Group', votesCount: 0 },
      { label: 'Mais Brasil, Xplorer USA y Hellenic Travel Network', votesCount: 0 },
    ],
  },
  {
    question: '¿Cómo viene la demanda actual de propiedades Solo Adultos vs. Familiar?',
    categoryTag: 'solo_adultos',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Mayor demanda en Solo Adultos (+16 / +18)', votesCount: 0 },
      { label: 'Mayor demanda en Resorts Familiares con Club de Niños', votesCount: 0 },
      { label: 'Demanda equilibrada 50% y 50%', votesCount: 0 },
      { label: 'Hoteles boutique con secciones diferenciadas', votesCount: 0 },
    ],
  },
  {
    question: '¿Qué nivel de interés tienen tus clientes en circuitos combinados Europa / Medio Oriente?',
    categoryTag: 'europa',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Muy alto: buscan Grecia + Turquía con salidas garantizadas', votesCount: 0 },
      { label: 'Alto: combinados con Egipto o Dubái', votesCount: 0 },
      { label: 'Moderado: consultan para temporada alta europea', votesCount: 0 },
      { label: 'En crecimiento: necesitan material comercial para proponerlo', votesCount: 0 },
    ],
  },
  {
    question: '¿Cuál es el producto que más vendés en Brasil actualmente?',
    categoryTag: 'brasil',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Resorts All Inclusive en el Nordeste', votesCount: 0 },
      { label: 'Hotelería boutique y playas de autor (Búzios, Trancoso, Pipa)', votesCount: 0 },
      { label: 'Río de Janeiro + eventos, recitales o escapadas cortas', votesCount: 0 },
      { label: 'Grupos, incentivos y salidas a medida', votesCount: 0 },
    ],
  },
  {
    question: '¿Qué tipo de producto diferencial te piden más tus pasajeros en Estados Unidos?',
    categoryTag: 'usa',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Traslados privados, entradas VIP y parques temáticos', votesCount: 0 },
      { label: 'Circuitos por Costa Oeste, Parques Nacionales y Ruta 66', votesCount: 0 },
      { label: 'Nueva York y Miami con experiencias gastronómicas/shopping', votesCount: 0 },
      { label: 'Viajes combinados con eventos deportivos y espectáculos', votesCount: 0 },
    ],
  },
  {
    question: '¿Qué formato de material comercial usás más para cerrar ventas con tus pasajeros?',
    categoryTag: 'all_inclusive',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Placas personalizables con mi logo para Instagram y WhatsApp', votesCount: 0 },
      { label: 'Itinerarios día por día listos para enviar por WhatsApp/Email', votesCount: 0 },
      { label: 'Reels y videos cortos verticales de destino', votesCount: 0 },
      { label: 'Fichas técnicas y presentaciones PDF de hoteles', votesCount: 0 },
    ],
  },
  {
    question: '¿Con cuánta anticipación promedio están reservando tus pasajeros sus viajes internacionales?',
    categoryTag: 'cruceros_circuitos',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Último minuto (menos de 45 días)', votesCount: 0 },
      { label: 'Entre 2 y 4 meses antes de la salida', votesCount: 0 },
      { label: 'Entre 5 y 8 meses (planificación de temporada)', votesCount: 0 },
      { label: 'Más de 9 meses (early booking y grupos)', votesCount: 0 },
    ],
  },
  {
    question: '¿Qué destinos o perfiles emergentes te gustaría sumar próximamente a nuestra red?',
    categoryTag: 'familiar',
    pointsReward: 25,
    isActive: true,
    options: [
      { label: 'Caribe no tradicional e islas exclusivas', votesCount: 0 },
      { label: 'Europa cultural y escapadas gastronómicas', votesCount: 0 },
      { label: 'Experiencias de naturaleza, bienestar y ecoturismo', votesCount: 0 },
      { label: 'Cruceros fluviales y circuitos premium para familias', votesCount: 0 },
    ],
  },
]

async function run() {
  await migrateDb()

  const payload = await getPayload({ config })

  // 1. Inicializar dashboardToolsCards en CommunitySettings si está vacío
  const cs = (await payload.findGlobal({
    slug: 'community-settings',
    depth: 0,
    overrideAccess: true,
  })) as any

  if (!Array.isArray(cs?.dashboardToolsCards) || cs.dashboardToolsCards.length === 0) {
    await payload.updateGlobal({
      slug: 'community-settings',
      overrideAccess: true,
      data: {
        dashboardToolsCards: [
          {
            title: 'Generador de Itinerarios Inteligentes',
            badge: 'Herramienta Inteligente IA',
            description:
              'Armá propuestas día por día con clima, datos técnicos, hotelería y tips de experto listas para enviar a tu pasajero.',
            ctaLabel: 'Abrir Generador IA',
            href: '/comunidad/dashboard/herramientas/itinerarios',
            isActive: true,
          },
          {
            title: 'Generador de Copies para Redes Sociales',
            badge: 'Herramienta Inteligente IA',
            description:
              'Creá posteos creativos sin frases repetidas para Instagram, WhatsApp, LinkedIn o Facebook en un clic.',
            ctaLabel: 'Abrir Copies para Redes',
            href: '/comunidad/dashboard/herramientas/redes',
            isActive: true,
          },
          {
            title: 'Banco de Piezas y Generador de Placas',
            badge: 'Estudio de Marketing B2B',
            description:
              'Descargá reels y placas oficiales listas en 1 clic o personalizá flyers con tu logo y colores propios sin salir del portal.',
            ctaLabel: 'Abrir Piezas y Placas',
            href: '/comunidad/dashboard/herramientas/piezas',
            isActive: true,
          },
          {
            title: 'Buscador de Pasaportes y Requisitos',
            badge: 'Herramienta Operativa',
            description:
              'Consultá documentación migratoria, requisitos de ingreso y herramientas operativas para tus pasajeros.',
            ctaLabel: 'Ver Herramientas Operativas',
            href: '#herramientas',
            isActive: true,
          },
        ],
      } as any,
    })
    console.log('✅ CommunitySettings.dashboardToolsCards inicializado con 4 tarjetas editables.')
  } else {
    console.log(`ℹ️ CommunitySettings.dashboardToolsCards ya tiene ${cs.dashboardToolsCards.length} tarjetas.`)
  }

  // 2. Sembrar las 10 encuestas activas (idempotente por `question`)
  console.log('\n=== SEMBRANDO 10 ENCUESTAS ACTIVAS EN COMMUNITY_POLLS ===')
  let createdCount = 0
  let existingCount = 0

  for (const poll of TEN_POLLS) {
    const existing = await payload.find({
      collection: 'community-polls' as any,
      where: { question: { equals: poll.question } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      existingCount += 1
      console.log(`[EXISTS] Poll #${existing.docs[0].id} (${poll.categoryTag}): "${poll.question}"`)
    } else {
      const created = await payload.create({
        collection: 'community-polls' as any,
        data: poll as any,
        overrideAccess: true,
      })
      createdCount += 1
      console.log(`[CREATED] Poll #${created.id} (${poll.categoryTag}): "${poll.question}"`)
    }
  }

  const totalActive = await payload.count({
    collection: 'community-polls' as any,
    where: { isActive: { equals: true } },
    overrideAccess: true,
  })

  console.log(
    `\n✅ Resumen -> Creadas: ${createdCount}, Ya existentes: ${existingCount}, Total encuestas activas en PostgreSQL: ${totalActive.totalDocs}`,
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en seed-10-polls:', err)
  process.exit(1)
})
