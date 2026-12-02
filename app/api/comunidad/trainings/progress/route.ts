import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { awardUserPoints, getScoringRules } from '@/lib/scoring'

interface UserTrainingProgressEntry {
  completedCapsules: number[]
  quizPassed: boolean
  quizScore?: number
  completedAt?: string
}

interface EarnedCertificationItem {
  key: string
  label: string
  brand?: string
  earnedAt: string
}

function slugifyBadgeKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión en Comunidad para guardar tu progreso.' },
        { status: 401 },
      )
    }

    const body = await request.json().catch(() => null)
    const action = body?.action as 'complete_capsule' | 'submit_quiz' | undefined
    const trainingId = body?.trainingId

    if (!action || !trainingId) {
      return NextResponse.json(
        { error: 'Faltan parámetros de capacitación o acción.' },
        { status: 400 },
      )
    }

    const [trainingDoc, userDoc, scoringRules] = await Promise.all([
      payload
        .findByID({
          collection: 'community-trainings' as any,
          id: trainingId,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null) as Promise<any>,
      payload
        .findByID({
          collection: 'users',
          id: user.id,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null) as Promise<any>,
      getScoringRules(payload),
    ])

    if (!trainingDoc || !trainingDoc.isActive) {
      return NextResponse.json({ error: 'Capacitación no encontrada o inactiva.' }, { status: 404 })
    }
    if (!userDoc) {
      return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 })
    }

    const progressMap: Record<string, UserTrainingProgressEntry> =
      userDoc.trainingProgress &&
      typeof userDoc.trainingProgress === 'object' &&
      !Array.isArray(userDoc.trainingProgress)
        ? { ...userDoc.trainingProgress }
        : {}

    const tKey = String(trainingDoc.id)
    const currentEntry: UserTrainingProgressEntry = progressMap[tKey]
      ? {
          completedCapsules: Array.isArray(progressMap[tKey].completedCapsules)
            ? [...progressMap[tKey].completedCapsules]
            : [],
          quizPassed: Boolean(progressMap[tKey].quizPassed),
          quizScore: progressMap[tKey].quizScore,
          completedAt: progressMap[tKey].completedAt,
        }
      : { completedCapsules: [], quizPassed: false }

    const earnedCertifications: EarnedCertificationItem[] = Array.isArray(
      userDoc.earnedCertifications,
    )
      ? [...userDoc.earnedCertifications]
      : []

    // =========================================================================
    // ACCIÓN 1: Completar una cápsula corta (~5 min)
    // =========================================================================
    if (action === 'complete_capsule') {
      const capsuleIndex = typeof body?.capsuleIndex === 'number' ? body.capsuleIndex : -1
      const capsulesCount = Array.isArray(trainingDoc.capsules) ? trainingDoc.capsules.length : 0

      if (capsuleIndex < 0 || capsuleIndex >= capsulesCount) {
        return NextResponse.json({ error: 'Índice de cápsula inválido.' }, { status: 400 })
      }

      const alreadyDone = currentEntry.completedCapsules.includes(capsuleIndex)
      let pointsAwarded = 0
      let totalPoints =
        typeof userDoc.scoringPoints === 'number' ? userDoc.scoringPoints : 0

      if (!alreadyDone) {
        currentEntry.completedCapsules = [...currentEntry.completedCapsules, capsuleIndex].sort(
          (a, b) => a - b,
        )
        progressMap[tKey] = currentEntry

        await payload.update({
          collection: 'users',
          id: user.id,
          overrideAccess: true,
          context: { skipNotionSync: true },
          data: {
            trainingProgress: progressMap,
          } as any,
        })

        const scoring = await awardUserPoints({
          payload,
          userId: user.id,
          points: scoringRules.capsuleWatchPoints,
          kind: 'capsule',
        })
        pointsAwarded = scoring.awarded
        totalPoints = scoring.totalPoints
      }

      return NextResponse.json({
        ok: true,
        alreadyDone,
        progress: currentEntry,
        pointsAwarded,
        totalPoints,
      })
    }

    // =========================================================================
    // ACCIÓN 2: Evaluar Mini-Test de Cierre (~4 preguntas) + Insignia
    // =========================================================================
    if (action === 'submit_quiz') {
      const answers: Record<string, string> =
        body?.answers && typeof body.answers === 'object' ? body.answers : {}
      const questions: any[] = Array.isArray(trainingDoc.quizQuestions)
        ? trainingDoc.quizQuestions
        : []

      if (questions.length === 0) {
        return NextResponse.json(
          { error: 'Esta capacitación no tiene preguntas configuradas.' },
          { status: 400 },
        )
      }

      let correctCount = 0
      const results = questions.map((q, idx) => {
        const chosen = String(answers[String(idx)] || '').toUpperCase()
        const correct = String(q.correctOption || 'A').toUpperCase()
        const isCorrect = chosen === correct
        if (isCorrect) correctCount += 1
        return {
          index: idx,
          chosen,
          correct,
          isCorrect,
          explanation: q.explanation || '',
        }
      })

      const scorePercent = Math.round((correctCount / questions.length) * 100)
      const passed = scorePercent >= scoringRules.trainingPassPercent

      let pointsAwarded = 0
      let badgeAwarded: EarnedCertificationItem | null = null
      let totalPoints =
        typeof userDoc.scoringPoints === 'number' ? userDoc.scoringPoints : 0

      if (passed) {
        const firstTimePass = !currentEntry.quizPassed
        currentEntry.quizPassed = true
        currentEntry.quizScore = scorePercent
        currentEntry.completedAt = currentEntry.completedAt || new Date().toISOString()
        progressMap[tKey] = currentEntry

        const badgeLabel =
          (typeof trainingDoc.badgeLabel === 'string' && trainingDoc.badgeLabel.trim()) ||
          `Experto en ${trainingDoc.brandOrDestination || trainingDoc.title}`
        const badgeKey =
          (typeof trainingDoc.badgeKey === 'string' && trainingDoc.badgeKey.trim()) ||
          slugifyBadgeKey(badgeLabel)

        const alreadyHasBadge = earnedCertifications.some((c) => c.key === badgeKey)
        if (!alreadyHasBadge) {
          badgeAwarded = {
            key: badgeKey,
            label: badgeLabel,
            brand: trainingDoc.brandOrDestination || undefined,
            earnedAt: new Date().toISOString(),
          }
          earnedCertifications.push(badgeAwarded)
        }

        await payload.update({
          collection: 'users',
          id: user.id,
          overrideAccess: true,
          context: { skipNotionSync: true },
          data: {
            trainingProgress: progressMap,
            earnedCertifications,
          } as any,
        })

        if (firstTimePass) {
          const rewardPts =
            typeof trainingDoc.pointsReward === 'number' && trainingDoc.pointsReward >= 0
              ? trainingDoc.pointsReward
              : scoringRules.trainingCompletionPoints

          const scoring = await awardUserPoints({
            payload,
            userId: user.id,
            points: rewardPts,
            kind: 'training',
          })
          pointsAwarded = scoring.awarded
          totalPoints = scoring.totalPoints
        }
      }

      return NextResponse.json({
        ok: true,
        passed,
        passThreshold: scoringRules.trainingPassPercent,
        scorePercent,
        correctCount,
        totalQuestions: questions.length,
        results,
        pointsAwarded,
        badgeAwarded,
        totalPoints,
        progress: currentEntry,
        earnedCertifications,
      })
    }

    return NextResponse.json({ error: 'Acción no reconocida.' }, { status: 400 })
  } catch (err) {
    console.error('[trainings/progress] Error:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error procesando el avance de la capacitación.' },
      { status: 500 },
    )
  }
}
