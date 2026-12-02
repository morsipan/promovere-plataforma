import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const SAMPLE_TRAININGS = [
  {
    title: 'Caribe Mexicano en 15 Minutos: Argumentos Clave para Vender',
    brandOrDestination: 'Caribe Mexicano',
    summary:
      'Recorré en 3 micro-cápsulas de 5 minutos los 12 destinos del Caribe Mexicano, perfiles de pasajero y diferenciales de experiencia para recomendar con precisión (sin tarifas públicas).',
    coverImageUrl: '/assets/reps/rep-hero-caribe-mexicano.jpg',
    badgeLabel: 'Experto en Caribe Mexicano',
    badgeKey: 'experto_caribe_mexicano',
    pointsReward: 80,
    estimatedTotalMinutes: 15,
    isActive: true,
    order: 1,
    capsules: [
      {
        title: 'Mapa de los 12 destinos y conectividad aérea',
        durationMinutes: 5,
        summary:
          'Diferenciación clara entre Cancún, Costa Mujeres, Riviera Maya, Tulum, Cozumel, Isla Mujeres, Holbox, Bacalar y Costa Maya según el estilo de viaje.',
        videoUrl: '',
      },
      {
        title: 'Segmentación por perfil de pasajero',
        durationMinutes: 5,
        summary:
          'Cómo emparejar parejas, familias multigeneracionales, grupos de bodas y viajeros wellness con la zona y tipo de propiedad ideal.',
        videoUrl: '',
      },
      {
        title: 'Experiencias diferenciales y tips de cierre consultivo',
        durationMinutes: 5,
        summary:
          'Gastronomía, cenotes, patrimonio maya y actividades náuticas que elevan el valor percibido de cada itinerario.',
        videoUrl: '',
      },
    ],
    quizQuestions: [
      {
        question: '¿Cuántos destinos integran la propuesta oficial del Caribe Mexicano?',
        optionA: '6 destinos principales',
        optionB: '12 destinos diferenciados',
        optionC: '20 islas únicamente',
        optionD: '4 ciudades costeras',
        correctOption: 'B',
        explanation:
          'El Caribe Mexicano agrupa 12 destinos con identidades propias, desde Cancún y Costa Mujeres hasta Bacalar y Holbox.',
      },
      {
        question:
          '¿Qué zona suele destacarse para parejas y pasajeros que buscan playas amplias de estilo contemporáneo al norte de Cancún?',
        optionA: 'Costa Mujeres / Playa Mujeres',
        optionB: 'Centro histórico de Ciudad de México',
        optionC: 'Zona industrial del puerto',
        optionD: 'Únicamente excursiones de 1 día',
        correctOption: 'A',
        explanation:
          'Costa Mujeres y Playa Mujeres combinan hotelería moderna frente al mar, tranquilidad y cercanía con Isla Mujeres.',
      },
      {
        question: '¿Cuál es un diferencial clave al armar un itinerario consultivo en Riviera Maya?',
        optionA: 'Limitar el viaje únicamente al traslado aeropuerto-hotel',
        optionB: 'Combinar playa con cultura maya, cenotes y gastronomía local',
        optionC: 'Publicar tarifas netas en redes sociales',
        optionD: 'Recomendar siempre el mismo destino sin perfilar al pasajero',
        correctOption: 'B',
        explanation:
          'Integrar cultura, naturaleza y gastronomía diferencia la propuesta del agente frente a búsquedas genéricas.',
      },
      {
        question: '¿Qué destino del sur del Caribe Mexicano sobresale por su Laguna de los Siete Colores?',
        optionA: 'Bacalar',
        optionB: 'Cozumel',
        optionC: 'Puerto Morelos',
        optionD: 'Cancún Centro',
        correctOption: 'A',
        explanation:
          'Bacalar es referente de turismo de naturaleza tranquila gracias a su emblemática Laguna de los Siete Colores.',
      },
    ],
  },
  {
    title: 'Atelier de Hoteles: Hospitalidad Hecha a Mano y Lujo Solo Adultos',
    brandOrDestination: 'Atelier de Hoteles',
    summary:
      'Descubrí en 3 cápsulas ágiles el concepto de Hospitalidad Hecha a Mano, propuesta gastronómica y argumentos clave para pasajeros exigentes de lujo all-inclusive.',
    coverImageUrl: '/assets/reps/rep-hero-atelier-de-hoteles.jpg',
    badgeLabel: 'Experto en Atelier de Hoteles',
    badgeKey: 'experto_atelier_hoteles',
    pointsReward: 80,
    estimatedTotalMinutes: 15,
    isActive: true,
    order: 2,
    capsules: [
      {
        title: 'ADN de marca: Hospitalidad Hecha a Mano',
        durationMinutes: 5,
        summary:
          'Pilares diferenciales de Atelier de Hoteles: arte mexicano contemporáneo, servicio personalizado y diseño de suites de alto estándar.',
        videoUrl: '',
      },
      {
        title: 'Gastronomía de autor y experiencias en propiedad',
        durationMinutes: 5,
        summary:
          'Recorrido por la propuesta culinaria, bares de mixología, spa y espacios exclusivos para desconexión y celebraciones.',
        videoUrl: '',
      },
      {
        title: 'Perfil ideal del pasajero y cómo presentarlo',
        durationMinutes: 5,
        summary:
          'Lunas de miel, escapadas de pareja, aniversarios y grupos de incentivos que priorizan calidad gastronómica y servicio boutique.',
        videoUrl: '',
      },
    ],
    quizQuestions: [
      {
        question: '¿Cuál es el concepto central que define la filosofía de servicio de Atelier de Hoteles?',
        optionA: 'Autoservicio masivo estándar',
        optionB: 'Hospitalidad Hecha a Mano',
        optionC: 'Alojamiento urbano express',
        optionD: 'Turismo estudiantil',
        correctOption: 'B',
        explanation:
          'Hospitalidad Hecha a Mano refleja la atención cuidada al detalle, calidez y personalización de cada estadía.',
      },
      {
        question: '¿Qué segmento de pasajeros encaja mejor con la propuesta de Atelier Playa Mujeres?',
        optionA: 'Viajeros que buscan lujo all-inclusive solo adultos, gastronomía y diseño',
        optionB: 'Excursiones escolares',
        optionC: 'Mochileros de hostel compartido',
        optionD: 'Viajes de tránsito de pocas horas',
        correctOption: 'A',
        explanation:
          'Es ideal para parejas, lunas de miel, aniversarios y grupos de incentivos de alto estándar.',
      },
      {
        question: '¿Qué valor diferencial suma la propuesta gastronómica al argumento de venta?',
        optionA: 'Opciones limitadas a un solo buffet',
        optionB: 'Restaurantes de especialidad, mixología y enfoque culinario de autor',
        optionC: 'Comida rápida únicamente',
        optionD: 'No incluye opciones gastronómicas',
        correctOption: 'B',
        explanation:
          'La alta gastronomía y mixología son uno de los principales motivos de elección y recompra de la marca.',
      },
      {
        question: '¿Cómo debe presentarse la propuesta de la marca al trade y clientes finales?',
        optionA: 'Publicando tarifas confidenciales públicamente',
        optionB: 'Destacando experiencia, diseño, gastronomía y personalización',
        optionC: 'Sin mencionar los diferenciales de cada suite',
        optionD: 'Comparando únicamente por precio mínimo',
        correctOption: 'B',
        explanation:
          'La venta consultiva de alta gama se apoya en valor percibido, experiencia y adecuación al perfil del pasajero.',
      },
    ],
  },
]

async function run() {
  const payload = await getPayload({ config })

  // 1. Asegurar Global ScoringSettings con valores base editables
  const currentScoring = (await payload
    .findGlobal({ slug: 'scoring-settings' as any, depth: 0, overrideAccess: true })
    .catch(() => null)) as any

  if (!currentScoring || typeof currentScoring.pollPoints !== 'number') {
    await payload.updateGlobal({
      slug: 'scoring-settings' as any,
      overrideAccess: true,
      data: {
        pollPoints: 25,
        trainingCompletionPoints: 80,
        capsuleWatchPoints: 10,
        eventParticipationPoints: 40,
        toolOrDownloadPoints: 5,
        dailyToolPointsCap: 25,
        frequencyVisitPoints: 15,
        trainingPassPercent: 75,
        pollBadgeThreshold: 5,
        pollBadgeName: 'Amante de las Encuestas',
        pollBadgeBonusPoints: 50,
      } as any,
    })
    console.log('✅ ScoringSettings inicializado con valores base editables.')
  } else {
    console.log('ℹ️ ScoringSettings ya configurado (sin sobrescribir).')
  }

  // 2. Sembrar capacitaciones en cápsulas (idempotente por badgeKey)
  const existingRes = await payload.find({
    collection: 'community-trainings' as any,
    limit: 50,
    depth: 0,
    overrideAccess: true,
  })
  const existingKeys = new Set(
    (existingRes.docs as any[]).map((d) => String(d.badgeKey || d.title).toLowerCase()),
  )

  let createdTrainings = 0
  for (const item of SAMPLE_TRAININGS) {
    if (!existingKeys.has(item.badgeKey.toLowerCase())) {
      await payload.create({
        collection: 'community-trainings' as any,
        overrideAccess: true,
        data: item as any,
      })
      createdTrainings += 1
    }
  }

  // 3. Verificar cantidad de encuestas activas en CommunityPolls
  const pollsCount = await payload.count({
    collection: 'community-polls' as any,
    where: { isActive: { equals: true } },
    overrideAccess: true,
  })

  console.log(`✅ Capacitaciones en cápsulas creadas: ${createdTrainings} (total: ${existingRes.totalDocs + createdTrainings})`)
  console.log(`✅ Encuestas activas verificadas en CommunityPolls: ${pollsCount.totalDocs}`)
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en seed-trainings-and-scoring:', err)
  process.exit(1)
})
