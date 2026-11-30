import crypto from 'crypto'

/**
 * Promovêre CRM — Motor de Envío con Gmail API (Google Workspace)
 *
 * Soporta dos modos de autenticación mediante variables de entorno:
 * 1) OAuth2 (recomendado):
 *    - GMAIL_CLIENT_ID
 *    - GMAIL_CLIENT_SECRET
 *    - GMAIL_REFRESH_TOKEN
 *    - GMAIL_SENDER_EMAIL
 * 2) Service Account con delegación de dominio (opcional):
 *    - GMAIL_SERVICE_ACCOUNT_EMAIL
 *    - GMAIL_SERVICE_ACCOUNT_PRIVATE_KEY
 *    - GMAIL_SENDER_EMAIL
 *
 * Rate Limit:
 * Google Workspace limita envíos vía API; `sendBatchGmailMessages` aplica
 * una pausa por defecto de 3.000 ms (~3s) entre correos (<= 20 envíos/minuto).
 */

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GMAIL_SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'
const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send'
export const DEFAULT_GMAIL_RATE_LIMIT_MS = 3000

export interface GmailMessageInput {
  to: string
  subject: string
  html: string
  text?: string
  replyTo?: string
}

export interface GmailSendResult {
  to: string
  status: 'sent' | 'failed' | 'skipped_not_configured'
  messageId?: string
  error?: string
}

export interface TemplateVariables {
  nombre?: string | null
  apellido?: string | null
  nombreCompleto?: string | null
  agencia?: string | null
  email?: string | null
  pais?: string | null
  rol?: string | null
}

function hasOAuth2Config(): boolean {
  return Boolean(
    process.env.GMAIL_CLIENT_ID?.trim() &&
      process.env.GMAIL_CLIENT_SECRET?.trim() &&
      process.env.GMAIL_REFRESH_TOKEN?.trim() &&
      process.env.GMAIL_SENDER_EMAIL?.trim()
  )
}

function hasServiceAccountConfig(): boolean {
  return Boolean(
    process.env.GMAIL_SERVICE_ACCOUNT_EMAIL?.trim() &&
      process.env.GMAIL_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() &&
      process.env.GMAIL_SENDER_EMAIL?.trim()
  )
}

export function isGmailConfigured(): boolean {
  return hasOAuth2Config() || hasServiceAccountConfig()
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function getAccessToken(): Promise<string> {
  if (hasOAuth2Config()) {
    const params = new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID!.trim(),
      client_secret: process.env.GMAIL_CLIENT_SECRET!.trim(),
      refresh_token: process.env.GMAIL_REFRESH_TOKEN!.trim(),
      grant_type: 'refresh_token',
    })

    const res = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !(data as any)?.access_token) {
      throw new Error(
        (data as any)?.error_description ||
          (data as any)?.error ||
          `Error OAuth2 Gmail HTTP ${res.status}`
      )
    }
    return (data as any).access_token as string
  }

  if (hasServiceAccountConfig()) {
    const clientEmail = process.env.GMAIL_SERVICE_ACCOUNT_EMAIL!.trim()
    const rawKey = process.env.GMAIL_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, '\n')
    const senderEmail = process.env.GMAIL_SENDER_EMAIL!.trim()
    const now = Math.floor(Date.now() / 1000)

    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
    const claimSet = base64UrlEncode(
      JSON.stringify({
        iss: clientEmail,
        sub: senderEmail,
        scope: GMAIL_SEND_SCOPE,
        aud: GOOGLE_TOKEN_URL,
        iat: now,
        exp: now + 3600,
      })
    )

    const unsignedToken = `${header}.${claimSet}`
    const signer = crypto.createSign('RSA-SHA256')
    signer.update(unsignedToken)
    signer.end()
    const signature = base64UrlEncode(signer.sign(rawKey))
    const assertion = `${unsignedToken}.${signature}`

    const params = new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    })

    const res = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !(data as any)?.access_token) {
      throw new Error(
        (data as any)?.error_description ||
          (data as any)?.error ||
          `Error Service Account Gmail HTTP ${res.status}`
      )
    }
    return (data as any).access_token as string
  }

  throw new Error('Gmail API no está configurada en las variables de entorno.')
}

function encodeMimeHeader(value: string): string {
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`
}

function buildRawMimeMessage(input: GmailMessageInput): string {
  const senderEmail = process.env.GMAIL_SENDER_EMAIL?.trim() || 'no-reply@promovere.com.ar'
  const senderName = process.env.GMAIL_SENDER_NAME?.trim() || 'Promovêre'
  const boundary = `promovere_${crypto.randomBytes(8).toString('hex')}`

  const plainText =
    input.text ||
    input.html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

  const headers = [
    `From: ${encodeMimeHeader(senderName)} <${senderEmail}>`,
    `To: ${input.to}`,
    `Subject: ${encodeMimeHeader(input.subject)}`,
    ...(input.replyTo ? [`Reply-To: ${input.replyTo}`] : []),
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ]

  const body = [
    ...headers,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(plainText, 'utf8').toString('base64'),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(input.html, 'utf8').toString('base64'),
    '',
    `--${boundary}--`,
  ].join('\r\n')

  return base64UrlEncode(body)
}

/**
 * Reemplaza variables de plantilla como `{{nombre}}`, `{{agencia}}`, `{{email}}`, etc.
 */
export function renderTemplateVariables(template: string, vars: TemplateVariables): string {
  const firstName = (vars.nombre || vars.nombreCompleto || '').trim()
  const lastName = (vars.apellido || '').trim()
  const fullName =
    (vars.nombreCompleto || [firstName, lastName].filter(Boolean).join(' ')).trim() || 'colega'

  const map: Record<string, string> = {
    nombre: firstName || fullName,
    apellido: lastName,
    nombre_completo: fullName,
    agencia: (vars.agencia || '').trim(),
    empresa: (vars.agencia || '').trim(),
    email: (vars.email || '').trim(),
    pais: (vars.pais || '').trim(),
    rol: (vars.rol || '').trim(),
  }

  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, rawKey: string) => {
    const key = rawKey.toLowerCase()
    return key in map ? map[key] : ''
  })
}

/**
 * Envía un correo puntual usando Gmail API.
 */
export async function sendGmailMessage(
  input: GmailMessageInput,
  accessTokenOverride?: string
): Promise<GmailSendResult> {
  if (!isGmailConfigured()) {
    return {
      to: input.to,
      status: 'skipped_not_configured',
      error:
        'Gmail API no configurada. Completá GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN y GMAIL_SENDER_EMAIL.',
    }
  }

  try {
    const token = accessTokenOverride || (await getAccessToken())
    const raw = buildRawMimeMessage(input)

    const res = await fetch(GMAIL_SEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(
        (data as any)?.error?.message || `Gmail API HTTP ${res.status}`
      )
    }

    return {
      to: input.to,
      status: 'sent',
      messageId: (data as any)?.id,
    }
  } catch (err: any) {
    console.error(`[GmailMailer] Error enviando correo a ${input.to}:`, err?.message || err)
    return {
      to: input.to,
      status: 'failed',
      error: err?.message || 'Error desconocido al enviar correo',
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Envía un lote de correos respetando el límite de Google Workspace
 * (pausa por defecto de 3.000 ms entre mensajes -> máx. 20 envíos/minuto).
 */
export async function sendBatchGmailMessages(
  messages: GmailMessageInput[],
  delayMs: number = DEFAULT_GMAIL_RATE_LIMIT_MS
): Promise<GmailSendResult[]> {
  if (messages.length === 0) return []

  if (!isGmailConfigured()) {
    return messages.map((msg) => ({
      to: msg.to,
      status: 'skipped_not_configured',
      error:
        'Gmail API no configurada. Revisá las variables de entorno en .env.example.',
    }))
  }

  let token: string
  try {
    token = await getAccessToken()
  } catch (err: any) {
    return messages.map((msg) => ({
      to: msg.to,
      status: 'failed',
      error: err?.message || 'No se pudo obtener token de acceso de Gmail API',
    }))
  }

  const results: GmailSendResult[] = []
  for (let i = 0; i < messages.length; i++) {
    const result = await sendGmailMessage(messages[i], token)
    results.push(result)
    if (i < messages.length - 1 && delayMs > 0) {
      await sleep(delayMs)
    }
  }

  return results
}
