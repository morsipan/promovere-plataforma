import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  getRoleCapabilitiesState,
  saveRoleCapabilitiesState,
  type RoleKey,
} from '@/lib/roleCapabilitiesServer'

const VALID_ROLES = new Set<RoleKey>(['admin', 'editor', 'gestor', 'mayorista', 'minorista'])
const PROTECTED_PM_EMAIL = 'projectmanager@promovere.com.ar'

async function requireAdmin(request: Request) {
  const payload = await getPayload({ config })
  const authResult = await payload.auth({ headers: request.headers })
  const user = authResult?.user as {
    id: string | number
    role?: string
    email?: string
    name?: string
  } | null
  if (!user || user.role !== 'admin') {
    return { payload, user: null }
  }
  return { payload, user }
}

export async function GET(request: Request) {
  try {
    const { payload, user } = await requireAdmin(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const [capsState, usersRes] = await Promise.all([
      getRoleCapabilitiesState({ bypassCache: true }),
      payload.find({
        collection: 'users',
        limit: 150,
        sort: 'name',
        depth: 0,
        overrideAccess: true,
      }),
    ])

    const users = (usersRes?.docs || []).map((u: any) => ({
      id: u.id,
      name: u.name || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email,
      email: u.email || '',
      role: (u.role || 'minorista') as RoleKey,
      agencyName: u.agencyName || u.company || '',
      approvalStatus: u.approvalStatus || 'approved',
      isProtectedPm: String(u.email || '').toLowerCase() === PROTECTED_PM_EMAIL,
    }))

    return NextResponse.json({
      ok: true,
      matrix: capsState.matrix,
      updatedByEmail: capsState.updatedByEmail,
      updatedAt: capsState.updatedAt,
      users,
      currentUserId: user.id,
      currentUserEmail: user.email || '',
    })
  } catch (err) {
    console.error('[GET /api/admin/roles-capabilities] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo cargar la configuración de roles y capacidades.' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const { payload, user } = await requireAdmin(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const body = (await request.json().catch(() => null)) as
      | { action: 'updateCapabilities'; matrix: unknown }
      | { action: 'updateUserRole'; userId: string | number; role: string }
      | null

    if (!body || typeof body !== 'object' || !('action' in body)) {
      return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 })
    }

    if (body.action === 'updateCapabilities') {
      const saved = await saveRoleCapabilitiesState(
        body.matrix,
        user.email || user.name || 'admin',
      )
      return NextResponse.json({
        ok: true,
        matrix: saved.matrix,
        updatedByEmail: saved.updatedByEmail,
        updatedAt: saved.updatedAt,
      })
    }

    if (body.action === 'updateUserRole') {
      const nextRole = String(body.role || '').trim().toLowerCase() as RoleKey
      if (!VALID_ROLES.has(nextRole)) {
        return NextResponse.json(
          { error: 'Rol inválido. Valores permitidos: admin, editor, gestor, mayorista, minorista.' },
          { status: 400 },
        )
      }

      if (body.userId === undefined || body.userId === null || String(body.userId).trim() === '') {
        return NextResponse.json({ error: 'Falta identificar el usuario.' }, { status: 400 })
      }

      const targetUser = (await payload
        .findByID({
          collection: 'users',
          id: body.userId,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as any

      if (!targetUser) {
        return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 })
      }

      const targetEmail = String(targetUser.email || '').toLowerCase()
      if (targetEmail === PROTECTED_PM_EMAIL && nextRole !== 'admin') {
        return NextResponse.json(
          {
            error:
              'La cuenta projectmanager@promovere.com.ar es una cuenta protegida de gestión y debe mantener el rol Administrador.',
          },
          { status: 400 },
        )
      }

      if (String(targetUser.id) === String(user.id) && nextRole !== 'admin') {
        return NextResponse.json(
          {
            error:
              'No podés quitarte el rol Administrador a vos mismo para evitar bloqueos de acceso.',
          },
          { status: 400 },
        )
      }

      const updated = (await payload.update({
        collection: 'users',
        id: targetUser.id,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: { role: nextRole },
      })) as any

      return NextResponse.json({
        ok: true,
        user: {
          id: updated.id,
          name: updated.name || updated.email,
          email: updated.email,
          role: updated.role,
        },
      })
    }

    return NextResponse.json({ error: 'Acción no reconocida.' }, { status: 400 })
  } catch (err) {
    console.error('[PATCH /api/admin/roles-capabilities] Error:', err)
    return NextResponse.json(
      { error: 'No se pudieron guardar los cambios solicitados.' },
      { status: 500 },
    )
  }
}
