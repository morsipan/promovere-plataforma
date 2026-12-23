import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

/**
 * Conecta las 6 cajas de Partners de la Home a sus LANDINGS PÚBLICAS propias (/partners/...),
 * separadas del catálogo de REPs (/reps/...) y sin redirigir nunca al Portal Trade.
 * Deja Arajet y Coris sin enlace (vacío) mientras sus landings estén en borrador.
 */
const PARTNER_URL_MAP: Record<string, string | null> = {
  'nueva york en tu idioma': '/partners/nueva-york-en-tu-idioma',
  'las vegas en tu idioma': '/partners/las-vegas-en-tu-idioma',
  'grupo lomas': '/partners/lomas-hospitality',
  'lomas hospitality': '/partners/lomas-hospitality',
  'lifestyle vacation resorts': '/partners/lifestyle-holidays',
  'lifestyle holidays': '/partners/lifestyle-holidays',
  'vila gale': '/partners/vila-gale',
  'vila galé': '/partners/vila-gale',
  'sun vista': '/partners/islas-caiman/sunvista',
  sunvista: '/partners/islas-caiman/sunvista',
  arajet: null,
  arjet: null,
  coris: null,
}

function normalizeName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

async function run() {
  const payload = await getPayload({ config })

  const pagesRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  const home = pagesRes?.docs?.[0] as any
  if (!home) {
    console.error('❌ No se encontró página slug="home".')
    process.exit(1)
  }

  const layout: any[] = Array.isArray(home.layout) ? home.layout : []
  let foundPartnersBlock = false
  const results: Array<{ name: string; url: string | null }> = []

  const updatedLayout = layout.map((block: any) => {
    if (block?.blockType !== 'partners') return block
    foundPartnersBlock = true
    const list: any[] = Array.isArray(block.partnersList) ? block.partnersList : []
    const nextList = list.map((item: any) => {
      const key = normalizeName(String(item?.name || ''))
      const mapped = Object.prototype.hasOwnProperty.call(PARTNER_URL_MAP, key)
        ? PARTNER_URL_MAP[key]
        : item?.url ?? null
      results.push({ name: String(item?.name || ''), url: mapped })
      return {
        ...item,
        url: mapped,
      }
    })
    return {
      ...block,
      partnersList: nextList,
    }
  })

  if (!foundPartnersBlock) {
    console.error('❌ No se encontró el bloque partners en Home.')
    process.exit(1)
  }

  await payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      layout: updatedLayout,
    } as any,
    overrideAccess: true,
  })

  console.log('✅ Partners de Home actualizados a /partners/...:')
  for (const r of results) {
    console.log(`  - ${r.name} -> ${r.url || '(sin enlace — pendiente)'}`)
  }
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
