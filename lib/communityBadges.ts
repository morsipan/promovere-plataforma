export interface CommunityBadgeDefinition {
  key: string
  label: string
  description: string
  svgPath: string
  kind?: 'badge' | 'certification'
}

export interface CommunityBadgeDetails {
  pointsValue: number
  pointsLabel: string
  howToEarn: string
  advantages: string[]
}

export interface BadgeScoringContext {
  pollPoints?: number
  trainingCompletionPoints?: number
  frequencyVisitPoints?: number
  pollBadgeThreshold?: number
  pollBadgeBonusPoints?: number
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

/**
 * Devuelve el detalle estructurado (puntos, cómo lograrla y ventajas) de cada insignia,
 * listo para lectura en modal informativo y futura edición directa desde /admin.
 */
export function getBadgeDetails(
  badgeKey: string,
  opts?: {
    bonusPoints?: number
    threshold?: number
    description?: string
    scoring?: BadgeScoringContext
  },
): CommunityBadgeDetails {
  const key = (badgeKey || '').trim().toLowerCase()
  const pollPts = opts?.scoring?.pollPoints ?? 25
  const pollThreshold = opts?.threshold || opts?.scoring?.pollBadgeThreshold || 5
  const pollBonus = opts?.bonusPoints || opts?.scoring?.pollBadgeBonusPoints || 50
  const trainingPts = opts?.bonusPoints || opts?.scoring?.trainingCompletionPoints || 50
  const freqPts = opts?.scoring?.frequencyVisitPoints ?? 15

  if (key === 'amante_encuestas') {
    return {
      pointsValue: pollBonus,
      pointsLabel: `+${pollBonus} pts bono (+${pollPts} pts/encuesta)`,
      howToEarn: `Respondé ${pollThreshold} encuestas activas desde el botón "Hacer encuestas" en tu panel de Comunidad. Cada respuesta suma +${pollPts} pts y al completar ${pollThreshold} se desbloquea automáticamente.`,
      advantages: [
        'Exhibición permanente de la insignia junto a tu saludo en el encabezado de Comunidad.',
        'Tus respuestas personalizan las recomendaciones de marcas, capacitaciones y contenidos del portal.',
        'Bono adicional de puntaje que impulsa tu nivel dentro de la Comunidad Trade.',
      ],
    }
  }

  if (key === 'experto_caribe_mexicano') {
    return {
      pointsValue: trainingPts,
      pointsLabel: `+${trainingPts} pts al aprobar`,
      howToEarn:
        'Completá las cápsulas cortas on-demand de Caribe Mexicano en /comunidad/dashboard y aprobá el mini-test de cierre de 4 preguntas.',
      advantages: [
        'Certificación visible como Especialista en Caribe Mexicano en tu encabezado y perfil profesional.',
        'Distinción oficial frente a operadores, marcas representadas y equipo comercial de Promovêre.',
        'Prioridad de consideración en futuras acciones, capacitaciones avanzadas y fam tours del destino.',
      ],
    }
  }

  if (key === 'experto_atelier_hoteles') {
    return {
      pointsValue: trainingPts,
      pointsLabel: `+${trainingPts} pts al aprobar`,
      howToEarn:
        'Recorré las cápsulas cortas on-demand de Atelier de Hoteles y aprobá el mini-test de cierre de 4 preguntas sobre su propuesta de Hospitalidad Hecha a Mano.',
      advantages: [
        'Certificación visible como Especialista en Atelier de Hoteles junto a tu saludo en Comunidad.',
        'Respaldo formativo para presentar argumentos diferenciales de lujo all-inclusive a tus pasajeros.',
        'Visibilidad destacada ante el equipo comercial y acciones especiales de la cadena.',
      ],
    }
  }

  if (key === 'top_learner') {
    return {
      pointsValue: trainingPts,
      pointsLabel: `+${trainingPts} pts por capacitación`,
      howToEarn:
        'Aprobá capacitaciones en cápsulas on-demand y participá en webinars exclusivos para consolidar tu formación en el portfolio de marcas representadas.',
      advantages: [
        'Reconocimiento como profesional capacitado y actualizado en el encabezado del portal.',
        'Acumulación acelerada de puntos en cada cápsula y mini-test superado.',
        'Acceso destacado a novedades formativas y próximas certificaciones de marcas.',
      ],
    }
  }

  if (key === 'elite_partner') {
    return {
      pointsValue: opts?.bonusPoints || 50,
      pointsLabel: opts?.bonusPoints ? `+${opts.bonusPoints} pts` : 'Reconocimiento Destacado',
      howToEarn:
        opts?.description ||
        'Se otorga a agencias y operadores con trayectoria destacada, constancia en capacitaciones y participación sostenida en Comunidad Promovêre.',
      advantages: [
        'Distinción visual de estatus Agencia Elite junto a tu saludo en el dashboard.',
        'Reconocimiento diferencial frente a marcas representadas y el equipo comercial de Promovêre.',
        'Visibilidad prioritaria en invitaciones a encuentros presenciales y acciones especiales del trade.',
      ],
    }
  }

  if (key === 'embajador_comunidad') {
    return {
      pointsValue: freqPts,
      pointsLabel: `+${freqPts} pts por participación`,
      howToEarn:
        opts?.description ||
        'Mantené participación frecuente en Comunidad: asistí a eventos/webinars, utilizá las herramientas con IA y compartí piezas oficiales de las marcas.',
      advantages: [
        'Exhibición de la insignia de Embajador Activo en tu panel y perfil.',
        'Suma constante de puntos por frecuencia y participación en eventos del sector.',
        'Mayor presencia en dinámicas, sorteos e iniciativas colaborativas de Comunidad.',
      ],
    }
  }

  if (key === 'promo_select') {
    return {
      pointsValue: opts?.bonusPoints || 25,
      pointsLabel: opts?.bonusPoints ? `+${opts.bonusPoints} pts` : 'Insignia Promo Select',
      howToEarn:
        opts?.description ||
        'Participá activamente en campañas vigentes, enlaces de Promo Select y acciones comerciales destacadas dentro de Comunidad Promovêre.',
      advantages: [
        'Identificación oficial Promo Select en tu encabezado y perfil del portal Trade.',
        'Acceso ágil a campañas activas, piezas listas para difundir y materiales de marca.',
        'Reconocimiento como referente comercial en las campañas del portfolio.',
      ],
    }
  }

  return {
    pointsValue: opts?.bonusPoints || trainingPts,
    pointsLabel: opts?.bonusPoints ? `+${opts.bonusPoints} pts` : `+${trainingPts} pts`,
    howToEarn:
      opts?.description ||
      'Completá el objetivo o capacitación asociada a esta insignia dentro del portal Comunidad Promovêre.',
    advantages: [
      'Exhibición de la insignia junto a tu saludo en el encabezado de /comunidad/dashboard.',
      'Reconocimiento profesional visible dentro de tu medallero de logros en Comunidad.',
      'Suma puntos a tu perfil para destacar tu participación en el trade.',
    ],
  }
}
