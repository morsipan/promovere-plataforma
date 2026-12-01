import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * GET /api/auth/validate-activation?token=...
 * Valida un token de activación de cuenta (válido por 7 días) y devuelve datos básicos
 * del contacto para mostrar en `/activar-cuenta`.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = (searchParams.get('token') || '').trim()

    if (!token || token.length < 16) {
      return NextResponse.json(
        { valid: false, reason: 'invalid', error: 'Enlace de activación inválido.' },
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
        {
          valid: false,
          reason: 'invalid',
          error: 'El enlace de activación no existe o ya fue utilizado.',
        },
        { status: 404 }
      )
    }

    if (found.approvalStatus === 'approved') {
      return NextResponse.json(
        {
          valid: false,
          reason: 'already_activated',
          error: 'Esta cuenta ya fue activada. Podés iniciar sesión directamente.',
        },
        { status: 409 }
      )
    }

    const expiresTs = found.activationTokenExpires
      ? new Date(found.activationTokenExpires).getTime()
      : 0

    if (!expiresTs || Number.isNaN(expiresTs) || expiresTs < Date.now()) {
      return NextResponse.json(
        {
          valid: false,
          reason: 'expired',
          error: 'El enlace de activación expiró. Solicitá un nuevo enlace a nuestro equipo.',
        },
        { status: 410 }
      )
    }

    return NextResponse.json({
      valid: true,
      user: {
        name: found.name || [found.firstName, found.lastName].filter(Boolean).join(' '),
        firstName: found.firstName || '',
        email: found.email,
        agencyName: found.agencyName || found.company || '',
        role: found.role || 'minorista',
      },
    })
  } catch (err: any) {
    console.error('[API validate-activation] Error:', err)
    return NextResponse.json(
      { valid: false, reason: 'error', error: 'No se pudo validar el enlace.' },
      { status: 500 }
    )
  }
}
