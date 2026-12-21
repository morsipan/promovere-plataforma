import crypto from 'crypto'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import {
  buildStructuredEmailHtml,
  buildStructuredEmailPlainText,
  interpolateEmailVars,
  type EmailTemplateVariables,
  type StructuredEmailTemplate,
} from './emailTemplateRenderer'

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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function wrapBrandedEmail(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background-color:#f9f9f9;font-family:Roboto,Arial,sans-serif;color:#4d4e4f;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:28px 16px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
            <tr>
              <td style="background:linear-gradient(135deg,#4d4e4f 0%,#1b87c7 60%,#3cac59 100%);padding:24px 28px;color:#ffffff;">
                <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;font-weight:700;opacity:0.9;">Comunidad Promovêre · B2B</div>
                <h1 style="margin:6px 0 0;font-size:22px;line-height:1.25;font-weight:700;color:#ffffff;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;font-size:15px;line-height:1.6;color:#4d4e4f;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background:#f9f9f9;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
                Promovêre — Marketing &amp; Representación Turística en LATAM · <a href="https://promovere.com.ar" style="color:#1b87c7;text-decoration:none;">promovere.com.ar</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function getBaseSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/$/, '')
  }
  if (
    process.env.NEXT_PUBLIC_SERVER_URL &&
    !process.env.NEXT_PUBLIC_SERVER_URL.includes('localhost')
  ) {
    return process.env.NEXT_PUBLIC_SERVER_URL.replace(/\/$/, '')
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  return 'https://promovere.com.ar'
}

export interface RenderTemplateUserInput {
  email?: string | null
  firstName?: string | null
  lastName?: string | null
  name?: string | null
  agencyName?: string | null
  company?: string | null
  role?: string | null
  country?: string | null
  interests?: string[] | null
}

export interface RenderTemplateOptions {
  ctaUrl?: string
  tituloItem?: string
  detalleItem?: string
  payloadInstance?: Payload
}

const ROLE_DISPLAY_MAP: Record<string, string> = {
  mayorista: 'Operador Mayorista',
  minorista: 'Agencia Minorista',
  admin: 'Administrador',
  editor: 'Editor',
}

export function buildUserTemplateVars(
  user: RenderTemplateUserInput,
  options?: RenderTemplateOptions
): EmailTemplateVariables {
  const firstName =
    (user.firstName || (user.name ? String(user.name).split(' ')[0] : '')).trim()
  const lastName =
    (user.lastName || (user.name ? String(user.name).split(' ').slice(1).join(' ') : '')).trim()
  const fullName =
    (user.name || [firstName, lastName].filter(Boolean).join(' ')).trim()

  return {
    nombre: firstName || fullName,
    apellido: lastName,
    nombreCompleto: fullName,
    agencia: user.agencyName || user.company || '',
    email: user.email || '',
    rol: user.role ? ROLE_DISPLAY_MAP[user.role] || user.role : '',
    pais: user.country || '',
    intereses: Array.isArray(user.interests) ? user.interests.join(', ') : '',
    ctaUrl: options?.ctaUrl || '',
    tituloItem: options?.tituloItem || '',
    detalleItem: options?.detalleItem || '',
  }
}

export async function buildMessageFromDbTemplate(
  templateCodeOrId: string | number,
  user: RenderTemplateUserInput,
  options?: RenderTemplateOptions
): Promise<GmailMessageInput | null> {
  if (!user.email) return null
  try {
    const payload = options?.payloadInstance || (await getPayload({ config }))
    let tpl: StructuredEmailTemplate | null = null

    if (typeof templateCodeOrId === 'number') {
      tpl = (await payload
        .findByID({
          collection: 'email-templates' as any,
          id: templateCodeOrId,
          overrideAccess: true,
        })
        .catch(() => null)) as StructuredEmailTemplate | null
    } else {
      const res = await payload.find({
        collection: 'email-templates' as any,
        where: { code: { equals: templateCodeOrId.trim() } },
        limit: 1,
        overrideAccess: true,
      })
      tpl = (res.docs?.[0] as StructuredEmailTemplate) || null
    }

    if (!tpl) return null

    const baseSiteUrl = getBaseSiteUrl()
    const vars = buildUserTemplateVars(user, options)
    const subject = interpolateEmailVars(tpl.subject || tpl.name || 'Comunidad Promovêre', vars)
    const html = buildStructuredEmailHtml(tpl, vars, baseSiteUrl)
    const text = buildStructuredEmailPlainText(tpl, vars, baseSiteUrl)

    return {
      to: user.email,
      subject,
      html,
      text,
    }
  } catch (err) {
    console.error(`[GmailMailer] Error leyendo plantilla ${templateCodeOrId} desde DB:`, err)
    return null
  }
}

/**
 * Busca la plantilla por código (`#1`, `#2`, `#3`, `#4`, `#6`) o ID en Payload CMS,
 * reemplaza todas las variables combinables y envía vía Gmail API.
 */
export async function renderAndSendTemplate(
  templateCodeOrId: string | number,
  user: RenderTemplateUserInput,
  options?: RenderTemplateOptions
): Promise<GmailSendResult> {
  if (!user.email) {
    return { to: '', status: 'failed', error: 'Destinatario sin correo electrónico.' }
  }

  const msg = await buildMessageFromDbTemplate(templateCodeOrId, user, options)
  if (!msg) {
    return {
      to: user.email,
      status: 'failed',
      error: `No se encontró la plantilla ${templateCodeOrId} en EmailTemplates.`,
    }
  }

  return sendGmailMessage(msg)
}

/**
 * Envía correo automático de recepción de solicitud al registrarse en /register.
 * Lee prioritariamente la plantilla `#4` desde `EmailTemplates` (con fallback integrado).
 */
export async function sendRegistrationPendingEmail(params: {
  to: string
  firstName?: string | null
  lastName?: string | null
  agencyName?: string | null
  role?: string | null
  country?: string | null
}): Promise<GmailSendResult> {
  const fromDb = await buildMessageFromDbTemplate('#4', {
    email: params.to,
    firstName: params.firstName,
    lastName: params.lastName,
    agencyName: params.agencyName,
    role: params.role,
    country: params.country,
  })

  if (fromDb) {
    return sendGmailMessage(fromDb)
  }

  const nombre = (params.firstName || 'colega').trim()
  const agencyNote = params.agencyName
    ? ` (${escapeHtml(params.agencyName)})`
    : ''

  const html = wrapBrandedEmail(
    'Recibimos tu solicitud de acceso',
    `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>,</p>
      <p style="margin:0 0 14px;">Recibimos tu solicitud para <strong>Comunidad Promovêre</strong>${agencyNote}. Nuestro equipo comercial validará tus datos de agencia/operador a la brevedad.</p>
      <p style="margin:0;color:#6b7280;font-size:13.5px;">Apenas aprobemos tu perfil B2B te enviaremos un correo de bienvenida con el acceso directo a tu panel privado.</p>
    `
  )

  return sendGmailMessage({
    to: params.to,
    subject: 'Recibimos tu solicitud — Comunidad Promovêre',
    html,
  })
}

/**
 * Envía correo de bienvenida diferenciado por rol (`mayorista` -> #3, `minorista` -> #2)
 * leyendo prioritariamente desde `EmailTemplates`.
 */
export async function sendApprovalWelcomeEmail(params: {
  to: string
  firstName?: string | null
  lastName?: string | null
  role?: string | null
  agencyName?: string | null
  country?: string | null
}): Promise<GmailSendResult> {
  const templateCode = params.role === 'mayorista' ? '#3' : '#2'
  const fromDb = await buildMessageFromDbTemplate(templateCode, {
    email: params.to,
    firstName: params.firstName,
    lastName: params.lastName,
    agencyName: params.agencyName,
    role: params.role,
    country: params.country,
  })

  if (fromDb) {
    return sendGmailMessage(fromDb)
  }

  const nombre = (params.firstName || 'colega').trim()
  const isMayorista = params.role === 'mayorista'
  const dashboardUrl = `${getBaseSiteUrl()}/comunidad/dashboard`

  const subject = isMayorista
    ? 'Bienvenido a Comunidad Promovêre Mayoristas'
    : 'Bienvenido a Comunidad Promovêre'

  const bodyHtml = isMayorista
    ? `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>,</p>
      <p style="margin:0 0 14px;">¡Tu cuenta de <strong>Operador Mayorista</strong> en <strong>Comunidad Promovêre</strong> fue aprobada!</p>
      <p style="margin:0 0 14px;">Ya podés ingresar a tu panel privado para consultar tus <strong>acuerdos y contratos asignados</strong>, descargar materiales comerciales oficiales y utilizar nuestras <strong>Herramientas Inteligentes</strong> para potenciar tu gestión con las marcas que representamos.</p>
      <p style="margin:24px 0;">
        <a href="${dashboardUrl}" style="display:inline-block;background:#3cac59;color:#ffffff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px;">Ingresar a Comunidad Mayoristas</a>
      </p>
    `
    : `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>,</p>
      <p style="margin:0 0 14px;">¡Tu cuenta en <strong>Comunidad Promovêre</strong> fue aprobada!</p>
      <p style="margin:0 0 14px;">Ya tenés acceso directo a tu panel privado para utilizar las <strong>Herramientas Inteligentes</strong> (como el Generador de Itinerarios con IA), descargar <strong>kits listos para redes sociales</strong>, acceder a <strong>promociones</strong> y sumarte a nuestras capacitaciones y eventos del trade.</p>
      <p style="margin:24px 0;">
        <a href="${dashboardUrl}" style="display:inline-block;background:#3cac59;color:#ffffff;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px;">Ingresar a Comunidad Promovêre</a>
      </p>
    `

  return sendGmailMessage({
    to: params.to,
    subject,
    html: wrapBrandedEmail(subject, bodyHtml),
  })
}

/**
 * Envía al agente una copia de su itinerario generado con IA.
 */
export async function sendItineraryCopyEmail(params: {
  to: string
  firstName?: string | null
  destination: string
  plainText: string
}): Promise<GmailSendResult> {
  const nombre = (params.firstName || 'colega').trim()
  const formattedBody = escapeHtml(params.plainText).replace(/\n/g, '<br/>')

  const html = wrapBrandedEmail(
    `Itinerario sugerido: ${params.destination}`,
    `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>, acá tenés la copia de tu propuesta generada en Comunidad Promovêre lista para compartir con tu pasajero:</p>
      <div style="background:#f9f9f9;border:1px solid #e5e7eb;border-radius:12px;padding:18px;font-size:14px;line-height:1.65;color:#4d4e4f;">
        ${formattedBody}
      </div>
    `
  )

  return sendGmailMessage({
    to: params.to,
    subject: `Itinerario Promovêre IA — ${params.destination}`,
    html,
  })
}

/**
 * Construye el Correo 1 (Invitación a generar contraseña en /activar-cuenta)
 * para contactos importados desde Notion en estado `invited`.
 */
export function buildActivationInviteMessage(params: {
  to: string
  firstName?: string | null
  role?: string | null
  agencyName?: string | null
  activationToken: string
  redirectUrl?: string | null
}): GmailMessageInput {
  const nombre = (params.firstName || 'colega').trim()
  const isMayorista = params.role === 'mayorista'
  const baseActivationUrl = `${getBaseSiteUrl()}/activar-cuenta?token=${encodeURIComponent(
    params.activationToken
  )}`
  const activationUrl =
    params.redirectUrl && params.redirectUrl.startsWith('/')
      ? `${baseActivationUrl}&redirect=${encodeURIComponent(params.redirectUrl)}`
      : baseActivationUrl

  const subject = isMayorista
    ? 'Te invitamos a activar tu acceso — Comunidad Promovêre Mayoristas'
    : 'Te invitamos a activar tu acceso — Nueva Comunidad Promovêre'

  const roleHighlight = isMayorista
    ? 'acceder a tus acuerdos y contratos asignados, descargar kits comerciales oficiales y utilizar nuestras nuevas Herramientas Inteligentes con IA'
    : 'utilizar nuestras nuevas Herramientas Inteligentes con IA (como el Generador de Itinerarios), descargar kits listos para redes sociales y enterarte de capacitaciones y promociones'

  const html = wrapBrandedEmail(
    'Activá tu cuenta en Comunidad Promovêre',
    `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>,</p>
      <p style="margin:0 0 14px;">¡Renovamos <strong>Comunidad Promovêre</strong>! Como parte de nuestra red profesional B2B${
        params.agencyName ? ` (${escapeHtml(params.agencyName)})` : ''
      }, ya preparamos tu acceso para que puedas ${roleHighlight}.</p>
      <p style="margin:0 0 18px;">Para comenzar, generá tu contraseña personal haciendo clic en el siguiente botón (si no activás tu cuenta en 5 días, se desactivará):</p>
      <p style="margin:24px 0;">
        <a href="${activationUrl}" style="display:inline-block;background:#3cac59;color:#ffffff;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:10px;">Generar mi contraseña y activar cuenta</a>
      </p>
      <p style="margin:0;color:#6b7280;font-size:12.5px;">Si el botón no funciona, copiá y pegá este enlace en tu navegador:<br/><a href="${activationUrl}" style="color:#1b87c7;">${escapeHtml(activationUrl)}</a></p>
    `
  )

  return {
    to: params.to,
    subject,
    html,
  }
}

/**
 * Envía el Correo 2 (Confirmación de Cuenta Activada) inmediatamente después
 * de completar /activar-cuenta.
 */
export async function sendAccountActivatedEmail(params: {
  to: string
  firstName?: string | null
  lastName?: string | null
  role?: string | null
  agencyName?: string | null
  country?: string | null
}): Promise<GmailSendResult> {
  // Usa prioritariamente la plantilla #3 (Mayoristas) o #2 (Minoristas) desde EmailTemplates
  const templateCode = params.role === 'mayorista' ? '#3' : '#2'
  const fromDb = await buildMessageFromDbTemplate(templateCode, {
    email: params.to,
    firstName: params.firstName,
    lastName: params.lastName,
    agencyName: params.agencyName,
    role: params.role,
    country: params.country,
  })
  if (fromDb) {
    return sendGmailMessage(fromDb)
  }

  const nombre = (params.firstName || 'colega').trim()
  const isMayorista = params.role === 'mayorista'
  const loginUrl = `${getBaseSiteUrl()}/login`

  const subject = isMayorista
    ? '¡Tu cuenta está activa! — Comunidad Promovêre Mayoristas'
    : '¡Tu cuenta está activa! — Comunidad Promovêre'

  const toolsList = isMayorista
    ? `
      <ul style="margin:0 0 16px;padding-left:20px;line-height:1.7;">
        <li>Consulta privada de tus acuerdos y contratos comerciales asignados.</li>
        <li>Herramientas Inteligentes con IA (Generador de Itinerarios en segundos).</li>
        <li>Fichas técnicas, kits promocionales y calendario oficial de capacitaciones y roadshows.</li>
      </ul>
    `
    : `
      <ul style="margin:0 0 16px;padding-left:20px;line-height:1.7;">
        <li>Herramientas Inteligentes con IA (Generador de Itinerarios listo para tu pasajero).</li>
        <li>Kits de promoción listos para redes sociales y material de las 8 marcas representadas.</li>
        <li>Promociones del trade, webinars grabados y calendario de eventos.</li>
      </ul>
    `

  const html = wrapBrandedEmail(
    '¡Tu cuenta ya está activa!',
    `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(nombre)}</strong>,</p>
      <p style="margin:0 0 14px;">Confirmamos que tu cuenta en <strong>Comunidad Promovêre</strong> ya se encuentra activa y habilitada con tu nueva contraseña.</p>
      <p style="margin:0 0 10px;">Ya tenés disponible:</p>
      ${toolsList}
      <p style="margin:24px 0;">
        <a href="${loginUrl}" style="display:inline-block;background:#1b87c7;color:#ffffff;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:10px;">Iniciar sesión en Comunidad</a>
      </p>
    `
  )

  return sendGmailMessage({
    to: params.to,
    subject,
    html,
  })
}


