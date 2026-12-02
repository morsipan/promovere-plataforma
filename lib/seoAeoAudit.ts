export type SeoAeoCollectionType = 'pages' | 'blog-posts' | 'press-items'

export type AuditStatus = 'ready' | 'partial' | 'missing'

export interface AuditCheckResult {
  status: AuditStatus
  label: string
  score: number
  passedChecks: number
  totalChecks: number
  passedItems: string[]
  missingItems: string[]
}

export interface DocumentSeoAeoAudit {
  collection: SeoAeoCollectionType
  seo: AuditCheckResult
  aeo: AuditCheckResult
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function isValidHttpUrl(value: unknown): boolean {
  const str = cleanText(value)
  if (!str) return false
  try {
    const parsed = new URL(str)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

interface MediaCheck {
  hasImage: boolean
  missingAlt: boolean
}

function inspectMediaField(mediaValue: unknown, fallbackUrl?: unknown): MediaCheck {
  if (mediaValue && typeof mediaValue === 'object') {
    const obj = mediaValue as Record<string, unknown>
    const hasIdOrUrl = Boolean(obj.id || obj.url || obj.filename)
    if (hasIdOrUrl) {
      const alt = cleanText(obj.alt)
      return {
        hasImage: true,
        missingAlt: alt.length === 0,
      }
    }
  }

  if (typeof mediaValue === 'number' && Number.isFinite(mediaValue)) {
    return { hasImage: true, missingAlt: false }
  }

  if (typeof mediaValue === 'string' && mediaValue.trim().length > 0) {
    return { hasImage: true, missingAlt: false }
  }

  if (cleanText(fallbackUrl).length > 0) {
    return { hasImage: true, missingAlt: false }
  }

  return { hasImage: false, missingAlt: false }
}

function inspectLexicalStructure(richText: unknown): {
  hasHeadingsOrLists: boolean
  textLength: number
} {
  if (!richText || typeof richText !== 'object') {
    return { hasHeadingsOrLists: false, textLength: 0 }
  }

  const root = (richText as Record<string, unknown>).root as
    | { children?: unknown[] }
    | undefined
  const children = Array.isArray(root?.children) ? root.children : []

  let hasHeadingsOrLists = false
  let textLength = 0

  const walk = (nodes: unknown[]) => {
    for (const node of nodes) {
      if (!node || typeof node !== 'object') continue
      const n = node as Record<string, unknown>
      const type = cleanText(n.type)
      if (type === 'heading' || type === 'list' || type === 'listitem') {
        hasHeadingsOrLists = true
      }
      if (typeof n.text === 'string') {
        textLength += n.text.trim().length
      }
      if (Array.isArray(n.children)) {
        walk(n.children)
      }
    }
  }

  walk(children)

  return { hasHeadingsOrLists, textLength }
}

function inspectPageBlocks(layout: unknown): {
  hasStructuredContent: boolean
  hasFaqBlock: boolean
  hasVisualMedia: boolean
  hasDescriptiveIntro: boolean
} {
  const blocks = Array.isArray(layout) ? layout : []
  let hasStructuredContent = false
  let hasFaqBlock = false
  let hasVisualMedia = false
  let hasDescriptiveIntro = false

  let blocksWithHeadings = 0

  for (const rawBlock of blocks) {
    if (!rawBlock || typeof rawBlock !== 'object') continue
    const block = rawBlock as Record<string, unknown>
    const blockType = cleanText(block.blockType)

    if (blockType === 'faq') {
      hasFaqBlock = true
    }

    if (
      cleanText(block.title).length > 0 ||
      cleanText(block.heading).length > 0 ||
      cleanText(block.sectionTitle).length > 0 ||
      cleanText(block.headline).length > 0
    ) {
      blocksWithHeadings += 1
    }

    const introCandidate =
      cleanText(block.subtitle) ||
      cleanText(block.description) ||
      cleanText(block.lead) ||
      cleanText(block.body)
    if (introCandidate.length >= 50) {
      hasDescriptiveIntro = true
    }

    if (
      block.backgroundImage ||
      block.image ||
      block.heroImage ||
      block.desktopImage ||
      (block.appearance &&
        typeof block.appearance === 'object' &&
        (block.appearance as Record<string, unknown>).backgroundImage)
    ) {
      hasVisualMedia = true
    }
  }

  hasStructuredContent = blocks.length >= 2 || blocksWithHeadings >= 1

  return { hasStructuredContent, hasFaqBlock, hasVisualMedia, hasDescriptiveIntro }
}

function countNonEmptyItems(arr: unknown, key: string): number {
  if (!Array.isArray(arr)) return 0
  return arr.filter((item) => {
    if (!item || typeof item !== 'object') return false
    return cleanText((item as Record<string, unknown>)[key]).length >= 5
  }).length
}

function buildResult(
  passedItems: string[],
  totalChecks: number,
  missingItems: string[],
): AuditCheckResult {
  const safeTotal = Math.max(1, totalChecks)
  const clampedPassed = Math.max(0, Math.min(safeTotal, passedItems.length))
  const score = Math.round((clampedPassed / safeTotal) * 100)

  let status: AuditStatus = 'partial'
  let label = 'Parcial'

  if (missingItems.length === 0 && clampedPassed === safeTotal) {
    status = 'ready'
    label = 'Listo'
  } else if (clampedPassed === 0) {
    status = 'missing'
    label = 'Pendiente'
  }

  return {
    status,
    label,
    score,
    passedChecks: clampedPassed,
    totalChecks: safeTotal,
    passedItems,
    missingItems,
  }
}

function auditPageDocument(doc: Record<string, unknown>): DocumentSeoAeoAudit {
  const meta = (doc.meta && typeof doc.meta === 'object'
    ? doc.meta
    : {}) as Record<string, unknown>
  const aeo = (doc.aeo && typeof doc.aeo === 'object'
    ? doc.aeo
    : {}) as Record<string, unknown>

  const slug = cleanText(doc.slug)
  const metaTitle = cleanText(meta.title)
  const pageTitle = cleanText(doc.title)
  const metaDescription = cleanText(meta.description)
  const layoutStats = inspectPageBlocks(doc.layout)

  // --- SEO Checks (4) — alineados con Blog y Prensa ---
  const seoPassed: string[] = []
  const seoMissing: string[] = []

  // 1. Título SEO (meta.title o title de página descriptivo)
  if (metaTitle.length >= 12) {
    seoPassed.push('Título SEO')
  } else if (pageTitle.length >= 12) {
    seoPassed.push('Título de página')
  } else if (metaTitle.length > 0 || pageTitle.length > 0) {
    seoMissing.push('Título SEO muy breve')
  } else {
    seoMissing.push('Falta título SEO')
  }

  // 2. Meta descripción (meta.description — obligatoria para SEO Ready)
  if (!metaDescription) {
    seoMissing.push('Falta meta descripción')
  } else if (metaDescription.length < 50) {
    seoMissing.push('Meta descripción muy breve (< 50 car.)')
  } else if (metaDescription.length > 175) {
    seoMissing.push('Meta descripción extensa (> 175 car.)')
  } else {
    seoPassed.push('Meta descripción')
  }

  // 3. Slug válido
  if (slug && SLUG_REGEX.test(slug)) {
    seoPassed.push('Slug válido')
  } else {
    seoMissing.push('Slug inválido o vacío')
  }

  // 4. Imagen principal (meta.image con alt, o imagen Media ya presente en bloques)
  const metaMedia = inspectMediaField(meta.image)
  if (metaMedia.hasImage) {
    if (metaMedia.missingAlt) {
      seoMissing.push('Falta texto alt en imagen SEO')
    } else {
      seoPassed.push('Imagen OG / SEO')
    }
  } else if (layoutStats.hasVisualMedia) {
    seoPassed.push('Imagen principal (bloques)')
  } else {
    seoMissing.push('Falta imagen principal / OG')
  }

  // --- AEO Checks (3) ---
  const aeoPassed: string[] = []
  const aeoMissing: string[] = []

  // 1. Resumen / respuesta directa AEO (aeo.summary o bajada descriptiva en bloques)
  const aeoSummary = cleanText(aeo.summary)
  if (aeoSummary.length >= 40) {
    aeoPassed.push('Resumen AEO')
  } else if (layoutStats.hasDescriptiveIntro) {
    aeoPassed.push('Bajada descriptiva en bloque')
  } else if (aeoSummary.length > 0) {
    aeoMissing.push('Resumen AEO muy breve')
  } else {
    aeoMissing.push('Falta resumen AEO')
  }

  // 2. Estructura clara de bloques / encabezados
  if (layoutStats.hasStructuredContent) {
    aeoPassed.push('Estructura de bloques')
  } else {
    aeoMissing.push('Falta estructura de bloques/títulos')
  }

  // 3. Puntos clave o Q&A de apoyo AEO
  const takeawaysCount = countNonEmptyItems(aeo.keyTakeaways, 'point')
  const aeoFaqsCount = countNonEmptyItems(aeo.faqs, 'question')
  const targetQuery = cleanText(aeo.targetQuery)
  if (
    takeawaysCount > 0 ||
    aeoFaqsCount > 0 ||
    layoutStats.hasFaqBlock ||
    targetQuery.length >= 10
  ) {
    aeoPassed.push('Puntos clave / Q&A AEO')
  } else {
    aeoMissing.push('Faltan puntos clave o Q&A AEO')
  }

  return {
    collection: 'pages',
    seo: buildResult(seoPassed, 4, seoMissing),
    aeo: buildResult(aeoPassed, 3, aeoMissing),
  }
}

function auditBlogDocument(doc: Record<string, unknown>): DocumentSeoAeoAudit {
  const seo = (doc.seo && typeof doc.seo === 'object'
    ? doc.seo
    : {}) as Record<string, unknown>
  const aeo = (doc.aeo && typeof doc.aeo === 'object'
    ? doc.aeo
    : {}) as Record<string, unknown>

  const title = cleanText(doc.title)
  const excerpt = cleanText(doc.excerpt)
  const slug = cleanText(doc.slug)
  const metaTitle = cleanText(seo.metaTitle) || title
  const metaDescription = cleanText(seo.metaDescription)

  // --- SEO Checks (4) ---
  const seoPassed: string[] = []
  const seoMissing: string[] = []

  // 1. Título / metaTitle descriptivo (seo.metaTitle o title)
  if (metaTitle.length >= 12) {
    seoPassed.push(cleanText(seo.metaTitle) ? 'Título SEO' : 'Título editorial')
  } else {
    seoMissing.push('Falta título SEO descriptivo')
  }

  // 2. Meta descripción (seo.metaDescription)
  if (!metaDescription) {
    seoMissing.push('Falta meta descripción')
  } else if (metaDescription.length < 50) {
    seoMissing.push('Meta descripción muy breve (< 50 car.)')
  } else if (metaDescription.length > 175) {
    seoMissing.push('Meta descripción extensa (> 175 car.)')
  } else {
    seoPassed.push('Meta descripción')
  }

  // 3. Slug válido (slug)
  if (slug && SLUG_REGEX.test(slug)) {
    seoPassed.push('Slug válido')
  } else {
    seoMissing.push('Falta slug válido')
  }

  // 4. Imagen principal (seo.ogImage, coverImage o coverImageUrl)
  const ogMedia = inspectMediaField(seo.ogImage)
  const coverMedia = inspectMediaField(doc.coverImage, doc.coverImageUrl)
  const primaryMedia = ogMedia.hasImage ? ogMedia : coverMedia
  if (!primaryMedia.hasImage) {
    seoMissing.push('Falta imagen principal')
  } else if (primaryMedia.missingAlt) {
    seoMissing.push('Falta texto alt en imagen')
  } else {
    seoPassed.push('Imagen principal')
  }

  // --- AEO Checks (3 criterios diferenciados sin solapamiento) ---
  const aeoPassed: string[] = []
  const aeoMissing: string[] = []

  // 1. Bajada / extracto claro (excerpt)
  const aeoSummary = cleanText(aeo.summary)
  if (excerpt.length >= 50) {
    aeoPassed.push('Extracto editorial')
  } else if (aeoSummary.length >= 40) {
    aeoPassed.push('Resumen directo')
  } else {
    aeoMissing.push('Falta extracto claro')
  }

  // 2. Estructura editorial en contenido Lexical (encabezados H2/H3 o listas)
  const lexical = inspectLexicalStructure(doc.content)
  if (lexical.hasHeadingsOrLists) {
    aeoPassed.push('Estructura H2/H3 o listas')
  } else if (lexical.textLength < 120) {
    aeoMissing.push('Falta desarrollo de contenido')
  } else {
    aeoMissing.push('Faltan encabezados (H2/H3) o listas')
  }

  // 3. Resumen AEO explícito o puntos clave (aeo.summary / aeo.keyTakeaways / aeo.targetQuery)
  const takeawaysCount = countNonEmptyItems(aeo.keyTakeaways, 'point')
  const targetQuery = cleanText(aeo.targetQuery)
  if (aeoSummary.length >= 40 || takeawaysCount > 0 || targetQuery.length >= 10) {
    aeoPassed.push('Resumen / claves AEO')
  } else {
    aeoMissing.push('Falta resumen AEO o puntos clave')
  }

  return {
    collection: 'blog-posts',
    seo: buildResult(seoPassed, 4, seoMissing),
    aeo: buildResult(aeoPassed, 3, aeoMissing),
  }
}

function auditPressDocument(doc: Record<string, unknown>): DocumentSeoAeoAudit {
  const seo = (doc.seo && typeof doc.seo === 'object'
    ? doc.seo
    : {}) as Record<string, unknown>
  const aeo = (doc.aeo && typeof doc.aeo === 'object'
    ? doc.aeo
    : {}) as Record<string, unknown>

  const title = cleanText(doc.title)
  const metaTitle = cleanText(seo.metaTitle) || title
  const metaDescription = cleanText(seo.metaDescription)
  const mediaOutlet = cleanText(doc.mediaOutlet)
  const summary = cleanText(doc.summary)
  const aeoSummary = cleanText(aeo.summary)
  const format = cleanText(doc.format) || 'nota'

  const hasValidExternalLink =
    format === 'video' ? isValidHttpUrl(doc.videoUrl) : isValidHttpUrl(doc.articleUrl)

  // --- SEO Checks (4) ---
  const seoPassed: string[] = []
  const seoMissing: string[] = []

  // 1. Título / metaTitle descriptivo (seo.metaTitle o title)
  if (metaTitle.length >= 12) {
    seoPassed.push(cleanText(seo.metaTitle) ? 'Título SEO' : 'Titular')
  } else {
    seoMissing.push('Falta título SEO descriptivo')
  }

  // 2. Meta descripción (seo.metaDescription)
  if (!metaDescription) {
    seoMissing.push('Falta meta descripción')
  } else if (metaDescription.length < 50) {
    seoMissing.push('Meta descripción muy breve (< 50 car.)')
  } else if (metaDescription.length > 175) {
    seoMissing.push('Meta descripción extensa (> 175 car.)')
  } else {
    seoPassed.push('Meta descripción')
  }

  // 3. URL externa / video válida (articleUrl para nota, videoUrl para video)
  if (hasValidExternalLink) {
    seoPassed.push(format === 'video' ? 'URL de video válida' : 'URL externa válida')
  } else {
    seoMissing.push(
      format === 'video' ? 'Falta URL de video válida' : 'Falta URL externa válida',
    )
  }

  // 4. Imagen / miniatura vinculada (coverImage o coverImageUrl)
  const coverMedia = inspectMediaField(doc.coverImage, doc.coverImageUrl)
  if (!coverMedia.hasImage) {
    seoMissing.push('Falta imagen / miniatura')
  } else if (coverMedia.missingAlt) {
    seoMissing.push('Falta texto alt en miniatura')
  } else {
    seoPassed.push('Imagen / miniatura')
  }

  // --- AEO Checks (4) ---
  const aeoPassed: string[] = []
  const aeoMissing: string[] = []

  // 1. Titular claro (title)
  if (title.length >= 15) {
    aeoPassed.push('Titular claro')
  } else {
    aeoMissing.push('Titular poco descriptivo')
  }

  // 2. Medio / fuente identificado (mediaOutlet)
  if (mediaOutlet.length >= 2) {
    aeoPassed.push('Medio / fuente')
  } else {
    aeoMissing.push('Falta medio / fuente')
  }

  // 3. Extracto / resumen AEO útil (aeo.summary o summary)
  if (aeoSummary.length >= 40 || summary.length >= 50) {
    aeoPassed.push(aeoSummary.length >= 40 ? 'Resumen AEO' : 'Resumen de cobertura')
  } else {
    aeoMissing.push('Falta resumen AEO útil')
  }

  // 4. URL externa válida (target="_blank" en notas / modal en video)
  if (hasValidExternalLink) {
    aeoPassed.push(format === 'video' ? 'Enlace de video' : 'Enlace externo')
  } else {
    aeoMissing.push(
      format === 'video' ? 'Falta enlace de video válido' : 'Falta enlace externo válido',
    )
  }

  return {
    collection: 'press-items',
    seo: buildResult(seoPassed, 4, seoMissing),
    aeo: buildResult(aeoPassed, 4, aeoMissing),
  }
}

export function auditSeoAeoDocument(
  collection: SeoAeoCollectionType,
  doc: Record<string, unknown> | null | undefined,
): DocumentSeoAeoAudit {
  const safeDoc = doc && typeof doc === 'object' ? doc : {}

  switch (collection) {
    case 'pages':
      return auditPageDocument(safeDoc)
    case 'blog-posts':
      return auditBlogDocument(safeDoc)
    case 'press-items':
      return auditPressDocument(safeDoc)
  }
}
