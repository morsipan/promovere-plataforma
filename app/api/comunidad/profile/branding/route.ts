import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getMediaUrl } from '@/lib/media'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/

export interface BrandColorInput {
  label?: string
  hex: string
}

function sanitizeBrandColors(raw: unknown): BrandColorInput[] | null {
  if (!Array.isArray(raw)) return null
  const out: BrandColorInput[] = []
  for (const item of raw.slice(0, 3)) {
    if (!item || typeof item !== 'object') continue
    const rawHex = typeof (item as any).hex === 'string' ? (item as any).hex.trim().toUpperCase() : ''
    if (!HEX_REGEX.test(rawHex)) {
      throw new Error(`Color hexadecimal inválido: "${rawHex}". Usá el formato #RRGGBB (ej: #D32F2F).`)
    }
    const rawLabel =
      typeof (item as any).label === 'string' ? (item as any).label.trim().slice(0, 40) : ''
    out.push({
      label: rawLabel || undefined,
      hex: rawHex,
    })
  }
  return out
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'No autenticado.' }, { status: 401 })
    }

    const contentType = request.headers.get('content-type') || ''
    const updateData: Record<string, any> = {}
    let uploadedMedia: any = null

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('file')
      const removeLogo = formData.get('removeLogo') === 'true'
      const brandColorsRaw = formData.get('brandColors')

      if (removeLogo) {
        updateData.agencyLogo = null
      } else if (file instanceof File && file.size > 0) {
        if (!ALLOWED_TYPES.has(file.type)) {
          return NextResponse.json(
            { error: 'Formato no permitido para el logo. Usá PNG, JPG o WebP.' },
            { status: 400 },
          )
        }
        if (file.size > MAX_SIZE_BYTES) {
          return NextResponse.json(
            { error: 'El logo supera el tamaño máximo de 5 MB.' },
            { status: 400 },
          )
        }

        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')

        uploadedMedia = await payload.create({
          collection: 'media',
          data: {
            alt: `Logo de agencia - ${(user as any).agencyName || (user as any).company || user.name || user.email}`,
          },
          file: {
            data: buffer,
            mimetype: file.type,
            name: `agency-logo-${user.id}-${Date.now()}-${safeName}`,
            size: file.size,
          },
          overrideAccess: true,
        })

        updateData.agencyLogo = uploadedMedia.id
      }

      if (typeof brandColorsRaw === 'string' && brandColorsRaw.trim()) {
        try {
          const parsed = JSON.parse(brandColorsRaw)
          const sanitized = sanitizeBrandColors(parsed)
          if (sanitized !== null) {
            updateData.brandColors = sanitized
          }
        } catch (err: any) {
          return NextResponse.json(
            { error: err?.message || 'Colores de marca inválidos.' },
            { status: 400 },
          )
        }
      }
    } else {
      const body = await request.json().catch(() => null)
      if (!body || typeof body !== 'object') {
        return NextResponse.json({ error: 'Solicitud inválida.' }, { status: 400 })
      }

      if (body.removeLogo === true) {
        updateData.agencyLogo = null
      }

      if (body.brandColors !== undefined) {
        try {
          const sanitized = sanitizeBrandColors(body.brandColors)
          if (sanitized === null) {
            return NextResponse.json(
              { error: 'brandColors debe ser una lista de hasta 3 colores.' },
              { status: 400 },
            )
          }
          updateData.brandColors = sanitized
        } catch (err: any) {
          return NextResponse.json(
            { error: err?.message || 'Colores de marca inválidos.' },
            { status: 400 },
          )
        }
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No se recibieron cambios de branding para guardar.' },
        { status: 400 },
      )
    }

    const updatedUser = (await payload.update({
      collection: 'users',
      id: user.id,
      data: updateData,
      depth: 1,
      overrideAccess: true,
      context: { skipNotionSync: true },
    })) as any

    const finalLogo = uploadedMedia || updatedUser?.agencyLogo || null
    const finalColors = Array.isArray(updatedUser?.brandColors)
      ? updatedUser.brandColors.map((c: any) => ({
          label: c?.label || '',
          hex: c?.hex || '',
        }))
      : []

    return NextResponse.json({
      ok: true,
      agencyLogo: finalLogo,
      agencyLogoUrl: finalLogo ? getMediaUrl(finalLogo, '') : '',
      brandColors: finalColors,
    })
  } catch (err: any) {
    console.error('[POST /api/comunidad/profile/branding] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'No se pudo actualizar el branding de tu agencia.' },
      { status: 500 },
    )
  }
}
