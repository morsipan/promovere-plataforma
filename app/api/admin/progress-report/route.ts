import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  getProgressReportOverrides,
  saveProgressReportOverrides,
} from '@/lib/progressReportStore'

async function requireAdmin(request: Request) {
  const payload = await getPayload({ config })
  const authResult = await payload.auth({ headers: request.headers })
  const user = authResult?.user as { role?: string; email?: string; name?: string } | null
  if (!user || user.role !== 'admin') {
    return null
  }
  return user
}

export async function GET(request: Request) {
  try {
    const adminUser = await requireAdmin(request)
    if (!adminUser) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const overrides = await getProgressReportOverrides()
    return NextResponse.json({ ok: true, overrides })
  } catch (err) {
    console.error('[GET /api/admin/progress-report] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo cargar el estado del reporte.' },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireAdmin(request)
    if (!adminUser) {
      return NextResponse.json(
        { error: 'Acceso restringido únicamente a administradores.' },
        { status: 403 },
      )
    }

    const body = (await request.json().catch(() => null)) as {
      stageProgress?: number | null
      executiveNote?: string
      itemStatuses?: Record<string, string>
      itemNotes?: Record<string, string>
    } | null

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 })
    }

    const updatedBy = adminUser.name?.trim() || adminUser.email?.trim() || 'admin'
    const overrides = await saveProgressReportOverrides(body, updatedBy)

    return NextResponse.json({ ok: true, overrides })
  } catch (err) {
    console.error('[POST /api/admin/progress-report] Error:', err)
    return NextResponse.json(
      { error: 'No se pudieron guardar los cambios del reporte.' },
      { status: 500 },
    )
  }
}
