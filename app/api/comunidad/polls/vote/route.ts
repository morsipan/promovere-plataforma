import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { awardUserPoints } from '@/lib/scoring'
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

    const pointsReward =
      typeof pollDoc.pointsReward === 'number' && pollDoc.pointsReward >= 0
        ? pollDoc.pointsReward
        : 25

    const scoring = await awardUserPoints({
      payload,
      userId: user.id,
      points: pointsReward,
      kind: 'poll',
      interestTagToAdd: pollDoc.categoryTag || null,
    })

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
        pointsAwarded: scoring.awarded,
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
      totalPoints: scoring.totalPoints,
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
