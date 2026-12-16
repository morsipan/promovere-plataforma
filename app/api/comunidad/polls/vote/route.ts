import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { awardUserPoints, getScoringRules } from '@/lib/scoring'
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer'

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión en Comunidad para votar.' },
        { status: 401 },
      )
    }

    const body = await request.json().catch(() => null)
    const pollId = body?.pollId
    const optionIndex = typeof body?.optionIndex === 'number' ? body.optionIndex : -1

    if (!pollId || optionIndex < 0) {
      return NextResponse.json(
        { error: 'Faltan datos de la encuesta o la opción seleccionada.' },
        { status: 400 },
      )
    }

    const pollDoc = (await payload
      .findByID({
        collection: 'community-polls' as any,
        id: pollId,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null)) as any

    if (!pollDoc) {
      return NextResponse.json({ error: 'Encuesta no encontrada.' }, { status: 404 })
    }

    if (!pollDoc.isActive) {
      return NextResponse.json({ error: 'Esta encuesta ya no está activa.' }, { status: 400 })
    }

    if (pollDoc.expiresAt && new Date(pollDoc.expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Esta encuesta ya finalizó.' }, { status: 400 })
    }

    const options: Array<{ id?: string; label: string; votesCount?: number }> = Array.isArray(
      pollDoc.options,
    )
      ? pollDoc.options
      : []

    if (optionIndex >= options.length) {
      return NextResponse.json({ error: 'Opción de respuesta inválida.' }, { status: 400 })
    }

    const votedUsers: Record<string, number> =
      pollDoc.votedUsers && typeof pollDoc.votedUsers === 'object' && !Array.isArray(pollDoc.votedUsers)
        ? { ...pollDoc.votedUsers }
        : {}

    const userKey = String(user.id)
    if (typeof votedUsers[userKey] === 'number') {
      return NextResponse.json(
        { error: 'Ya registraste tu voto en esta encuesta.', alreadyVoted: true },
        { status: 409 },
      )
    }

    const updatedOptions = options.map((opt, idx) => ({
      ...opt,
      votesCount: (typeof opt.votesCount === 'number' ? opt.votesCount : 0) + (idx === optionIndex ? 1 : 0),
    }))

    votedUsers[userKey] = optionIndex

    await payload.update({
      collection: 'community-polls' as any,
      id: pollDoc.id,
      overrideAccess: true,
      data: {
        options: updatedOptions,
        votedUsers,
      } as any,
    })

    const scoringRules = await getScoringRules(payload)

    const pointsReward =
      typeof pollDoc.pointsReward === 'number' && pollDoc.pointsReward >= 0
        ? pollDoc.pointsReward
        : scoringRules.pollPoints

    const scoring = await awardUserPoints({
      payload,
      userId: user.id,
      points: pointsReward,
      kind: 'poll',
      interestTagToAdd: pollDoc.categoryTag || null,
    })

    // Actualizar completedPollsCount y desbloquear insignia según umbral editable en ScoringSettings
    let completedPollsCount = 1
    let badgeUnlocked: string | null = null
    let badgeBonusPoints = 0
    let finalTotalPoints = scoring.totalPoints
    let finalBadges: string[] = []

    try {
      const freshUser = (await payload.findByID({
        collection: 'users',
        id: user.id,
        depth: 0,
        overrideAccess: true,
      })) as any

      const prevCount =
        typeof freshUser?.completedPollsCount === 'number' && freshUser.completedPollsCount >= 0
          ? freshUser.completedPollsCount
          : 0
      completedPollsCount = prevCount + 1

      const currentBadges: string[] = Array.isArray(freshUser?.badges)
        ? freshUser.badges.filter((b: unknown): b is string => typeof b === 'string')
        : []
      finalBadges = [...currentBadges]

      const userUpdate: Record<string, any> = {
        completedPollsCount,
      }

      const isGestorRole = String(freshUser?.role || '').toLowerCase() === 'gestor'

      if (
        !isGestorRole &&
        completedPollsCount >= scoringRules.pollBadgeThreshold &&
        !currentBadges.includes('amante_encuestas')
      ) {
        badgeUnlocked = 'amante_encuestas'
        badgeBonusPoints = scoringRules.pollBadgeBonusPoints
        finalBadges = [...currentBadges, 'amante_encuestas']
        const currentScore =
          typeof freshUser?.scoringPoints === 'number' ? freshUser.scoringPoints : scoring.totalPoints
        finalTotalPoints = currentScore + badgeBonusPoints
        userUpdate.badges = finalBadges
        userUpdate.scoringPoints = finalTotalPoints
      } else {
        finalTotalPoints =
          typeof freshUser?.scoringPoints === 'number' ? freshUser.scoringPoints : scoring.totalPoints
      }

      await payload.update({
        collection: 'users',
        id: user.id,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: userUpdate,
      })
    } catch (err) {
      console.error('[POST /api/comunidad/polls/vote] Error actualizando completedPollsCount/badge:', err)
    }

    void recordAnalyticsEventServer({
      eventType: 'conversion',
      path: '/comunidad/dashboard',
      label: 'encuesta:voto',
      section: 'encuestas_comunidad',
      device: inferDeviceFromUserAgent(request.headers.get('user-agent')),
      userId: user.id,
      metadata: {
        pollId: String(pollDoc.id),
        categoryTag: pollDoc.categoryTag || '',
        selectedOption: updatedOptions[optionIndex]?.label || '',
        pointsAwarded: scoring.awarded + badgeBonusPoints,
        completedPollsCount,
        badgeUnlocked: badgeUnlocked || '',
      },
    })

    const totalVotes = updatedOptions.reduce((sum, o) => sum + (o.votesCount || 0), 0)

    return NextResponse.json({
      ok: true,
      pollId: pollDoc.id,
      selectedOptionIndex: optionIndex,
      options: updatedOptions.map((o) => ({
        label: o.label,
        votesCount: o.votesCount || 0,
      })),
      totalVotes,
      pointsAwarded: scoring.awarded,
      badgeBonusPoints,
      badgeUnlocked,
      completedPollsCount,
      userBadges: finalBadges,
      totalPoints: finalTotalPoints,
      interestAdded: scoring.interestAdded ? pollDoc.categoryTag : null,
    })
  } catch (err) {
    console.error('[POST /api/comunidad/polls/vote] Error:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error al registrar tu voto.' },
      { status: 500 },
    )
  }
}
