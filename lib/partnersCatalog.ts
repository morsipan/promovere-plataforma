import { partnersContent } from '@/data/content'
import { getMediaUrl } from '@/lib/media'
import { slugifyBrand } from '@/lib/brands'

export interface PartnerCampaignItem {
  slug: string
  name: string
  category: string
  description: string
  initials: string
  logoUrl: string
  externalUrl: string
  sourceType: 'partner' | 'representation'
  linkedRepSlug: string | null
  cmsPartnerSlug: string | null
  matchKeywords: string[]
}

const PARTNER_KEYWORDS_MAP: Record<string, string[]> = {
  'grupo-lomas': ['lomas', 'grupo lomas', 'bluma', 'palafitos', 'generations', 'el dorado'],
  'lifestyle-vacation-resorts': ['lifestyle', 'puerto plata', 'vacation resorts'],
  'vila-gale': ['vila gale', 'vila galé'],
  'las-vegas-en-tu-idioma': ['las vegas', 'lveti'],
  'nueva-york-en-tu-idioma': ['nueva york', 'new york', 'nyeti'],
  'sun-vista': ['sun vista', 'sunvista', 'islas caiman', 'islas caimán', 'caiman'],
  coris: ['coris'],
  arajet: ['arajet'],
  doppler: ['doppler'],
}

const PARTNER_TO_REP_SLUG: Record<string, string> = {
  'sun-vista': 'islas-caiman',
  'grupo-lomas': 'caribe-mexicano',
}

/**
 * Mapeo entre el slug público de partners en la Home y el registro editable
 * dentro de la colección `representations` (con `isPublished: false` para no
 * alterar la grilla validada de las 8 REPs oficiales).
 */
export const PARTNER_TO_CMS_SLUG: Record<string, string> = {
  'grupo-lomas': 'lomas-hospitality',
  'lomas-hospitality': 'lomas-hospitality',
  'lifestyle-vacation-resorts': 'lifestyle-holidays',
  'lifestyle-holidays': 'lifestyle-holidays',
  'vila-gale': 'vila-gale',
  'las-vegas-en-tu-idioma': 'las-vegas-en-tu-idioma',
  'nueva-york-en-tu-idioma': 'nueva-york-en-tu-idioma',
  'sun-vista': 'sunvista',
  sunvista: 'sunvista',
  arajet: 'arajet',
  coris: 'coris',
}

function buildInitials(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'PR'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function buildKeywords(name: string, slug: string): string[] {
  const mapped = PARTNER_KEYWORDS_MAP[slug] || []
  const normalizedName = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
  return Array.from(new Set([normalizedName, slug.replace(/-/g, ' '), ...mapped].filter(Boolean)))
}

export function normalizeForMatch(value?: string | null): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function matchesPartnerKeywords(
  partner: PartnerCampaignItem,
  candidateTexts: Array<string | null | undefined>
): boolean {
  const haystack = candidateTexts.map((t) => normalizeForMatch(t)).filter(Boolean).join(' ')
  if (!haystack) return false
  return partner.matchKeywords.some((kw) => {
    const normKw = normalizeForMatch(kw)
    return normKw.length >= 4 && haystack.includes(normKw)
  })
}

/**
 * Obtiene el catálogo real de Partners / Campañas desde el bloque `partners` de la Home
 * en Payload CMS (con respaldo a `partnersContent` en `data/content.ts`), reutilizando
 * exclusivamente logos subidos en `Media` sin inventar tarifas ni precios.
 */
export async function getPartnersCampaignCatalog(payload: any): Promise<PartnerCampaignItem[]> {
  const items: PartnerCampaignItem[] = []
  const seenSlugs = new Set<string>()

  try {
    const homeRes = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'home' } },
      depth: 2,
      limit: 1,
      overrideAccess: true,
    })
    const homeDoc = homeRes?.docs?.[0] as any
    const layout: any[] = Array.isArray(homeDoc?.layout) ? homeDoc.layout : []
    const partnersBlock = layout.find(
      (b: any) => b?.blockType === 'partners' || b?.blockType === 'campaigns'
    )
    const partnersList: any[] = Array.isArray(partnersBlock?.partnersList)
      ? partnersBlock.partnersList
      : []

    for (const raw of partnersList) {
      const name = String(raw?.name || '').trim()
      if (!name) continue
      const slug = slugifyBrand(name)
      if (!slug || seenSlugs.has(slug)) continue
      seenSlugs.add(slug)

      const logoUrl = getMediaUrl(raw?.logo, typeof raw?.logoUrl === 'string' ? raw.logoUrl : '')
      items.push({
        slug,
        name,
        category: String(raw?.category || 'Campaña Partner').trim(),
        description: String(raw?.description || '').trim(),
        initials: String(raw?.initials || buildInitials(name)).trim().toUpperCase(),
        logoUrl,
        externalUrl: typeof raw?.url === 'string' ? raw.url.trim() : '',
        sourceType: 'partner',
        linkedRepSlug: PARTNER_TO_REP_SLUG[slug] || null,
        cmsPartnerSlug: PARTNER_TO_CMS_SLUG[slug] || null,
        matchKeywords: buildKeywords(name, slug),
      })
    }
  } catch (err) {
    console.warn('[partnersCatalog] Error consultando bloque partners de Home:', err)
  }

  // Fallback a los partners reales de data/content.ts si el bloque CMS aún estuviera vacío
  if (items.length === 0) {
    for (const raw of partnersContent.partners) {
      const slug = slugifyBrand(raw.name)
      if (!slug || seenSlugs.has(slug)) continue
      seenSlugs.add(slug)
      items.push({
        slug,
        name: raw.name,
        category: raw.category,
        description: raw.description,
        initials: raw.initials || buildInitials(raw.name),
        logoUrl: '',
        externalUrl: '',
        sourceType: 'partner',
        linkedRepSlug: PARTNER_TO_REP_SLUG[slug] || null,
        cmsPartnerSlug: PARTNER_TO_CMS_SLUG[slug] || null,
        matchKeywords: buildKeywords(raw.name, slug),
      })
    }
  }

  return items
}
