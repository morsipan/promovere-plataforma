export interface CommunityBadgeDefinition {
  key: string
  label: string
  description: string
  svgPath: string
  kind?: 'badge' | 'certification'
}

/**
 * Catálogo oficial de los 7 SVGs de insignias de Comunidad Promovêre.
 * Ubicados en `public/assets/badges/` para servirlos nítidos con `object-contain`.
 */
export const COMMUNITY_BADGE_CATALOG: CommunityBadgeDefinition[] = [
  {
    key: 'elite_partner',
    label: 'Reconocimiento Destacado / Elite Partner',
    description: 'Reconocimiento de estatus y participación destacada en el trade.',
    svgPath: '/assets/badges/estrella.svg',
    kind: 'badge',
  },
  {
    key: 'embajador_comunidad',
    label: 'Participación y Difusión Activa',
    description: 'Participación frecuente y difusión activa dentro de Comunidad.',
    svgPath: '/assets/badges/megafono.svg',
    kind: 'badge',
  },
  {
    key: 'amante_encuestas',
    label: 'Amante de las Encuestas',
    description: 'Se desbloquea automáticamente al completar 5 encuestas de la comunidad.',
    svgPath: '/assets/badges/check.svg',
    kind: 'badge',
  },
  {
    key: 'top_learner',
    label: 'Capacitaciones Completadas / Top Learner',
    description: 'Se obtiene al completar capacitaciones en cápsulas y webinars.',
    svgPath: '/assets/badges/birrete.svg',
    kind: 'badge',
  },
  {
    key: 'promo_select',
    label: 'Campañas y Promo Select',
    description: 'Participación en campañas y promociones destacadas del portal.',
    svgPath: '/assets/badges/tag.svg',
    kind: 'badge',
  },
  {
    key: 'experto_caribe_mexicano',
    label: 'Experto en Caribe Mexicano',
    description: 'Otorgada al aprobar la capacitación en cápsulas de Caribe Mexicano.',
    svgPath: '/assets/badges/experto-caribe-mexicano.svg',
    kind: 'certification',
  },
  {
    key: 'experto_atelier_hoteles',
    label: 'Experto en Atelier de Hoteles',
    description: 'Otorgada al aprobar la capacitación en cápsulas de Atelier de Hoteles.',
    svgPath: '/assets/badges/experto-atelier-hoteles.svg',
    kind: 'certification',
  },
]

export const BADGE_SVG_MAP: Record<string, string> = {
  elite_partner: '/assets/badges/estrella.svg',
  embajador_comunidad: '/assets/badges/megafono.svg',
  amante_encuestas: '/assets/badges/check.svg',
  top_learner: '/assets/badges/birrete.svg',
  promo_select: '/assets/badges/tag.svg',
  experto_caribe_mexicano: '/assets/badges/experto-caribe-mexicano.svg',
  experto_atelier_hoteles: '/assets/badges/experto-atelier-hoteles.svg',
}

export function getBadgeSvgPath(badgeKey: string): string {
  const normalized = (badgeKey || '').trim().toLowerCase()
  if (BADGE_SVG_MAP[normalized]) return BADGE_SVG_MAP[normalized]
  if (normalized.includes('caribe')) return '/assets/badges/experto-caribe-mexicano.svg'
  if (normalized.includes('atelier')) return '/assets/badges/experto-atelier-hoteles.svg'
  if (normalized.startsWith('experto_')) return '/assets/badges/birrete.svg'
  return '/assets/badges/estrella.svg'
}
