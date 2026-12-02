/**
 * Servicio centralizado de Gemini (solo servidor) para las herramientas IA de Promovêre.
 *
 * Variables de entorno requeridas/opcionales:
 * - GEMINI_API_KEY (obligatoria): clave privada de Google AI Studio / Gemini API.
 *   Para migrar a las credenciales propias de Promovêre basta con reemplazar esta
 *   variable en el entorno de despliegue (Vercel / .env) y revocar la anterior.
 * - GEMINI_MODEL (opcional): identificador del modelo a utilizar.
 *   Por defecto usa `gemini-3.8-flash` (rápido y eficiente para texto estructurado/comercial).
 *   También puede configurarse a `gemini-3.5-flash-lite` u otro modelo vigente.
 *   Se bloquean automáticamente modelos retirados (ej. gemini-2.5-flash / gemini-2.5-pro).
 * - GEMINI_RATE_LIMIT_PER_MIN (opcional): máximo de solicitudes por minuto por usuario (default: 4).
 */

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash'

const DEPRECATED_GEMINI_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
])

const MIN_OUTPUT_TOKENS = 128
const MAX_OUTPUT_TOKENS_CEILING = 2048
const DEFAULT_MAX_OUTPUT_TOKENS = 1024
const REQUEST_TIMEOUT_MS = 25_000
const RATE_LIMIT_WINDOW_MS = 60_000

export type GeminiErrorCode =
  | 'MISSING_API_KEY'
  | 'RATE_LIMITED'
  | 'UPSTREAM_ERROR'
  | 'TIMEOUT'
  | 'INVALID_JSON'
  | 'EMPTY_RESPONSE'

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

const globalForRateLimit = globalThis as unknown as {
  __promovereGeminiRateLimits?: Map<string, number[]>
}

function getRateLimitStore(): Map<string, number[]> {
  if (!globalForRateLimit.__promovereGeminiRateLimits) {
    globalForRateLimit.__promovereGeminiRateLimits = new Map<string, number[]>()
  }
  return globalForRateLimit.__promovereGeminiRateLimits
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

/**
 * Resuelve el modelo configurado por entorno con fallback seguro a un modelo vigente.
 */
export function resolveGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim()
  if (!configured) {
    return DEFAULT_GEMINI_MODEL
  }
  if (DEPRECATED_GEMINI_MODELS.has(configured.toLowerCase())) {
    console.warn(
      `[lib/gemini] Modelo retirado detectado en GEMINI_MODEL ("${configured}"). Usando fallback vigente "${DEFAULT_GEMINI_MODEL}".`,
    )
    return DEFAULT_GEMINI_MODEL
  }
  return configured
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

  const model = resolveGeminiModel()
  const temperature =
    typeof options.temperature === 'number' && Number.isFinite(options.temperature)
      ? Math.max(0, Math.min(1, options.temperature))
      : 0.7
  const maxOutputTokens =
    typeof options.maxOutputTokens === 'number' && Number.isFinite(options.maxOutputTokens)
      ? Math.max(MIN_OUTPUT_TOKENS, Math.min(MAX_OUTPUT_TOKENS_CEILING, Math.round(options.maxOutputTokens)))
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
        // Enviar la API key por header evita exponerla en query strings o logs de acceso HTTP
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
