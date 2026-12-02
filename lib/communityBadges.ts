export interface CommunityBadgeDefinition {
  key: string
  label: string
  description: string
  svgPath: string
}

/**
 * Catálogo oficial de los 5 SVGs de insignias de Comunidad Promovêre.
 * Ubicados en `public/assets/badges/` para servirlos nítidos y sin recortes.
 */
export const COMMUNITY_BADGE_CATALOG: CommunityBadgeDefinition[] = [
  {
    key: 'amante_encuestas',
    label: 'Amante de las Encuestas',
    description: 'Se desbloquea al responder 5 encuestas activas de la comunidad.',
    svgPath: '/assets/badges/check.svg',
  },
  {
    key: 'top_learner',
    label: 'Especialista Certificado',
    description: 'Se obtiene al completar capacitaciones en cápsulas y webinars.',
    svgPath: '/assets/badges/birrete.svg',
  },
  {
    key: 'elite_partner',
    label: 'Agencia Elite',
    description: 'Reconocimiento de estatus y participación destacada en el trade.',
    svgPath: '/assets/badges/estrella.svg',
  },
  {
    key: 'embajador_comunidad',
    label: 'Embajador Activo',
    description: 'Participación frecuente y difusión activa dentro de Comunidad.',
    svgPath: '/assets/badges/megafono.svg',
  },
  {
    key: 'promo_select',
    label: 'Promo Select Oficial',
    description: 'Participación en campañas y promociones destacadas del portal.',
    svgPath: '/assets/badges/tag.svg',
  },
]

export const BADGE_SVG_MAP: Record<string, string> = {
  amante_encuestas: '/assets/badges/check.svg',
  top_learner: '/assets/badges/birrete.svg',
  elite_partner: '/assets/badges/estrella.svg',
  embajador_comunidad: '/assets/badges/megafono.svg',
  promo_select: '/assets/badges/tag.svg',
}

export function getBadgeSvgPath(badgeKey: string): string {
  if (BADGE_SVG_MAP[badgeKey]) return BADGE_SVG_MAP[badgeKey]
  if (badgeKey.startsWith('experto_')) return '/assets/badges/birrete.svg'
  return '/assets/badges/estrella.svg'
}
