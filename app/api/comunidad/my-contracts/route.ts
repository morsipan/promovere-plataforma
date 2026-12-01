import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer'

function isMayoristaOrAdmin(user: any): boolean {
  const role = user?.role
  return role === 'mayorista' || role === 'admin'
}

export async function GET() {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión para acceder a Mis Contratos.' },
        { status: 401 },
      )
    }

    if (!isMayoristaOrAdmin(user)) {
      return NextResponse.json(
        { error: 'Acceso restringido exclusivamente a operadores mayoristas autorizados.' },
        { status: 403 },
      )
    }

    const res = await payload.find({
      collection: 'contracts',
      where: {
        agent: {
          equals: user.id,
        },
      },
      depth: 1,
      sort: '-updatedAt',
      limit: 100,
      overrideAccess: true,
    })

    const contracts = (res?.docs || []).map((doc: any) => {
      const rep =
        typeof doc.representation === 'object' && doc.representation !== null
          ? {
              id: doc.representation.id,
              title: doc.representation.title || '',
              brand: doc.representation.brand || '',
              country: doc.representation.country || '',
            }
          : null

      const attachment =
        typeof doc.attachment === 'object' && doc.attachment !== null
          ? {
              id: doc.attachment.id,
              url: doc.attachment.url || '',
              filename: doc.attachment.filename || 'contrato.pdf',
              mimeType: doc.attachment.mimeType || 'application/pdf',
            }
          : null

      return {
        id: doc.id,
        title: doc.title,
        status: doc.status || 'activo',
        brandName: doc.brandName || rep?.brand || rep?.title || 'Marca Promovêre',
        representation: rep,
        startDate: doc.startDate || null,
        endDate: doc.endDate || null,
        operationalConditions: doc.operationalConditions || '',
        attachment,
        updatedAt: doc.updatedAt,
      }
    })

    return NextResponse.json({ ok: true, contracts })
  } catch (err) {
    console.error('[GET /api/comunidad/my-contracts] Error:', err)
    return NextResponse.json(
      { error: 'No se pudieron cargar los contratos asignados.' },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión para solicitar una actualización.' },
        { status: 401 },
      )
    }

    if (!isMayoristaOrAdmin(user)) {
      return NextResponse.json(
        { error: 'Acceso restringido exclusivamente a operadores mayoristas.' },
        { status: 403 },
      )
    }

    const body = await request.json().catch(() => null)
    const contractTitle =
      typeof body?.contractTitle === 'string' ? body.contractTitle.trim().slice(0, 160) : ''
    const brandName =
      typeof body?.brandName === 'string' ? body.brandName.trim().slice(0, 120) : ''
    const message =
      typeof body?.message === 'string' ? body.message.trim().slice(0, 800) : ''

    const fullName =
      (user as any).name ||
      [(user as any).firstName, (user as any).lastName].filter(Boolean).join(' ') ||
      user.email
    const agencyName = (user as any).agencyName || (user as any).company || ''

    const reason = brandName
      ? `Solicitud de actualización de contrato — ${brandName}`
      : 'Solicitud de actualización de contrato / Contacto ejecutivo'

    const notesLines = [
      contractTitle ? `Contrato: ${contractTitle}` : null,
      brandName ? `Marca / Representación: ${brandName}` : null,
      `Solicitado desde: /comunidad/dashboard/contratos`,
      message ? `Mensaje del mayorista:\n${message}` : 'El mayorista solicitó contacto con su ejecutivo para actualizar o revisar este acuerdo.',
    ].filter(Boolean)

    const inquiry = await payload.create({
      collection: 'inquiries',
      overrideAccess: true,
      data: {
        name: fullName,
        email: user.email,
        agencyName,
        source: 'comunidad',
        status: 'pendiente',
        reason,
        notes: notesLines.join('\n\n'),
      },
    })

    void recordAnalyticsEventServer({
      eventType: 'conversion',
      path: '/comunidad/dashboard/contratos',
      label: `contrato:solicitud_actualizacion`,
      section: 'contratos_mayoristas',
      device: inferDeviceFromUserAgent(request.headers.get('user-agent')),
      userId: user.id,
      metadata: {
        brandName: brandName || 'general',
        contractTitle: contractTitle || 'general',
      },
    })

    return NextResponse.json({
      ok: true,
      inquiryId: inquiry.id,
      message: 'Tu solicitud fue enviada al equipo ejecutivo de Promovêre.',
    })
  } catch (err) {
    console.error('[POST /api/comunidad/my-contracts] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo registrar tu solicitud. Intentá nuevamente.' },
      { status: 500 },
    )
  }
}
