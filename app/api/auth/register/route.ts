import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  buildActivationInviteMessage,
  sendGmailMessage,
  sendRegistrationPendingEmail,
} from '@/lib/gmailMailer'
import { sanitizeRedirectPath } from '@/lib/safeRedirect'
import { ACTIVATION_GRACE_DAYS } from '@/lib/accountActivation'

const FIVE_DAYS_MS = ACTIVATION_GRACE_DAYS * 24 * 60 * 60 * 1000

const ALLOWED_ROLES = new Set(['minorista', 'mayorista'])
const ALLOWED_INTERESTS = new Set([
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
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function clean(value: unknown, maxLen = 140): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

/**
 * POST /api/auth/register
 * Alta nativa B2B para la Comunidad Promovêre.
 * - Crea el usuario en Payload/PostgreSQL con `approvalStatus: 'pending'` y `verified: false`.
 * - Dispara automáticamente el hook `afterChange` de `Users` que sincroniza con Notion si está configurado.
 * - Envía correo de confirmación de recepción vía Gmail API (no bloqueante).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Datos de registro inválidos.' },
        { status: 400 }
      )
    }

    const firstName = clean(body.firstName, 80)
    const lastName = clean(body.lastName, 80)
    const email = clean(body.email, 180).toLowerCase()
    const password = typeof body.password === 'string' ? body.password : ''
    const agencyName = clean(body.agencyName, 160)
    const whatsapp = clean(body.whatsapp, 60)
    const country = clean(body.country, 80)
    const rawRole = clean(body.role, 30).toLowerCase()
    const acceptTerms = Boolean(body.acceptTerms)
    const redirectUrl = sanitizeRedirectPath(body.redirectUrl)

    const interests: string[] = Array.isArray(body.interests)
      ? body.interests
          .filter((v: unknown): v is string => typeof v === 'string')
          .map((v: string) => v.trim().toLowerCase())
          .filter((v: string) => ALLOWED_INTERESTS.has(v))
      : []

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: 'Por favor, completá tu nombre y apellido.' },
        { status: 400 }
      )
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Por favor, ingresá un email corporativo válido.' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 8 caracteres.' },
        { status: 400 }
      )
    }

    if (!agencyName) {
      return NextResponse.json(
        { error: 'Por favor, indicá el nombre de tu empresa o agencia.' },
        { status: 400 }
      )
    }

    if (!whatsapp) {
      return NextResponse.json(
        { error: 'Por favor, ingresá tu número de WhatsApp comercial.' },
        { status: 400 }
      )
    }

    if (!country) {
      return NextResponse.json(
        { error: 'Por favor, seleccioná tu país de operación.' },
        { status: 400 }
      )
    }

    const role: 'minorista' | 'mayorista' = ALLOWED_ROLES.has(rawRole)
      ? (rawRole as 'minorista' | 'mayorista')
      : 'minorista'

    if (!acceptTerms) {
      return NextResponse.json(
        { error: 'Debés aceptar los Términos y Condiciones y la Política de Privacidad.' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config })

    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    if (existing.docs && existing.docs.length > 0) {
      return NextResponse.json(
        {
          error:
            'Ya existe una cuenta registrada con ese correo electrónico. Intentá iniciar sesión.',
        },
        { status: 409 }
      )
    }

    const fullName = `${firstName} ${lastName}`.trim()
    const activationToken = crypto.randomBytes(32).toString('hex')
    const activationTokenExpires = new Date(Date.now() + FIVE_DAYS_MS).toISOString()

    const created = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        email,
        password,
        firstName,
        lastName,
        name: fullName,
        agencyName,
        company: agencyName,
        whatsapp,
        phone: whatsapp,
        country,
        role,
        interests: interests as any,
        approvalStatus: 'pending',
        activationToken,
        activationTokenExpires,
        invitedAt: new Date().toISOString(),
        registeredAt: new Date().toISOString(),
        verified: false,
      } as any,
    })

    // Enviar correo de activación (plazo 5 días) conservando la URL de retorno `redirect`
    const activationMsg = buildActivationInviteMessage({
      to: email,
      firstName,
      role,
      agencyName,
      activationToken,
      redirectUrl,
    })
    void sendGmailMessage(activationMsg).catch((err) => {
      console.error('[API /api/auth/register] Error enviando enlace de activación:', err)
    })

    void sendRegistrationPendingEmail({
      to: email,
      firstName,
      agencyName,
    }).catch((err) => {
      console.error('[API /api/auth/register] Error enviando email de recepción:', err)
    })

    return NextResponse.json(
      {
        ok: true,
        userId: created.id,
        approvalStatus: 'pending',
        redirectUrl: redirectUrl || '/comunidad/dashboard',
        message:
          '¡Solicitud recibida! Te enviamos un correo para activar tu cuenta (plazo: 5 días).',
      },
      { status: 201 }
    )
  } catch (err: any) {
    console.error('[API /api/auth/register] Error:', err)
    const msg =
      err?.data?.errors?.[0]?.message ||
      err?.message ||
      'No pudimos completar el registro. Intentá nuevamente.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
