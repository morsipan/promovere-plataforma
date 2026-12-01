import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { sendAccountActivatedEmail } from '@/lib/gmailMailer'

/**
 * POST /api/auth/complete-activation
 * Completa la activación de una cuenta invitada desde Notion:
 * - Encripta y guarda la nueva contraseña en Payload CMS.
 * - Limpia `activationToken` y `activationTokenExpires`.
 * - Cambia `approvalStatus` a `'approved'`, marca `verified: true` y registra `activatedAt`.
 * - Sincroniza el estado activo hacia Notion (`afterChange` de Users).
 * - Dispara el Correo 2 (Confirmación de Cuenta Activada) vía `gmailMailer.ts`.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const token = typeof body?.token === 'string' ? body.token.trim() : ''
    const password = typeof body?.password === 'string' ? body.password : ''
    const acceptTerms = Boolean(body?.acceptTerms)

    if (!token || token.length < 16) {
      return NextResponse.json(
        { error: 'Token de activación inválido.' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 8 caracteres.' },
        { status: 400 }
      )
    }

    if (!acceptTerms) {
      return NextResponse.json(
        { error: 'Debés aceptar los Términos y Condiciones y la Política de Privacidad.' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'users',
      where: {
        activationToken: { equals: token },
      } as any,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const found = res.docs?.[0] as any
    if (!found) {
      return NextResponse.json(
        { error: 'El enlace de activación es inválido o ya fue utilizado.' },
        { status: 404 }
      )
    }

    const expiresTs = found.activationTokenExpires
      ? new Date(found.activationTokenExpires).getTime()
      : 0

    if (!expiresTs || Number.isNaN(expiresTs) || expiresTs < Date.now()) {
      return NextResponse.json(
        { error: 'El enlace de activación expiró. Solicitá un nuevo enlace a nuestro equipo.' },
        { status: 410 }
      )
    }

    const nowIso = new Date().toISOString()

    // Actualiza contraseña encriptada, limpia token, aprueba cuenta y dispara Notion sync en afterChange
    await payload.update({
      collection: 'users',
      id: found.id,
      overrideAccess: true,
      context: { skipApprovalWelcomeEmail: true },
      data: {
        password,
        approvalStatus: 'approved',
        verified: true,
        activatedAt: nowIso,
        activationToken: null,
        activationTokenExpires: null,
      } as any,
    })

    // Disparar Correo 2 (Confirmación de Activación de Cuenta) no bloqueante
    if (found.email) {
      void sendAccountActivatedEmail({
        to: found.email,
        firstName: found.firstName || (found.name ? String(found.name).split(' ')[0] : ''),
        role: found.role,
        agencyName: found.agencyName || found.company,
      }).catch((err) => {
        console.error('[API complete-activation] Error enviando Correo 2:', err)
      })
    }

    return NextResponse.json({
      ok: true,
      message: '¡Tu cuenta fue activada correctamente! Ya podés iniciar sesión.',
    })
  } catch (err: any) {
    console.error('[API complete-activation] Error:', err)
    return NextResponse.json(
      { error: 'No pudimos completar la activación. Intentá nuevamente.' },
      { status: 500 }
    )
  }
}
