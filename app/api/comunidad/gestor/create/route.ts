import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { awardUserPoints, getScoringRules } from '@/lib/scoring'

export const dynamic = 'force-dynamic'

type GestorCreateKind = 'promotion' | 'event' | 'webinar' | 'promo_select' | 'training' | 'poll'
type TargetAudience = 'ambos' | 'minorista' | 'mayorista'

const ALLOWED_KINDS = new Set<GestorCreateKind>([
  'promotion',
  'event',
  'webinar',
  'promo_select',
  'training',
  'poll',
])

function isAuthorizedGestor(user: any): boolean {
  if (!user) return false
  const role = String(user.role || '').toLowerCase()
  const email = String(user.email || '').toLowerCase()
  return (
    role === 'gestor' ||
    role === 'admin' ||
    role === 'editor' ||
    email === 'projectmanager@promovere.com.ar'
  )
}

function normalizeAudience(raw: unknown): TargetAudience {
  const s = String(raw || '').toLowerCase().trim()
  if (s === 'minorista' || s === 'mayorista') return s
  return 'ambos'
}

function audienceToVisibleFor(audience: TargetAudience): Array<'mayorista' | 'minorista'> {
  if (audience === 'minorista') return ['minorista']
  if (audience === 'mayorista') return ['mayorista']
  return ['mayorista', 'minorista']
}

async function uploadOptionalImage(
  payload: any,
  fileEntry: FormDataEntryValue | null,
  altText: string
): Promise<number | string | undefined> {
  if (!fileEntry || typeof fileEntry === 'string') return undefined
  const file = fileEntry as File
  if (!file.size || file.size <= 0) return undefined
  const mime = file.type || 'image/jpeg'
  if (!mime.startsWith('image/')) {
    throw new Error('El archivo adjunto debe ser una imagen válida (PNG, JPG o WebP).')
  }
  const arrayBuf = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuf)
  const createdMedia = await payload.create({
    collection: 'media',
    data: {
      alt: altText || file.name || 'Imagen Portal Trade',
    },
    file: {
      data: buffer,
      mimetype: mime,
      name: file.name || `trade-${Date.now()}.jpg`,
      size: buffer.length,
    },
    overrideAccess: true,
  })
  return createdMedia?.id
}

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const authRes = await payload.auth({ headers: req.headers }).catch(() => null)
    const user = authRes?.user as any

    if (!isAuthorizedGestor(user)) {
      return NextResponse.json(
        { error: 'Acceso restringido. Solo el rol Gestor Portal Trade o Admin puede crear ítems.' },
        { status: 403 }
      )
    }

    const contentType = req.headers.get('content-type') || ''
    let fields: Record<string, string> = {}
    let imageEntry: FormDataEntryValue | null = null

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      formData.forEach((val, key) => {
        if (key === 'coverImage') {
          imageEntry = val
        } else if (typeof val === 'string') {
          fields[key] = val.trim()
        }
      })
    } else {
      const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
      for (const [k, v] of Object.entries(body || {})) {
        if (v !== undefined && v !== null) fields[k] = String(v).trim()
      }
    }

    const kind = fields.kind as GestorCreateKind
    if (!ALLOWED_KINDS.has(kind)) {
      return NextResponse.json(
        { error: 'Módulo no autorizado para alta visual desde el Portal Trade.' },
        { status: 400 }
      )
    }

    const audience = normalizeAudience(fields.targetAudience)
    const visibleFor = audienceToVisibleFor(audience)
    const coverImageId = await uploadOptionalImage(
      payload,
      imageEntry,
      fields.title || fields.campaignTitle || 'Portal Trade Promovêre'
    )

    let createdDoc: any = null

    if (kind === 'promotion') {
      const title = fields.title
      const description = fields.description
      const validUntil = fields.validUntil
      if (!title || !description || !validUntil) {
        return NextResponse.json(
          { error: 'Completá título, descripción y fecha de vigencia.' },
          { status: 400 }
        )
      }
      createdDoc = await payload.create({
        collection: 'community-promotions',
        data: {
          title,
          promoType: (fields.promoType as any) || 'promociones',
          benefitBadge: fields.benefitBadge || undefined,
          description,
          conditions: fields.conditions || undefined,
          validUntil,
          ctaLabel: fields.ctaLabel || 'Consultar Promoción',
          ctaUrl: fields.ctaUrl || undefined,
          coverImage: coverImageId,
          visibleFor,
          status: 'active',
        } as any,
        overrideAccess: true,
      })
    } else if (kind === 'event' || kind === 'webinar') {
      const title = fields.title
      const description = fields.description
      if (!title || !description) {
        return NextResponse.json(
          { error: 'Completá título y descripción.' },
          { status: 400 }
        )
      }
      const defaultModality = kind === 'webinar' ? 'webinar' : 'presencial'
      const modality = fields.modality || defaultModality
      createdDoc = await payload.create({
        collection: 'community-events',
        data: {
          title,
          modality: modality as any,
          eventDate: fields.eventDate || undefined,
          locationOrPlatform:
            fields.locationOrPlatform || (kind === 'webinar' ? 'Zoom (Online)' : 'Presencial'),
          speaker: fields.speaker || undefined,
          description,
          registrationUrl: fields.registrationUrl || undefined,
          recordingUrl: fields.recordingUrl || undefined,
          coverImage: coverImageId,
          visibleFor,
          status: 'active',
        } as any,
        overrideAccess: true,
      })
    } else if (kind === 'promo_select') {
      const campaignTitle = fields.campaignTitle
      const externalPromoUrl = fields.externalPromoUrl
      if (!campaignTitle || !externalPromoUrl) {
        return NextResponse.json(
          { error: 'Completá el título del producto/campaña y la URL del operador.' },
          { status: 400 }
        )
      }
      const repIdNum = fields.brandOrRep ? Number(fields.brandOrRep) : NaN
      createdDoc = await payload.create({
        collection: 'promo-select-links',
        data: {
          campaignTitle,
          mayoristaUser: user.id,
          status: 'approved',
          brandOrRep: Number.isFinite(repIdNum) && repIdNum > 0 ? repIdNum : undefined,
          brandName: fields.brandName || undefined,
          externalPromoUrl,
          targetAudience: audience,
          coverImage: coverImageId,
        } as any,
        overrideAccess: true,
      })
    } else if (kind === 'training') {
      const title = fields.title
      const brandOrDestination = fields.brandOrDestination
      const summary = fields.summary
      if (!title || !brandOrDestination || !summary) {
        return NextResponse.json(
          { error: 'Completá título, marca/destino y resumen de la cápsula.' },
          { status: 400 }
        )
      }
      const capsuleTitle = fields.capsuleTitle || `Introducción a ${brandOrDestination}`
      const capsuleVideoUrl = fields.capsuleVideoUrl || undefined
      const capsuleKeyPoints = fields.capsuleKeyPoints || summary

      createdDoc = await payload.create({
        collection: 'community-trainings',
        data: {
          title,
          brandOrDestination,
          summary,
          coverImage: coverImageId,
          targetAudience: audience,
          badgeLabel: fields.badgeLabel || `Experto en ${brandOrDestination}`,
          pointsReward: Number(fields.pointsReward) || 40,
          estimatedTotalMinutes: Number(fields.estimatedTotalMinutes) || 10,
          isActive: true,
          capsules: [
            {
              title: capsuleTitle,
              durationMinutes: Number(fields.estimatedTotalMinutes) || 5,
              videoUrl: capsuleVideoUrl,
              keyPoints: capsuleKeyPoints,
            },
          ],
          quizQuestions: [
            {
              question: `¿Cuál es el foco principal de la capacitación "${title}"?`,
              optionA: `Dominar diferenciales comerciales de ${brandOrDestination}`,
              optionB: 'Información general sin aplicación comercial',
              optionC: 'Gestión administrativa interna',
              correctOption: 'A',
            },
          ],
        } as any,
        overrideAccess: true,
      })
    } else if (kind === 'poll') {
      const pollTitle = fields.title || ''
      const pollDescription = fields.description || ''
      const rawPoints = Number(fields.pointsReward)
      const pointsReward =
        Number.isFinite(rawPoints) && rawPoints >= 0 ? Math.min(500, Math.round(rawPoints)) : 10
      const isActiveStr = (fields.isActive || '').toLowerCase()
      const isActive = isActiveStr === '' ? true : isActiveStr !== 'false' && isActiveStr !== '0'
      const rawQuestionsStr = fields.questionsJson || ''

      let parsedQuestions: Array<{ question: string; options: string[] }> = []
      if (rawQuestionsStr) {
        try {
          const arr = JSON.parse(rawQuestionsStr)
          if (Array.isArray(arr)) {
            parsedQuestions = arr
              .map((q: any) => ({
                question: typeof q?.question === 'string' ? q.question.trim() : '',
                options: Array.isArray(q?.options)
                  ? q.options
                      .map((o: unknown) => (typeof o === 'string' ? o.trim() : ''))
                      .filter(Boolean)
                  : [],
              }))
              .filter((q) => q.question.length > 0 && q.options.length >= 2)
          }
        } catch {
          parsedQuestions = []
        }
      }

      if (!pollTitle && parsedQuestions.length === 0) {
        return NextResponse.json(
          { error: 'Ingresá un título y al menos una pregunta con 2 opciones de respuesta.' },
          { status: 400 }
        )
      }

      if (parsedQuestions.length === 0) {
        return NextResponse.json(
          { error: 'Agregá al menos una pregunta con 2 opciones de respuesta válidas.' },
          { status: 400 }
        )
      }

      const createdPolls: any[] = []
      for (let i = 0; i < parsedQuestions.length; i++) {
        const item = parsedQuestions[i]
        const fullQuestion =
          parsedQuestions.length === 1
            ? item.question || pollTitle
            : pollTitle && !item.question.toLowerCase().includes(pollTitle.toLowerCase())
              ? `${pollTitle} — ${item.question}`
              : item.question

        const doc = await payload.create({
          collection: 'community-polls' as any,
          data: {
            question: fullQuestion,
            description: pollDescription || undefined,
            targetAudience: audience,
            pointsReward,
            isActive,
            options: item.options.slice(0, 8).map((label) => ({
              label,
              votesCount: 0,
            })),
          } as any,
          overrideAccess: true,
        })
        createdPolls.push(doc)
      }

      createdDoc = createdPolls[0]
    }

    let pointsAwarded = 0
    let totalPoints: number | undefined

    const currentRole = String((user as any)?.role || '').toLowerCase()
    if (currentRole === 'gestor') {
      const scoringRules = await getScoringRules(payload)
      const uploadPts =
        typeof scoringRules.gestorContentUploadPoints === 'number' &&
        scoringRules.gestorContentUploadPoints >= 0
          ? scoringRules.gestorContentUploadPoints
          : 5
      const scoring = await awardUserPoints({
        payload,
        userId: user.id,
        points: uploadPts,
        kind: 'gestor_upload',
      })
      pointsAwarded = scoring.awarded
      totalPoints = scoring.totalPoints
    }

    try {
      revalidatePath('/comunidad/dashboard')
      revalidatePath('/comunidad/dashboard/perfil')
      revalidatePath('/reps', 'layout')
    } catch {}

    return NextResponse.json({
      ok: true,
      kind,
      id: createdDoc?.id,
      pointsAwarded,
      totalPoints,
    })
  } catch (err: any) {
    console.error('[POST /api/comunidad/gestor/create] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'No se pudo guardar el registro en la base de datos.' },
      { status: 500 }
    )
  }
}
