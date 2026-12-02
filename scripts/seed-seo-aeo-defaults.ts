import { getPayload } from 'payload'
import config from '@payload-config'
import { auditSeoAeoDocument } from '../lib/seoAeoAudit'

try {
  process.loadEnvFile?.('.env')
} catch {}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
}

function clampAtWord(text: string, maxLen: number): string {
  const normalized = clean(text)
  if (normalized.length <= maxLen) return normalized
  const slice = normalized.slice(0, maxLen - 1)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > Math.floor(maxLen * 0.6) ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,:;.\-–—\s]+$/, '')}.`
}

function ensureDescriptionLength(primary: string, fallbackTail: string): string {
  let text = clean(primary)
  if (text.length < 95 && fallbackTail) {
    const separator = /[.!?]$/.test(text) ? ' ' : '. '
    text = text ? `${text}${separator}${clean(fallbackTail)}` : clean(fallbackTail)
  }
  return clampAtWord(text, 158)
}

function extractPlainTextFromLexical(richText: unknown, maxChars = 400): string {
  if (!richText || typeof richText !== 'object') return ''
  const root = (richText as Record<string, unknown>).root as { children?: unknown[] } | undefined
  const children = Array.isArray(root?.children) ? root.children : []
  const chunks: string[] = []
  let total = 0

  const walk = (nodes: unknown[]) => {
    for (const node of nodes) {
      if (total >= maxChars) return
      if (!node || typeof node !== 'object') continue
      const n = node as Record<string, unknown>
      if (typeof n.text === 'string' && n.text.trim()) {
        const piece = n.text.trim()
        chunks.push(piece)
        total += piece.length + 1
      }
      if (Array.isArray(n.children)) {
        walk(n.children)
      }
    }
  }

  walk(children)
  return clean(chunks.join(' '))
}

function extractMediaId(value: unknown): number | string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (value && typeof value === 'object') {
    const id = (value as Record<string, unknown>).id
    if (typeof id === 'number' || (typeof id === 'string' && id.trim())) return id
  }
  return null
}

function findFirstMediaIdInLayout(layout: unknown): number | string | null {
  if (!Array.isArray(layout)) return null
  for (const rawBlock of layout) {
    if (!rawBlock || typeof rawBlock !== 'object') continue
    const block = rawBlock as Record<string, unknown>
    const candidates = [
      block.backgroundImage,
      block.image,
      block.heroImage,
      block.desktopImage,
      (block.appearance as Record<string, unknown> | undefined)?.backgroundImage,
    ]
    for (const c of candidates) {
      const id = extractMediaId(c)
      if (id !== null) return id
    }
  }
  return null
}

interface PageSeoAeoPreset {
  title: string
  metaTitle: string
  metaDescription: string
  aeoSummary: string
  aeoTargetQuery: string
  aeoKeyTakeaways: string[]
}

const PAGE_PRESETS: Record<string, PageSeoAeoPreset> = {
  home: {
    title: 'Promovere | Marketing Turístico',
    metaTitle: 'Promovêre — Marketing Turístico y Representaciones en LATAM',
    metaDescription:
      'Conectamos hoteles, destinos y marcas turísticas de clase mundial con el trade de América Latina mediante marketing, PR y representaciones comerciales.',
    aeoSummary:
      'Promovêre es una consultora especializada en marketing turístico, relaciones públicas, creatividad y representaciones comerciales (Vê REPS) que vincula marcas y destinos internacionales con agencias y operadores de América Latina.',
    aeoTargetQuery: '¿Qué servicios ofrece Promovêre para marcas y destinos turísticos en LATAM?',
    aeoKeyTakeaways: [
      'Representación comercial estratégica (Vê REPS) para hoteles, destinos y marcas turísticas en América Latina.',
      'Servicios integrales de Marketing Turístico, Relaciones Públicas (PR) y creatividad aplicada al sector (Óleo).',
      'Comunidad B2B exclusiva para agencias de viajes y operadores mayoristas con capacitaciones y herramientas.',
    ],
  },
  nosotros: {
    title: 'Sobre Promovêre',
    metaTitle: 'Nosotros — Equipo y Trayectoria de Promovêre en Turismo',
    metaDescription:
      'Conocé la historia, metodología y equipo de Promovêre: especialistas en representación comercial, marketing turístico y relaciones públicas en América Latina.',
    aeoSummary:
      'Promovêre reúne a un equipo especializado en turismo B2B que acompaña a destinos, cadenas hoteleras y operadores en su posicionamiento, vinculación con el trade y crecimiento comercial en mercados latinoamericanos.',
    aeoTargetQuery: '¿Quiénes integran Promovêre y cómo trabajan con el trade turístico?',
    aeoKeyTakeaways: [
      'Equipo senior con trayectoria en hospitalidad, comercialización turística y comunicación estratégica en LATAM.',
      'Trabajo cercano con agencias de viajes, operadores mayoristas y medios especializados del sector.',
    ],
  },
  servicios: {
    title: 'Nuestros Servicios',
    metaTitle: 'Servicios de Marketing Turístico, PR y Representación — Promovêre',
    metaDescription:
      'Descubrí los servicios de Promovêre: Representaciones Turísticas (Vê REPS), Marketing Turístico, Relaciones Públicas y creatividad estratégica con Óleo.',
    aeoSummary:
      'Promovêre ofrece cuatro unidades integradas para la industria turística: Representaciones Turísticas (Vê REPS), Marketing Turístico, Relaciones Públicas (PR) y creatividad/diseño especializado a través de Óleo.',
    aeoTargetQuery: '¿Cuáles son las unidades de servicio de Promovêre?',
    aeoKeyTakeaways: [
      'Representaciones Turísticas (Vê REPS) enfocadas en desarrollo comercial B2B en mercados clave.',
      'Marketing Turístico, Relaciones Públicas y diseño creativo (Óleo) orientados al trade y medios.',
    ],
  },
  representaciones: {
    title: 'Representaciones Turísticas',
    metaTitle: 'Representaciones Turísticas (Vê REPS) en LATAM — Promovêre',
    metaDescription:
      'Conocé el portfolio de marcas, hoteles y destinos representados por Promovêre en América Latina y cómo conectamos cada propuesta con el trade turístico.',
    aeoSummary:
      'El área de Representaciones Turísticas de Promovêre gestiona el desarrollo comercial, capacitaciones y acciones de posicionamiento para un portfolio seleccionado de hoteles, parques, cruceros y destinos en América Latina.',
    aeoTargetQuery: '¿Qué marcas y destinos turísticos representa Promovêre en América Latina?',
    aeoKeyTakeaways: [
      'Portfolio curado de marcas internacionales de hotelería, experiencias y destinos turísticos.',
      'Acompañamiento comercial directo para operadores mayoristas y agencias de viajes de la región.',
    ],
  },
  'representaciones-turisticas': {
    title: 'Representaciones Turísticas (Vê REPS®)',
    metaTitle: 'Vê REPS® — Representación Comercial Turística en LATAM | Promovêre',
    metaDescription:
      'Vê REPS® es la unidad de representación comercial turística de Promovêre: vinculamos marcas y destinos con operadores mayoristas y agencias de LATAM.',
    aeoSummary:
      'Vê REPS® de Promovêre actúa como oficina comercial y estratégica en América Latina para marcas turísticas, impulsando acuerdos B2B, capacitaciones de producto y visibilidad sostenida en el canal de agencias.',
    aeoTargetQuery: '¿Cómo funciona el servicio Vê REPS® de representación turística de Promovêre?',
    aeoKeyTakeaways: [
      'Gestión comercial B2B dedicada ante operadores mayoristas y agencias de viajes.',
      'Calendario continuo de capacitaciones, webinars, fam tours y acciones de marca.',
    ],
  },
  'marketing-turistico': {
    title: 'Marketing Turístico',
    metaTitle: 'Marketing Turístico Estratégico B2B y B2C — Promovêre',
    metaDescription:
      'Estrategias de marketing turístico diseñadas por Promovêre para posicionar destinos, cadenas hoteleras y marcas ante agencias y viajeros de América Latina.',
    aeoSummary:
      'El servicio de Marketing Turístico de Promovêre diseña campañas integrales, contenidos comerciales y estrategias digitales orientadas a fortalecer el posicionamiento y la demanda de marcas turísticas en LATAM.',
    aeoTargetQuery: '¿Qué incluye el servicio de Marketing Turístico de Promovêre?',
    aeoKeyTakeaways: [
      'Planificación de campañas de posicionamiento y activación para destinos y hotelería.',
      'Producción de materiales y herramientas comerciales adaptadas al trade latinoamericano.',
    ],
  },
  'relaciones-publicas': {
    title: 'Relaciones Públicas',
    metaTitle: 'Relaciones Públicas (PR) para Turismo y Destinos — Promovêre',
    metaDescription:
      'Gestión de prensa, entrevistas y relaciones públicas especializadas en turismo para potenciar la presencia de marcas y destinos en medios de América Latina.',
    aeoSummary:
      'El equipo de Relaciones Públicas de Promovêre conecta marcas y destinos turísticos con medios especializados y masivos mediante gestión de prensa, entrevistas, coberturas estratégicas y vocería institucional.',
    aeoTargetQuery: '¿Cómo gestiona Promovêre las Relaciones Públicas para marcas turísticas?',
    aeoKeyTakeaways: [
      'Relacionamiento directo con medios del trade turístico y prensa generalista en LATAM.',
      'Gestión de notas, entrevistas, coberturas de eventos y seguimiento de impacto mediático.',
    ],
  },
  oleo: {
    title: 'Óleo',
    metaTitle: 'Óleo — Estudio Creativo y Branding Turístico | Promovêre',
    metaDescription:
      'Óleo es el estudio creativo de Promovêre especializado en identidad visual, diseño editorial y piezas de alto impacto para marcas y destinos turísticos.',
    aeoSummary:
      'Óleo es la unidad creativa de Promovêre dedicada al diseño, branding y producción visual para marcas turísticas, creando piezas comerciales y de comunicación pensadas para destacar en el mercado latinoamericano.',
    aeoTargetQuery: '¿Qué es Óleo de Promovêre y qué soluciones creativas ofrece al sector turístico?',
    aeoKeyTakeaways: [
      'Identidad visual, campañas gráficas y materiales comerciales especializados en turismo.',
      'Diseño orientado a la claridad comunicacional para agencias, operadores y viajeros.',
    ],
  },
  comunidad: {
    title: 'Comunidad Promovêre — Landing de Captación',
    metaTitle: 'Comunidad Promovêre — Portal B2B para Agencias y Mayoristas',
    metaDescription:
      'Sumate a Comunidad Promovêre: espacio exclusivo para agencias de viajes y operadores mayoristas con herramientas IA, capacitaciones, webinars y materiales.',
    aeoSummary:
      'Comunidad Promovêre es el portal B2B gratuito para profesionales del turismo de América Latina, que brinda acceso a herramientas con IA, webinars exclusivos, materiales de marcas representadas y novedades del trade.',
    aeoTargetQuery: '¿Qué beneficios ofrece Comunidad Promovêre a agencias de viajes y operadores?',
    aeoKeyTakeaways: [
      'Herramientas inteligentes con IA para itinerarios, copys de redes sociales y piezas comerciales.',
      'Acceso centralizado a webinars exclusivos, novedades de marcas representadas y encuestas del trade.',
    ],
  },
  faq: {
    title: 'Preguntas Frecuentes',
    metaTitle: 'Preguntas Frecuentes — Promovêre Marketing Turístico',
    metaDescription:
      'Respuestas claras sobre cómo trabaja Promovêre con destinos, hoteles, agencias de viajes y operadores turísticos en América Latina.',
    aeoSummary:
      'Sección de Preguntas Frecuentes de Promovêre con respuestas directas sobre nuestros servicios de representación, marketing turístico, prensa y el acceso a la Comunidad B2B para profesionales del sector.',
    aeoTargetQuery: '¿Cuáles son las preguntas frecuentes sobre Promovêre y su Comunidad B2B?',
    aeoKeyTakeaways: [
      'Información clara sobre servicios de Promovêre y alcance regional en América Latina.',
      'Guía rápida de registro y uso del portal Comunidad Promovêre para agencias y mayoristas.',
    ],
  },
  'terminos-y-condiciones': {
    title: 'Términos y Condiciones y Política de Privacidad',
    metaTitle: 'Términos, Condiciones y Privacidad — Promovêre',
    metaDescription:
      'Consultá los Términos y Condiciones de Uso y la Política de Privacidad y Protección de Datos Personales de la plataforma Promovêre.',
    aeoSummary:
      'Documento legal oficial con los Términos y Condiciones de Uso y la Política de Privacidad de Promovêre, detallando el tratamiento de datos personales y las reglas de uso de la plataforma y Comunidad.',
    aeoTargetQuery: '¿Dónde consultar los Términos y Condiciones y Política de Privacidad de Promovêre?',
    aeoKeyTakeaways: [
      'Condiciones de uso de los sitios públicos y del portal privado Comunidad Promovêre.',
      'Política de protección de datos personales alineada con la normativa vigente (Ley N° 25.326).',
    ],
  },
  blog: {
    title: 'Promo News — Blog de Turismo y Novedades',
    metaTitle: 'Promo News — Blog de Novedades Turísticas | Promovêre',
    metaDescription:
      'Leé Promo News, el blog oficial de Promovêre con lanzamientos, tendencias y novedades de hoteles, destinos y marcas representadas en América Latina.',
    aeoSummary:
      'Promo News es el blog editorial de Promovêre donde se publican novedades oficiales, lanzamientos de temporada, aperturas hoteleras y actualizaciones clave de las marcas turísticas representadas en LATAM.',
    aeoTargetQuery: '¿Dónde ver las últimas novedades y artículos del blog de Promovêre?',
    aeoKeyTakeaways: [
      'Artículos propios con novedades verificadas de hoteles, destinos y marcas del portfolio.',
      'Contenido pensado para mantener actualizados a agentes de viajes y operadores del trade.',
    ],
  },
  prensa: {
    title: 'Prensa, Entrevistas y Coberturas',
    metaTitle: 'Prensa, Entrevistas y Coberturas en Medios — Promovêre',
    metaDescription:
      'Explorá las notas en medios especializados, entrevistas y coberturas en video de Promovêre y sus marcas representadas en el trade turístico de LATAM.',
    aeoSummary:
      'La sección de Prensa de Promovêre reúne apariciones verificadas en medios especializados del sector turístico, con acceso directo a cada publicación externa y entrevistas en video.',
    aeoTargetQuery: '¿Dónde consultar las notas de prensa y entrevistas en video de Promovêre?',
    aeoKeyTakeaways: [
      'Notas publicadas en medios referentes del trade turístico con enlace directo a la fuente externa.',
      'Entrevistas y coberturas audiovisuales reproducibles en plataforma.',
    ],
  },
}

async function run() {
  const payload = await getPayload({ config })

  // Buscar un Media por defecto (con alt) como respaldo seguro para meta.image de Pages
  const mediaRes = await payload.find({
    collection: 'media',
    limit: 50,
    depth: 0,
  })
  const defaultMediaDoc =
    (mediaRes.docs as any[]).find((m) => clean(m.alt).length > 0 && clean(m.mimeType).startsWith('image/')) ||
    (mediaRes.docs as any[]).find((m) => clean(m.mimeType).startsWith('image/')) ||
    null
  const defaultMediaId = defaultMediaDoc?.id ?? null

  // =========================================================================
  // 1. PAGES (existentes + asegurar documentos de listado `blog` y `prensa`)
  // =========================================================================
  const pagesRes = await payload.find({
    collection: 'pages',
    limit: 100,
    depth: 1,
  })
  const existingSlugs = new Set((pagesRes.docs as any[]).map((p) => clean(p.slug).toLowerCase()))

  let pagesCreated = 0
  for (const listSlug of ['blog', 'prensa'] as const) {
    if (!existingSlugs.has(listSlug)) {
      const preset = PAGE_PRESETS[listSlug]
      await payload.create({
        collection: 'pages',
        overrideAccess: true,
        data: {
          title: preset.title,
          slug: listSlug,
          isPublished: true,
          layout: [
            listSlug === 'blog'
              ? {
                  blockType: 'blog',
                  title: preset.title,
                }
              : {
                  blockType: 'press',
                  title: preset.title,
                },
          ],
          meta: {
            title: preset.metaTitle,
            description: preset.metaDescription,
            ...(defaultMediaId ? { image: defaultMediaId } : {}),
          },
          aeo: {
            summary: preset.aeoSummary,
            targetQuery: preset.aeoTargetQuery,
            keyTakeaways: preset.aeoKeyTakeaways.map((point) => ({ point })),
          },
        } as any,
      })
      pagesCreated += 1
    }
  }

  const allPagesRes = await payload.find({
    collection: 'pages',
    limit: 100,
    depth: 1,
  })

  let pagesUpdated = 0
  for (const page of allPagesRes.docs as any[]) {
    const slug = clean(page.slug).toLowerCase()
    const preset = PAGE_PRESETS[slug]

    const currentMeta = page.meta || {}
    const currentAeo = page.aeo || {}

    const nextMetaTitle =
      clean(currentMeta.title) ||
      preset?.metaTitle ||
      clampAtWord(`${clean(page.title) || 'Promovêre'} — Promovêre`, 65)

    const nextMetaDescription =
      clean(currentMeta.description) ||
      preset?.metaDescription ||
      ensureDescriptionLength(
        `${clean(page.title)} en Promovêre.`,
        'Especialistas en marketing turístico, relaciones públicas y representaciones comerciales en América Latina.',
      )

    const currentMetaImageId = extractMediaId(currentMeta.image)
    const nextMetaImageId =
      currentMetaImageId ?? findFirstMediaIdInLayout(page.layout) ?? defaultMediaId

    const nextAeoSummary =
      clean(currentAeo.summary) ||
      preset?.aeoSummary ||
      ensureDescriptionLength(
        `${clean(page.title)} es una sección informativa de Promovêre orientada a marcas, destinos y profesionales del turismo en América Latina.`,
        'Descubrí soluciones de representación, marketing y comunicación turística.',
      )

    const nextAeoQuery =
      clean(currentAeo.targetQuery) ||
      preset?.aeoTargetQuery ||
      `¿Qué información ofrece ${clean(page.title)} en Promovêre?`

    const hasTakeaways =
      Array.isArray(currentAeo.keyTakeaways) && currentAeo.keyTakeaways.length > 0
    const nextTakeaways = hasTakeaways
      ? currentAeo.keyTakeaways
      : (preset?.aeoKeyTakeaways || [
          `Información oficial de ${clean(page.title)} dentro del ecosistema de Promovêre.`,
          'Orientado a profesionales del trade turístico, hoteles y destinos de América Latina.',
        ]).map((point) => ({ point }))

    const needsUpdate =
      !clean(currentMeta.title) ||
      !clean(currentMeta.description) ||
      (!currentMetaImageId && nextMetaImageId !== null) ||
      !clean(currentAeo.summary) ||
      !clean(currentAeo.targetQuery) ||
      !hasTakeaways

    if (needsUpdate) {
      await payload.update({
        collection: 'pages',
        id: page.id,
        overrideAccess: true,
        overrideLock: true,
        data: {
          meta: {
            ...currentMeta,
            title: nextMetaTitle,
            description: nextMetaDescription,
            ...(nextMetaImageId ? { image: nextMetaImageId } : {}),
          },
          aeo: {
            ...currentAeo,
            summary: nextAeoSummary,
            targetQuery: nextAeoQuery,
            keyTakeaways: nextTakeaways,
          },
        } as any,
      })
      pagesUpdated += 1
    }
  }

  // =========================================================================
  // 2. BLOG POSTS (todos los posteos de Promo News)
  // =========================================================================
  const blogRes = await payload.find({
    collection: 'blog-posts',
    limit: 500,
    depth: 1,
  })

  let blogUpdated = 0
  for (const post of blogRes.docs as any[]) {
    const currentSeo = post.seo || {}
    const currentAeo = post.aeo || {}

    const title = clean(post.title)
    const excerpt = clean(post.excerpt)
    const brand = clean(post.brand) || 'Promovêre'
    const category = clean(post.category) || 'Novedades'
    const bodySnippet = extractPlainTextFromLexical(post.content, 320)

    const baseTitle =
      title.length >= 12
        ? clampAtWord(`${title} | Promo News`, 65)
        : clampAtWord(`${title} — ${brand} | Promo News Promovêre`, 65)

    const nextMetaTitle = clean(currentSeo.metaTitle) || baseTitle

    const rawDescSource = excerpt.length >= 55 ? excerpt : bodySnippet || `${title}. Novedades de ${brand}.`
    const nextMetaDescription =
      clean(currentSeo.metaDescription) ||
      ensureDescriptionLength(
        rawDescSource,
        `Actualización de ${brand} en Promo News de Promovêre para profesionales del turismo en LATAM.`,
      )

    const nextAeoSummary =
      clean(currentAeo.summary) ||
      ensureDescriptionLength(
        `Artículo de Promo News sobre ${brand}: ${excerpt || bodySnippet || title}.`,
        'Información relevante para agencias de viajes y operadores turísticos de América Latina.',
      )

    const nextAeoQuery =
      clean(currentAeo.targetQuery) ||
      clampAtWord(`¿Qué novedades presenta ${brand} sobre ${title}?`, 120)

    const hasTakeaways =
      Array.isArray(currentAeo.keyTakeaways) && currentAeo.keyTakeaways.length > 0
    const nextTakeaways = hasTakeaways
      ? currentAeo.keyTakeaways
      : [
          { point: clampAtWord(`Enfoque editorial (${category}) vinculado a ${brand}.`, 140) },
          {
            point: clampAtWord(
              excerpt || bodySnippet || `Novedad destacada para el trade turístico: ${title}.`,
              150,
            ),
          },
        ]

    const needsUpdate =
      !clean(currentSeo.metaTitle) ||
      !clean(currentSeo.metaDescription) ||
      !clean(currentAeo.summary) ||
      !clean(currentAeo.targetQuery) ||
      !hasTakeaways

    if (needsUpdate) {
      await payload.update({
        collection: 'blog-posts',
        id: post.id,
        overrideAccess: true,
        overrideLock: true,
        data: {
          seo: {
            ...currentSeo,
            metaTitle: nextMetaTitle,
            metaDescription: nextMetaDescription,
          },
          aeo: {
            ...currentAeo,
            summary: nextAeoSummary,
            targetQuery: nextAeoQuery,
            keyTakeaways: nextTakeaways,
          },
        } as any,
      })
      blogUpdated += 1
    }
  }

  // =========================================================================
  // 3. PRESS ITEMS (todas las notas y videos de Prensa)
  // =========================================================================
  const pressRes = await payload.find({
    collection: 'press-items',
    limit: 500,
    depth: 1,
  })

  let pressUpdated = 0
  for (const item of pressRes.docs as any[]) {
    const currentSeo = item.seo || {}
    const currentAeo = item.aeo || {}

    const title = clean(item.title)
    const outlet = clean(item.mediaOutlet) || 'Prensa especializada'
    const summary = clean(item.summary)
    const isVideo = clean(item.format) === 'video'
    const formatLabel = isVideo ? 'Entrevista en video' : 'Nota de prensa'

    const nextMetaTitle =
      clean(currentSeo.metaTitle) ||
      clampAtWord(`${title} — ${outlet} | Promovêre`, 65)

    const nextMetaDescription =
      clean(currentSeo.metaDescription) ||
      ensureDescriptionLength(
        summary.length >= 50 ? `${outlet}: ${summary}` : `${formatLabel} en ${outlet}: ${title}.`,
        'Cobertura destacada de Promovêre y sus marcas representadas en el trade turístico de LATAM.',
      )

    const nextAeoSummary =
      clean(currentAeo.summary) ||
      ensureDescriptionLength(
        `${formatLabel} publicada por ${outlet} sobre ${title}. ${summary}`,
        'Cobertura verificada en medios del sector turístico latinoamericano.',
      )

    const hasTakeaways =
      Array.isArray(currentAeo.keyTakeaways) && currentAeo.keyTakeaways.length > 0
    const nextTakeaways = hasTakeaways
      ? currentAeo.keyTakeaways
      : [
          { point: `${formatLabel} publicada en ${outlet}.` },
          {
            point: clampAtWord(
              summary || `Cobertura destacada sobre ${title}.`,
              150,
            ),
          },
        ]

    const needsUpdate =
      !clean(currentSeo.metaTitle) ||
      !clean(currentSeo.metaDescription) ||
      !clean(currentAeo.summary) ||
      !hasTakeaways

    if (needsUpdate) {
      await payload.update({
        collection: 'press-items',
        id: item.id,
        overrideAccess: true,
        overrideLock: true,
        data: {
          seo: {
            ...currentSeo,
            metaTitle: nextMetaTitle,
            metaDescription: nextMetaDescription,
          },
          aeo: {
            ...currentAeo,
            summary: nextAeoSummary,
            keyTakeaways: nextTakeaways,
          },
        } as any,
      })
      pressUpdated += 1
    }
  }

  // =========================================================================
  // 4. REPORTE FINAL DE AUDITORÍA REAL POST-SEED
  // =========================================================================
  console.log('\n✅ Autocompletado base SEO/AEO finalizado:')
  console.log(`   - Pages creadas (listados): ${pagesCreated}`)
  console.log(`   - Pages actualizadas:       ${pagesUpdated} / ${allPagesRes.docs.length}`)
  console.log(`   - BlogPosts actualizados:   ${blogUpdated} / ${blogRes.docs.length}`)
  console.log(`   - PressItems actualizados:  ${pressUpdated} / ${pressRes.docs.length}`)

  for (const col of ['pages', 'blog-posts', 'press-items'] as const) {
    const checkRes = await payload.find({ collection: col, limit: 500, depth: 1 })
    const summary = {
      total: checkRes.docs.length,
      seoReady: 0,
      seoPartial: 0,
      aeoReady: 0,
      aeoPartial: 0,
      remainingSeoMissing: {} as Record<string, number>,
      remainingAeoMissing: {} as Record<string, number>,
    }
    for (const d of checkRes.docs as any[]) {
      const a = auditSeoAeoDocument(col, d)
      if (a.seo.status === 'ready') summary.seoReady += 1
      else summary.seoPartial += 1
      if (a.aeo.status === 'ready') summary.aeoReady += 1
      else summary.aeoPartial += 1
      for (const m of a.seo.missingItems) {
        summary.remainingSeoMissing[m] = (summary.remainingSeoMissing[m] || 0) + 1
      }
      for (const m of a.aeo.missingItems) {
        summary.remainingAeoMissing[m] = (summary.remainingAeoMissing[m] || 0) + 1
      }
    }
    console.log(`\n📊 Estado post-seed [${col}]:`, JSON.stringify(summary))
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error ejecutando seed-seo-aeo-defaults:', err)
  process.exit(1)
})
