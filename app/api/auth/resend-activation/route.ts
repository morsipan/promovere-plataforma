import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildActivationInviteMessage, sendGmailMessage } from '@/lib/gmailMailer'
import { sanitizeRedirectPath } from '@/lib/safeRedirect'
import { ACTIVATION_GRACE_DAYS } from '@/lib/accountActivation'

const FIVE_DAYS_MS = ACTIVATION_GRACE_DAYS * 24 * 60 * 60 * 1000

/**
 * POST /api/auth/resend-activation
 * Permite al usuario logueado que aún no verificó su correo solicitar un reenvío
 * del enlace de activación (válido por 5 días), conservando el parámetro `redirect`.
 */
export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'No autenticado.' }, { status: 401 })
    }

    const u = user as any
    if (u.verified || u.activatedAt) {
      return NextResponse.json({
        ok: true,
        alreadyVerified: true,
        message: 'Tu cuenta ya se encuentra activada.',
      })
    }

    const body = await request.json().catch(() => ({}))
    const redirectUrl = sanitizeRedirectPath(body?.redirectUrl)

    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + FIVE_DAYS_MS).toISOString()

    await payload.update({
      collection: 'users',
      id: u.id,
      overrideAccess: true,
      context: { skipNotionSync: true, skipApprovalWelcomeEmail: true },
      data: {
        activationToken: token,
        activationTokenExpires: expiresAt,
        invitedAt: new Date().toISOString(),
      } as any,
    })

    const msg = buildActivationInviteMessage({
      to: u.email,
      firstName: u.firstName || (u.name ? String(u.name).split(' ')[0] : ''),
      role: u.role,
      agencyName: u.agencyName || u.company,
      activationToken: token,
      redirectUrl,
    })

    const result = await sendGmailMessage(msg)

    if (result.status === 'sent') {
      return NextResponse.json({
        ok: true,
        status: 'sent',
        message: `Te enviamos un nuevo enlace de activación a ${u.email}.`,
      })
    }

    if (result.status === 'skipped_not_configured') {
      return NextResponse.json({
        ok: true,
        status: 'skipped_not_configured',
        message:
          'Generamos un nuevo enlace de activación. El envío automático por Gmail aún no está activo en este entorno; si necesitás asistencia, escribinos a marketing@promovere.com.ar.',
      })
    }

    return NextResponse.json(
      {
        error: result.error || 'No se pudo enviar el correo de activación en este momento.',
      },
      { status: 500 }
    )
  } catch (err: any) {
    console.error('[POST /api/auth/resend-activation] Error:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error al reenviar el correo de activación.' },
      { status: 500 }
    )
  }
}
