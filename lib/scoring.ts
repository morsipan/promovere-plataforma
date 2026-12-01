import type { Payload } from 'payload'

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

// Tope diario de puntos por descargas / uso de herramientas (5 acciones x 5 pts = 25 pts/día)
const DAILY_TOOL_POINTS_CAP = 25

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
  kind: 'poll' | 'event' | 'tool_or_download'
  interestTagToAdd?: string | null
}): Promise<{
  awarded: number
  totalPoints: number
  dailyCapReached: boolean
  interestAdded: boolean
}> {
  const { payload, userId, points, kind, interestTagToAdd } = params

  try {
    const userDoc = (await payload.findByID({
      collection: 'users',
      id: userId,
      depth: 0,
      overrideAccess: true,
    })) as any

    if (!userDoc) {
      return { awarded: 0, totalPoints: 0, dailyCapReached: false, interestAdded: false }
    }

    const currentPoints =
      typeof userDoc.scoringPoints === 'number' && Number.isFinite(userDoc.scoringPoints)
        ? userDoc.scoringPoints
        : 0

    let awarded = Math.max(0, Math.round(points))
    let dailyCapReached = false
    const today = getTodayIsoArg()

    const updateData: Record<string, any> = {}

    if (kind === 'tool_or_download') {
      const usedToday =
        userDoc.lastToolPointsDate === today && typeof userDoc.dailyToolPointsCount === 'number'
          ? userDoc.dailyToolPointsCount
          : 0

      if (usedToday >= DAILY_TOOL_POINTS_CAP) {
        awarded = 0
        dailyCapReached = true
      } else {
        const remainingCap = DAILY_TOOL_POINTS_CAP - usedToday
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
