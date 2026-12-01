import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isGmailConfigured, sendItineraryCopyEmail } from '@/lib/gmailMailer'

/**
 * POST /api/ai/itinerary/email
 * Envía al correo del agente logueado una copia del itinerario generado.
 */
export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user || !(user as any)?.email) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    const destination = typeof body?.destination === 'string' ? body.destination.trim() : ''
    const plainText = typeof body?.plainText === 'string' ? body.plainText.trim() : ''

    if (!destination || !plainText) {
      return NextResponse.json(
        { error: 'Faltan datos del itinerario para enviar.' },
        { status: 400 }
      )
    }

    if (!isGmailConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'El envío por email (Gmail API) aún no está configurado en el servidor. Podés usar el botón "Copiar itinerario completo".',
        },
        { status: 503 }
      )
    }

    const result = await sendItineraryCopyEmail({
      to: (user as any).email,
      firstName: (user as any).firstName || (user as any).name,
      destination,
      plainText,
    })

    if (result.status !== 'sent') {
      return NextResponse.json(
        { ok: false, error: result.error || 'No se pudo enviar el correo.' },
        { status: 502 }
      )
    }

    return NextResponse.json({
      ok: true,
      message: `Enviamos una copia del itinerario a ${(user as any).email}.`,
    })
  } catch (err: any) {
    console.error('[API /api/ai/itinerary/email] Error:', err)
    return NextResponse.json(
      { error: 'Error al enviar el correo con el itinerario.' },
      { status: 500 }
    )
  }
}
