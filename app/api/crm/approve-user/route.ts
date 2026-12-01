import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * POST /api/crm/approve-user
 * Protegido para `admin` y `editor`.
 * Aprueba o rechaza en 1 clic una solicitud pendiente de Comunidad Promovêre.
 * Al aprobar, el hook `afterChange` de `Users` actualiza Notion y dispara el email de bienvenida segmentado por rol.
 */
export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const role = (user as any)?.role
    if (!role || !['admin', 'editor'].includes(role)) {
      return NextResponse.json(
        { error: 'Acceso restringido a administradores y editores.' },
        { status: 403 }
      )
    }

    const body = await request.json().catch(() => null)
    const userId = body?.userId
    const action = body?.action

    if (!userId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Indicá userId y action ("approve" o "reject").' },
        { status: 400 }
      )
    }

    const nextStatus = action === 'approve' ? 'approved' : 'rejected'

    const updated = await payload.update({
      collection: 'users',
      id: userId,
      overrideAccess: true,
      data: {
        approvalStatus: nextStatus,
        verified: action === 'approve',
      } as any,
    })

    return NextResponse.json({
      ok: true,
      userId: updated.id,
      approvalStatus: nextStatus,
      message:
        action === 'approve'
          ? 'Solicitud aprobada. Se sincronizó Notion y se disparó el correo de bienvenida.'
          : 'Solicitud rechazada correctamente.',
    })
  } catch (err: any) {
    console.error('[CRM ApproveUser] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo actualizar el estado de la solicitud.' },
      { status: 500 }
    )
  }
}
