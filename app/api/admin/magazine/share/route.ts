import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { canAccessMagazine } from '@/lib/magazineAccess'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const authRes = await payload.auth({ headers: req.headers }).catch(() => null)
    const user = authRes?.user as {
      id?: string | number
      role?: string
      email?: string
      canAccessMagazine?: boolean
    } | null

    if (!canAccessMagazine(user)) {
      return NextResponse.json(
        { error: 'Acceso denegado. No tenés permisos para compartir esta edición.' },
        { status: 403 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const editionId = body?.editionId
    const enabled = Boolean(body?.enabled)

    if (!editionId) {
      return NextResponse.json({ error: 'Falta editionId.' }, { status: 400 })
    }

    const existing = (await payload.findByID({
      collection: 'magazine-editions',
      id: editionId,
      depth: 0,
      overrideAccess: true,
    })) as any

    if (!existing) {
      return NextResponse.json({ error: 'Edición no encontrada.' }, { status: 404 })
    }

    const existingToken =
      typeof existing.publicShareToken === 'string' ? existing.publicShareToken.trim() : ''
    const nextToken =
      existingToken || (enabled ? crypto.randomBytes(12).toString('hex') : '')

    await payload.update({
      collection: 'magazine-editions',
      id: existing.id,
      data: {
        publicShareEnabled: enabled,
        ...(nextToken ? { publicShareToken: nextToken } : {}),
      } as any,
      overrideAccess: true,
      context: { isMagazinePublish: true },
    })

    try {
      revalidatePath('/magazine-preview')
      if (nextToken) {
        revalidatePath(`/magazine/share/${nextToken}`)
      }
    } catch {}

    return NextResponse.json({
      ok: true,
      enabled,
      token: nextToken,
      sharePath: nextToken ? `/magazine/share/${nextToken}` : '',
    })
  } catch (err: any) {
    console.error('[magazine/share] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'Error al actualizar el enlace público.' },
      { status: 500 }
    )
  }
}
