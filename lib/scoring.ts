import type { Payload } from 'payload'
import { getMediaUrl } from './media'
import { COMMUNITY_BADGE_CATALOG, getBadgeSvgPath } from './communityBadges'

export interface ResolvedCommunityBadge {
  key: string
  label: string
  description: string
  imageUrl: string
  ruleType?: string
  threshold?: number
  bonusPoints?: number
  isActive: boolean
}

export const VALID_USER_INTERESTS = new Set([
  'caribe',
  'brasil',
  'europa',
  'usa',
  'lujo',
  'all_inclusive',
  'solo_adultos',
  'familiar',
  'grupos_bodas',
  'cruceros_circuitos',
])

export interface ScoringRulesConfig {
  pollPoints: number
  trainingCompletionPoints: number
  capsuleWatchPoints: number
  eventParticipationPoints: number
  toolOrDownloadPoints: number
  dailyToolPointsCap: number
  frequencyVisitPoints: number
  gestorContentUploadPoints: number
  trainingPassPercent: number
  pollBadgeThreshold: number
  pollBadgeName: string
  pollBadgeBonusPoints: number
  badgesCatalog: ResolvedCommunityBadge[]
}

const DEFAULT_RESOLVED_BADGES: ResolvedCommunityBadge[] = COMMUNITY_BADGE_CATALOG.map((b) => ({
  key: b.key,
  label: b.label,
  description: b.description,
  imageUrl: b.svgPath,
  isActive: true,
}))

export const DEFAULT_SCORING_RULES: ScoringRulesConfig = {
  pollPoints: 25,
  trainingCompletionPoints: 50,
  capsuleWatchPoints: 10,
  eventParticipationPoints: 15,
  toolOrDownloadPoints: 5,
  dailyToolPointsCap: 25,
  frequencyVisitPoints: 15,
  gestorContentUploadPoints: 15,
  trainingPassPercent: 75,
  pollBadgeThreshold: 5,
  pollBadgeName: 'Amante de las Encuestas',
  pollBadgeBonusPoints: 50,
  badgesCatalog: DEFAULT_RESOLVED_BADGES,
}

function numOrDefault(val: unknown, fallback: number, min = 0): number {
  if (typeof val === 'number' && Number.isFinite(val) && val >= min) {
    return Math.round(val)
  }
  return fallback
}

/**
 * Lee las reglas editables del Global `scoring-settings` en /admin con respaldo seguro.
 */
export async function getScoringRules(payload: Payload): Promise<ScoringRulesConfig> {
  try {
    const doc = (await payload.findGlobal({
      slug: 'scoring-settings' as any,
      depth: 1,
      overrideAccess: true,
    })) as any

    if (!doc) return { ...DEFAULT_SCORING_RULES }

    const rawCatalog: any[] = Array.isArray(doc.badgesCatalog) ? doc.badgesCatalog : []
    const resolvedCatalog: ResolvedCommunityBadge[] =
      rawCatalog.length > 0
        ? rawCatalog
            .filter((b) => b && b.isActive !== false && typeof b.key === 'string' && b.key.trim())
            .map((b) => {
              const key = b.key.trim()
              const fallback =
                (typeof b.fallbackSvgPath === 'string' && b.fallbackSvgPath.trim()) ||
                getBadgeSvgPath(key)
              return {
                key,
                label: (typeof b.label === 'string' && b.label.trim()) || key,
                description: typeof b.description === 'string' ? b.description.trim() : '',
                imageUrl: getMediaUrl(b.badgeImage, fallback) || fallback,
                ruleType: typeof b.ruleType === 'string' ? b.ruleType : 'manual',
                threshold: typeof b.threshold === 'number' ? b.threshold : undefined,
                bonusPoints: typeof b.bonusPoints === 'number' ? b.bonusPoints : 0,
                isActive: b.isActive !== false,
              }
            })
        : DEFAULT_RESOLVED_BADGES

    return {
      pollPoints: numOrDefault(doc.pollPoints, DEFAULT_SCORING_RULES.pollPoints),
      trainingCompletionPoints: numOrDefault(
        doc.trainingCompletionPoints,
        DEFAULT_SCORING_RULES.trainingCompletionPoints,
      ),
      capsuleWatchPoints: numOrDefault(
        doc.capsuleWatchPoints,
        DEFAULT_SCORING_RULES.capsuleWatchPoints,
      ),
      eventParticipationPoints: numOrDefault(
        doc.eventParticipationPoints,
        DEFAULT_SCORING_RULES.eventParticipationPoints,
      ),
      toolOrDownloadPoints: numOrDefault(
        doc.toolOrDownloadPoints,
        DEFAULT_SCORING_RULES.toolOrDownloadPoints,
      ),
      dailyToolPointsCap: numOrDefault(
        doc.dailyToolPointsCap,
        DEFAULT_SCORING_RULES.dailyToolPointsCap,
      ),
      frequencyVisitPoints: numOrDefault(
        doc.frequencyVisitPoints,
        DEFAULT_SCORING_RULES.frequencyVisitPoints,
      ),
      gestorContentUploadPoints: numOrDefault(
        doc.gestorContentUploadPoints,
        DEFAULT_SCORING_RULES.gestorContentUploadPoints,
      ),
      trainingPassPercent: Math.min(
        100,
        Math.max(50, numOrDefault(doc.trainingPassPercent, DEFAULT_SCORING_RULES.trainingPassPercent, 50)),
      ),
      pollBadgeThreshold: numOrDefault(
        doc.pollBadgeThreshold,
        DEFAULT_SCORING_RULES.pollBadgeThreshold,
        1,
      ),
      pollBadgeName:
        typeof doc.pollBadgeName === 'string' && doc.pollBadgeName.trim()
          ? doc.pollBadgeName.trim()
          : DEFAULT_SCORING_RULES.pollBadgeName,
      pollBadgeBonusPoints: numOrDefault(
        doc.pollBadgeBonusPoints,
        DEFAULT_SCORING_RULES.pollBadgeBonusPoints,
      ),
      badgesCatalog: resolvedCatalog,
    }
  } catch {
    return { ...DEFAULT_SCORING_RULES }
  }
}

export function getTodayIsoArg(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export async function awardUserPoints(params: {
  payload: Payload
  userId: string | number
  points: number
  kind: 'poll' | 'event' | 'tool_or_download' | 'training' | 'capsule' | 'frequency' | 'gestor_upload'
  interestTagToAdd?: string | null
  dailyCapOverride?: number
}): Promise<{
  awarded: number
  totalPoints: number
  dailyCapReached: boolean
  interestAdded: boolean
}> {
  const { payload, userId, points, kind, interestTagToAdd, dailyCapOverride } = params

  try {
    const [userDoc, rules] = await Promise.all([
      payload.findByID({
        collection: 'users',
        id: userId,
        depth: 0,
        overrideAccess: true,
      }) as Promise<any>,
      kind === 'tool_or_download' && dailyCapOverride === undefined
        ? getScoringRules(payload)
        : Promise.resolve(DEFAULT_SCORING_RULES),
    ])

    if (!userDoc) {
      return { awarded: 0, totalPoints: 0, dailyCapReached: false, interestAdded: false }
    }

    const currentPoints =
      typeof userDoc.scoringPoints === 'number' && Number.isFinite(userDoc.scoringPoints)
        ? userDoc.scoringPoints
        : 0

    // Regla de negocio: el rol "gestor" NO suma puntos de consumo (encuestas, microcápsulas,
    // inscripciones a eventos ni uso/descarga de herramientas). Solo suma por carga de material.
    const userRole = String(userDoc.role || '').toLowerCase()
    if (userRole === 'gestor' && kind !== 'gestor_upload') {
      return {
        awarded: 0,
        totalPoints: currentPoints,
        dailyCapReached: false,
        interestAdded: false,
      }
    }

    let awarded = Math.max(0, Math.round(points))
    let dailyCapReached = false
    const today = getTodayIsoArg()

    const updateData: Record<string, any> = {}

    if (kind === 'tool_or_download') {
      const dailyCap = dailyCapOverride ?? rules.dailyToolPointsCap
      const usedToday =
        userDoc.lastToolPointsDate === today && typeof userDoc.dailyToolPointsCount === 'number'
          ? userDoc.dailyToolPointsCount
          : 0

      if (usedToday >= dailyCap) {
        awarded = 0
        dailyCapReached = true
      } else {
        const remainingCap = dailyCap - usedToday
        awarded = Math.min(awarded, remainingCap)
        updateData.dailyToolPointsCount = usedToday + awarded
        updateData.lastToolPointsDate = today
      }
    }

    let interestAdded = false
    if (interestTagToAdd && VALID_USER_INTERESTS.has(interestTagToAdd)) {
      const currentInterests: string[] = Array.isArray(userDoc.interests)
        ? userDoc.interests.filter((x: unknown): x is string => typeof x === 'string')
        : []
      if (!currentInterests.includes(interestTagToAdd)) {
        updateData.interests = [...currentInterests, interestTagToAdd]
        interestAdded = true
      }
    }

    const totalPoints = currentPoints + awarded
    if (awarded > 0) {
      updateData.scoringPoints = totalPoints
    }

    if (Object.keys(updateData).length > 0) {
      await payload.update({
        collection: 'users',
        id: userId,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: updateData,
      })
    }

    return {
      awarded,
      totalPoints,
      dailyCapReached,
      interestAdded,
    }
  } catch (err) {
    console.error('[scoring] Error otorgando puntos de scoring:', err)
    return { awarded: 0, totalPoints: 0, dailyCapReached: false, interestAdded: false }
  }
}
