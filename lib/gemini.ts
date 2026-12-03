/**
 * Servicio centralizado de Gemini (solo servidor) para las herramientas IA de Promovêre.
 *
 * Orden de prioridad para el modelo activo:
 * 1. Modelo seleccionado en el panel por el Project Manager (Global `ai-settings`:
 *    `customGeminiModel` si se definió override manual, o `activeGeminiModel`).
 * 2. Variable de entorno `process.env.GEMINI_MODEL`.
 * 3. Fallback seguro `'gemini-2.5-flash'`.
 *
 * Variables de entorno:
 * - GEMINI_API_KEY (obligatoria): clave privada de Google AI Studio / Gemini API.
 *   Al migrar a las credenciales de Promovêre solo se reemplaza esta variable en Vercel
 *   sin tocar el código fuente.
 * - GEMINI_MODEL (opcional): respaldo por entorno si no hay modelo definido en el panel.
 * - GEMINI_RATE_LIMIT_PER_MIN (opcional): máximo de solicitudes por minuto por usuario (default: 4).
 */

import { getPayload } from 'payload'
import config from '@payload-config'

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash'

const MIN_OUTPUT_TOKENS = 128
const MAX_OUTPUT_TOKENS_CEILING = 2048
const DEFAULT_MAX_OUTPUT_TOKENS = 1024
const REQUEST_TIMEOUT_MS = 25_000
const RATE_LIMIT_WINDOW_MS = 60_000
const SETTINGS_CACHE_TTL_MS = 15_000

export type GeminiErrorCode =
  | 'MISSING_API_KEY'
  | 'RATE_LIMITED'
  | 'UPSTREAM_ERROR'
  | 'TIMEOUT'
  | 'INVALID_JSON'
  | 'EMPTY_RESPONSE'

export type GeminiModelSource = 'panel_custom' | 'panel_select' | 'env' | 'fallback'

export class GeminiServiceError extends Error {
  public readonly status: number
  public readonly code: GeminiErrorCode
  public readonly retryAfterSeconds?: number

  constructor(
    message: string,
    status: number,
    code: GeminiErrorCode,
    retryAfterSeconds?: number,
  ) {
    super(message)
    this.name = 'GeminiServiceError'
    this.status = status
    this.code = code
    this.retryAfterSeconds = retryAfterSeconds
  }
}

interface CachedAiSettings {
  activeGeminiModel: string | null
  customGeminiModel: string | null
  updatedAt: string | null
  fetchedAt: number
}

const globalForGemini = globalThis as unknown as {
  __promovereGeminiRateLimits?: Map<string, number[]>
  __promovereAiSettingsCache?: CachedAiSettings | null
}

function getRateLimitStore(): Map<string, number[]> {
  if (!globalForGemini.__promovereGeminiRateLimits) {
    globalForGemini.__promovereGeminiRateLimits = new Map<string, number[]>()
  }
  return globalForGemini.__promovereGeminiRateLimits
}

export function invalidateGeminiModelCache(): void {
  globalForGemini.__promovereAiSettingsCache = null
}

/**
 * Devuelve únicamente el estado booleano y los últimos 4 caracteres enmascarados de GEMINI_API_KEY.
 * Nunca expone la clave completa.
 */
export function getGeminiKeyStatus(): {
  configured: boolean
  masked: string | null
} {
  const raw = process.env.GEMINI_API_KEY?.trim() || ''
  if (!raw) {
    return { configured: false, masked: null }
  }
  const masked = raw.length >= 4 ? `••••${raw.slice(-4)}` : '••••'
  return { configured: true, masked }
}

function getMaxRequestsPerMinute(): number {
  const raw = Number(process.env.GEMINI_RATE_LIMIT_PER_MIN)
  if (Number.isFinite(raw) && raw >= 1 && raw <= 20) {
    return Math.floor(raw)
  }
  return 4
}

/**
 * Control de frecuencia por usuario (ventana móvil de 60 segundos) para evitar
 * ráfagas accidentales o consumo excesivo de tokens.
 */
export function enforceUserAiRateLimit(userId: string | number): void {
  const key = String(userId)
  const store = getRateLimitStore()
  const now = Date.now()
  const limit = getMaxRequestsPerMinute()

  const timestamps = (store.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)
  if (timestamps.length >= limit) {
    const oldest = timestamps[0]
    const retryAfterSeconds = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000))
    store.set(key, timestamps)
    throw new GeminiServiceError(
      `Estás realizando demasiadas consultas seguidas. Esperá ${retryAfterSeconds} segundos e intentá nuevamente.`,
      429,
      'RATE_LIMITED',
      retryAfterSeconds,
    )
  }

  timestamps.push(now)
  store.set(key, timestamps)
}

async function loadPanelAiSettings(bypassCache = false): Promise<{
  activeGeminiModel: string | null
  customGeminiModel: string | null
  updatedAt: string | null
}> {
  const cached = globalForGemini.__promovereAiSettingsCache
  if (!bypassCache && cached && Date.now() - cached.fetchedAt < SETTINGS_CACHE_TTL_MS) {
    return {
      activeGeminiModel: cached.activeGeminiModel,
      customGeminiModel: cached.customGeminiModel,
      updatedAt: cached.updatedAt,
    }
  }

  try {
    const payload = await getPayload({ config })
    const doc = (await payload.findGlobal({
      slug: 'ai-settings' as any,
      depth: 0,
      overrideAccess: true,
    })) as any

    const activeGeminiModel =
      typeof doc?.activeGeminiModel === 'string' && doc.activeGeminiModel.trim()
        ? doc.activeGeminiModel.trim()
        : null
    const customGeminiModel =
      typeof doc?.customGeminiModel === 'string' && doc.customGeminiModel.trim()
        ? doc.customGeminiModel.trim()
        : null
    const updatedAt = typeof doc?.updatedAt === 'string' ? doc.updatedAt : null

    globalForGemini.__promovereAiSettingsCache = {
      activeGeminiModel,
      customGeminiModel,
      updatedAt,
      fetchedAt: Date.now(),
    }

    return { activeGeminiModel, customGeminiModel, updatedAt }
  } catch (err) {
    console.warn('[lib/gemini] No se pudo leer global ai-settings; usando fallback de entorno:', err)
    return { activeGeminiModel: null, customGeminiModel: null, updatedAt: null }
  }
}

/**
 * Resuelve el modelo efectivo siguiendo la prioridad oficial:
 * 1. Panel del Project Manager (`customGeminiModel` > `activeGeminiModel`)
 * 2. Variable de entorno `process.env.GEMINI_MODEL`
 * 3. Fallback seguro `'gemini-2.5-flash'`
 */
export async function resolveEffectiveGeminiModel(options?: {
  bypassCache?: boolean
}): Promise<{
  model: string
  source: GeminiModelSource
  activeGeminiModel: string | null
  customGeminiModel: string | null
  envGeminiModel: string | null
  updatedAt: string | null
}> {
  const panel = await loadPanelAiSettings(Boolean(options?.bypassCache))
  const envGeminiModel = process.env.GEMINI_MODEL?.trim() || null

  if (panel.customGeminiModel) {
    return {
      model: panel.customGeminiModel,
      source: 'panel_custom',
      activeGeminiModel: panel.activeGeminiModel,
      customGeminiModel: panel.customGeminiModel,
      envGeminiModel,
      updatedAt: panel.updatedAt,
    }
  }

  if (panel.activeGeminiModel) {
    return {
      model: panel.activeGeminiModel,
      source: 'panel_select',
      activeGeminiModel: panel.activeGeminiModel,
      customGeminiModel: panel.customGeminiModel,
      envGeminiModel,
      updatedAt: panel.updatedAt,
    }
  }

  if (envGeminiModel) {
    return {
      model: envGeminiModel,
      source: 'env',
      activeGeminiModel: panel.activeGeminiModel,
      customGeminiModel: panel.customGeminiModel,
      envGeminiModel,
      updatedAt: panel.updatedAt,
    }
  }

  return {
    model: DEFAULT_GEMINI_MODEL,
    source: 'fallback',
    activeGeminiModel: panel.activeGeminiModel,
    customGeminiModel: panel.customGeminiModel,
    envGeminiModel,
    updatedAt: panel.updatedAt,
  }
}

export interface GeminiGenerateOptions {
  prompt: string
  systemInstruction?: string
  userId?: string | number
  temperature?: number
  maxOutputTokens?: number
  responseMimeType?: 'application/json' | 'text/plain'
}

export interface GeminiGenerateTextResult {
  text: string
  model: string
}

export async function generateGeminiText(
  options: GeminiGenerateOptions,
): Promise<GeminiGenerateTextResult> {
  if (typeof window !== 'undefined') {
    throw new Error('lib/gemini.ts solo puede ejecutarse en el servidor.')
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new GeminiServiceError(
      'El motor de IA (GEMINI_API_KEY) aún no está configurado en el servidor. Solicitá al equipo técnico cargar la clave en las variables de entorno.',
      503,
      'MISSING_API_KEY',
    )
  }

  if (options.userId !== undefined && options.userId !== null) {
    enforceUserAiRateLimit(options.userId)
  }

  const { model } = await resolveEffectiveGeminiModel()
  const temperature =
    typeof options.temperature === 'number' && Number.isFinite(options.temperature)
      ? Math.max(0, Math.min(1, options.temperature))
      : 0.7
  const maxOutputTokens =
    typeof options.maxOutputTokens === 'number' && Number.isFinite(options.maxOutputTokens)
      ? Math.max(
          MIN_OUTPUT_TOKENS,
          Math.min(MAX_OUTPUT_TOKENS_CEILING, Math.round(options.maxOutputTokens)),
        )
      : DEFAULT_MAX_OUTPUT_TOKENS

  const body: Record<string, unknown> = {
    contents: [{ role: 'user', parts: [{ text: options.prompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(options.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
    },
  }

  if (options.systemInstruction && options.systemInstruction.trim()) {
    body.systemInstruction = {
      parts: [{ text: options.systemInstruction.trim() }],
    }
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const upstreamMsg = (data as any)?.error?.message || `Gemini HTTP ${res.status}`
      console.error(`[lib/gemini] Error (${model}):`, upstreamMsg)
      if (res.status === 429) {
        throw new GeminiServiceError(
          'El servicio de IA está recibiendo alta demanda. Intentá nuevamente en unos segundos.',
          429,
          'RATE_LIMITED',
          15,
        )
      }
      throw new GeminiServiceError(
        'No pudimos generar el contenido en este momento. Intentá nuevamente en unos segundos.',
        502,
        'UPSTREAM_ERROR',
      )
    }

    const parts = (data as any)?.candidates?.[0]?.content?.parts
    const text = Array.isArray(parts)
      ? parts
          .map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
          .join('')
          .trim()
      : ''

    if (!text) {
      throw new GeminiServiceError(
        'La respuesta de IA llegó vacía. Intentá nuevamente con más detalle.',
        502,
        'EMPTY_RESPONSE',
      )
    }

    return { text, model }
  } catch (err: any) {
    if (err instanceof GeminiServiceError) {
      throw err
    }
    if (err?.name === 'AbortError') {
      throw new GeminiServiceError(
        'La generación demoró demasiado en responder. Intentá nuevamente en unos segundos.',
        504,
        'TIMEOUT',
      )
    }
    console.error('[lib/gemini] Error inesperado:', err)
    throw new GeminiServiceError(
      'No pudimos conectar con el servicio de IA en este momento.',
      502,
      'UPSTREAM_ERROR',
    )
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function generateGeminiJson<T>(
  options: Omit<GeminiGenerateOptions, 'responseMimeType'>,
): Promise<{ data: T; model: string }> {
  const { text, model } = await generateGeminiText({
    ...options,
    responseMimeType: 'application/json',
  })

  try {
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim()
    const parsed = JSON.parse(cleaned) as T
    return { data: parsed, model }
  } catch {
    throw new GeminiServiceError(
      'La respuesta de IA no tuvo el formato esperado. Intentá nuevamente.',
      502,
      'INVALID_JSON',
    )
  }
}
