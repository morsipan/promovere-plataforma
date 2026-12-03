import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { GEMINI_MODEL_OPTIONS, type PresetGeminiModel } from '@/globals/AiSettings'
import {
  DEFAULT_GEMINI_MODEL,
  getGeminiKeyStatus,
  invalidateGeminiModelCache,
  resolveEffectiveGeminiModel,
} from '@/lib/gemini'

const ALLOWED_PRESET_MODELS = new Set<string>(GEMINI_MODEL_OPTIONS.map((o) => o.value))

async function requireAdmin(request: Request) {
  const payload = await getPayload({ config })
  const authResult = await payload.auth({ headers: request.headers })
  const user = authResult?.user as { role?: string; email?: string; name?: string } | null
  if (!user || user.role !== 'admin') {
    return { payload, user: null }
  }
  return { payload, user }
}

async function buildSafeAiStatusResponse() {
  // Seguridad estricta: jamás leer ni devolver el valor completo de GEMINI_API_KEY
  const keyStatus = getGeminiKeyStatus()
  const resolved = await resolveEffectiveGeminiModel({ bypassCache: true })

  return {
    ok: true,
    apiKeyConfigured: keyStatus.configured,
    apiKeyMasked: keyStatus.masked,
    activeGeminiModel: (resolved.activeGeminiModel || DEFAULT_GEMINI_MODEL) as PresetGeminiModel,
    customGeminiModel: resolved.customGeminiModel || '',
    envGeminiModel: resolved.envGeminiModel,
    effectiveModel: resolved.model,
    effectiveSource: resolved.source,
    updatedAt: resolved.updatedAt,
  }
}

export async function GET(request: Request) {
  try {
    const { user } = await requireAdmin(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const status = await buildSafeAiStatusResponse()
    return NextResponse.json(status)
  } catch (err) {
    console.error('[GET /api/admin/ai-status] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo consultar el estado de la integración Gemini IA.' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const { payload, user } = await requireAdmin(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const body = (await request.json().catch(() => null)) as {
      activeGeminiModel?: string
      customGeminiModel?: string
    } | null

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 })
    }

    const activeGeminiModel =
      typeof body.activeGeminiModel === 'string' && ALLOWED_PRESET_MODELS.has(body.activeGeminiModel)
        ? (body.activeGeminiModel as PresetGeminiModel)
        : DEFAULT_GEMINI_MODEL

    const customGeminiModelRaw =
      typeof body.customGeminiModel === 'string' ? body.customGeminiModel.trim() : ''

    if (customGeminiModelRaw && !/^[a-zA-Z0-9._-]{2,80}$/.test(customGeminiModelRaw)) {
      return NextResponse.json(
        {
          error:
            'El override manual de modelo solo puede contener letras, números, puntos, guiones o guion bajo.',
        },
        { status: 400 },
      )
    }

    await payload.updateGlobal({
      slug: 'ai-settings' as any,
      overrideAccess: true,
      data: {
        activeGeminiModel,
        customGeminiModel: customGeminiModelRaw || null,
      } as any,
    })

    invalidateGeminiModelCache()

    const status = await buildSafeAiStatusResponse()
    return NextResponse.json(status)
  } catch (err) {
    console.error('[PATCH /api/admin/ai-status] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo guardar el modelo de Gemini IA.' },
      { status: 500 },
    )
  }
}
