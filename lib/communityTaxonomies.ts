/**
 * Taxonomías oficiales centralizadas para Promociones e Incentivos Trade
 * y etiquetas editoriales del Blog de Promovêre.
 */

export type PromoCategoryValue =
  | 'tarifas_agentes'
  | 'descuento'
  | 'promociones'
  | 'incentivo'

export interface TaxonomyOption<T extends string = string> {
  label: string
  value: T
}

export const PROMO_CATEGORY_OPTIONS: TaxonomyOption<PromoCategoryValue>[] = [
  { label: 'Tarifas de agentes', value: 'tarifas_agentes' },
  { label: 'Descuentos especiales', value: 'descuento' },
  { label: 'Promociones', value: 'promociones' },
  { label: 'Incentivos por ventas', value: 'incentivo' },
]

export const PROMO_TYPE_LABELS: Record<string, string> = {
  tarifas_agentes: 'Tarifas de agentes',
  descuento: 'Descuentos especiales',
  promociones: 'Promociones',
  incentivo: 'Incentivos por ventas',
  // Compatibilidad con registros históricos
  comision: 'Incentivos por ventas',
  fam_trip: 'Promociones',
  early_booking: 'Promociones',
}

export function normalizePromoCategory(raw?: string | null): PromoCategoryValue {
  const val = String(raw || '').trim().toLowerCase()
  if (val === 'tarifas_agentes') return 'tarifas_agentes'
  if (val === 'descuento') return 'descuento'
  if (val === 'incentivo' || val === 'comision') return 'incentivo'
  return 'promociones'
}

export function getPromoCategoryLabel(raw?: string | null): string {
  const val = String(raw || '').trim().toLowerCase()
  return PROMO_TYPE_LABELS[val] || 'Promociones'
}

export type BlogCategoryValue =
  | 'Cada Rep y destino'
  | 'Tips comercial'
  | 'Novedades'
  | 'Guías de ventas'

export const BLOG_CATEGORY_OPTIONS: TaxonomyOption<BlogCategoryValue>[] = [
  { label: 'Cada Rep y destino', value: 'Cada Rep y destino' },
  { label: 'Tips comercial', value: 'Tips comercial' },
  { label: 'Novedades', value: 'Novedades' },
  { label: 'Guías de ventas', value: 'Guías de ventas' },
]

export const BLOG_CATEGORY_VALUES: BlogCategoryValue[] = BLOG_CATEGORY_OPTIONS.map(
  (o) => o.value
)

export function normalizeBlogCategory(raw?: string | null): BlogCategoryValue {
  const clean = String(raw || '').trim()
  const match = BLOG_CATEGORY_VALUES.find(
    (v) => v.toLowerCase() === clean.toLowerCase()
  )
  return match || 'Novedades'
}
