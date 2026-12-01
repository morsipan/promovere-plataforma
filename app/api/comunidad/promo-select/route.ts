import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer'

function hasPromoSelectAccess(user: any): boolean {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role !== 'mayorista') return false

  const badges: string[] = Array.isArray(user.badges) ? user.badges : []
  const tags: string[] = Array.isArray(user.tags) ? user.tags : []
  return (
    badges.includes('promo_select') ||
    tags.includes('promo_select') ||
    tags.includes('Promo Select')
  )
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión en Comunidad.' },
        { status: 401 },
      )
    }

    const userDoc = (await payload
      .findByID({
        collection: 'users',
        id: user.id,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => user)) as any

    if (!hasPromoSelectAccess(userDoc)) {
      return NextResponse.json(
        {
          error:
            'Solo los operadores mayoristas con insignia oficial Promo Select pueden publicar enlaces en la vidriera.',
        },
        { status: 403 },
      )
    }

    const body = await request.json().catch(() => null)
    const campaignTitle =
      typeof body?.campaignTitle === 'string' ? body.campaignTitle.trim().slice(0, 160) : ''
    const externalPromoUrl =
      typeof body?.externalPromoUrl === 'string' ? body.externalPromoUrl.trim().slice(0, 500) : ''
    const brandName =
      typeof body?.brandName === 'string' ? body.brandName.trim().slice(0, 120) : ''
    const brandOrRepId =
      body?.brandOrRepId !== undefined && body?.brandOrRepId !== null && body?.brandOrRepId !== ''
        ? Number(body.brandOrRepId)
        : undefined

    if (!campaignTitle) {
      return NextResponse.json(
        { error: 'Indicá el título de tu campaña o producto.' },
        { status: 400 },
      )
    }

    if (!externalPromoUrl || !isValidHttpUrl(externalPromoUrl)) {
      return NextResponse.json(
        { error: 'Ingresá una URL válida comenzando con https:// o http://.' },
        { status: 400 },
      )
    }

    const created = await payload.create({
      collection: 'promo-select-links' as any,
      overrideAccess: true,
      data: {
        campaignTitle,
        mayoristaUser: user.id,
        brandOrRep: Number.isFinite(brandOrRepId) ? brandOrRepId : undefined,
        brandName: brandName || undefined,
        externalPromoUrl,
        status: 'pending',
      } as any,
    })

    void recordAnalyticsEventServer({
      eventType: 'conversion',
      path: '/comunidad/dashboard',
      label: 'promo_select:submit_link',
      section: 'promo_select',
      device: inferDeviceFromUserAgent(request.headers.get('user-agent')),
      userId: user.id,
      metadata: {
        campaignTitle,
        brandName: brandName || '',
      },
    })

    return NextResponse.json({
      ok: true,
      linkId: created.id,
      status: 'pending',
      message:
        'Tu enlace fue enviado correctamente y quedó pendiente de aprobación comercial por el equipo de Promovêre.',
    })
  } catch (err) {
    console.error('[POST /api/comunidad/promo-select] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo enviar el enlace de promoción. Intentá nuevamente.' },
      { status: 500 },
    )
  }
}
