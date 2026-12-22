import fs from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '@payload-config'
import { getMediaUrl } from '@/lib/media'
import { canAccessMagazine } from '@/lib/magazineAccess'
import { getVercelBlobToken } from '@/lib/blob'
import { renderEditorialPagePng } from '@/lib/magazineRenderer'

export const dynamic = 'force-dynamic'

function extractMediaId(media: unknown): number | string | null {
  if (typeof media === 'number' || typeof media === 'string') return media
  if (typeof media === 'object' && media !== null && 'id' in media) {
    const idVal = (media as { id?: unknown }).id
    if (typeof idVal === 'number' || typeof idVal === 'string') return idVal
  }
  return null
}

async function loadMediaBuffer(
  media: any,
  requestOrigin: string,
  cookieHeader: string | null,
  warnings: string[],
  pageLabel: string
): Promise<Buffer | null> {
  if (!media) return null

  const filename =
    typeof media === 'object' && typeof media.filename === 'string'
      ? media.filename.trim()
      : typeof media === 'string' && media.includes('/api/media/file/')
        ? decodeURIComponent(media.split('/api/media/file/')[1].split('?')[0].trim())
        : ''

  // 1. Intentar leer desde disco local si existe filename
  if (filename) {
    const candidates = [
      path.resolve(process.cwd(), 'public/media', filename),
      path.resolve('/tmp/media', filename),
    ]
    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate)) {
          return fs.readFileSync(candidate)
        }
      } catch {}
    }
  }

  // 2. Intentar leer directamente desde Vercel Blob privado si está configurado
  const blobToken = getVercelBlobToken()
  const rawUrl =
    typeof media === 'object' && typeof media.url === 'string'
      ? media.url.trim()
      : typeof media === 'string'
        ? media.trim()
        : ''
  if (blobToken && (filename || rawUrl.includes('blob.vercel-storage.com'))) {
    try {
      const { get } = await import('@vercel/blob')
      const target = rawUrl.includes('blob.vercel-storage.com') ? rawUrl : filename
      const result = await get(target, {
        access: process.env.BLOB_ACCESS === 'public' ? 'public' : 'private',
        token: blobToken,
      })
      if (result && result.statusCode === 200 && result.stream) {
        const reader = result.stream.getReader()
        const chunks: Uint8Array[] = []
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          if (value) chunks.push(value)
        }
        return Buffer.concat(chunks.map((c) => Buffer.from(c)))
      }
    } catch (err) {
      console.warn(`[magazine/publish] Vercel Blob get() falló para ${pageLabel}:`, err)
    }
  }

  // 3. Descargar vía URL pública o /api/media/file/[filename] reenviando cookies
  const url = getMediaUrl(media, '')
  if (!url) {
    warnings.push(`${pageLabel}: el recurso multimedia no tiene URL ni archivo disponible.`)
    return null
  }
  const absoluteUrl = url.startsWith('http')
    ? url
    : `${requestOrigin}${url.startsWith('/') ? '' : '/'}${url}`

  try {
    const fetchHeaders: Record<string, string> = {}
    if (cookieHeader && absoluteUrl.startsWith(requestOrigin)) {
      fetchHeaders.cookie = cookieHeader
    }
    const res = await fetch(absoluteUrl, { cache: 'no-store', headers: fetchHeaders })
    if (!res.ok) {
      const msg = `${pageLabel}: no se pudo cargar media (${res.status}) desde ${url}.`
      console.warn('[magazine/publish]', msg)
      warnings.push(msg)
      return null
    }
    const arrayBuf = await res.arrayBuffer()
    return Buffer.from(arrayBuf)
  } catch (err) {
    const msg = `${pageLabel}: error descargando media desde ${url}.`
    console.warn('[magazine/publish]', msg, err)
    warnings.push(msg)
    return null
  }
}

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
        { error: 'Acceso denegado. No tenés permisos para publicar el Magazine.' },
        { status: 403 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const editionId = body?.editionId
    if (!editionId) {
      return NextResponse.json({ error: 'Falta editionId para publicar.' }, { status: 400 })
    }

    const edition = (await payload.findByID({
      collection: 'magazine-editions',
      id: editionId,
      depth: 3,
      overrideAccess: true,
    })) as any

    if (!edition) {
      return NextResponse.json({ error: 'Edición de Magazine no encontrada.' }, { status: 404 })
    }

    const requestOrigin = new URL(req.url).origin
    const cookieHeader = req.headers.get('cookie')
    const rawPages: any[] = Array.isArray(edition.pages) ? edition.pages : []
    const totalPages = rawPages.length
    const slugSafe = String(edition.slug || `edicion-${edition.id}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
    const stamp = Date.now()

    const warnings: string[] = []
    const updatedPages: any[] = []
    let convertedCount = 0

    for (let idx = 0; idx < rawPages.length; idx++) {
      const p = rawPages[idx]
      const pageNum =
        typeof p?.pageNumber === 'number' && p.pageNumber > 0 ? p.pageNumber : idx + 1
      const pageLabel = `Pág. ${pageNum}`
      const sourceType = String(p?.sourceType || 'editorial_blog')
      const pageType = String(p?.pageType || 'destination')
      const blogPost = p?.blogPost && typeof p.blogPost === 'object' ? p.blogPost : null

      let publishedImageId: number | string | null = extractMediaId(p?.publishedImage)

      // 1. Origen: Imagen directa desde Media
      if (sourceType === 'direct_image' && p?.image) {
        const directId = extractMediaId(p.image)
        const mime = typeof p.image === 'object' ? String(p.image.mimeType || '') : ''
        if (directId && !mime.includes('pdf')) {
          publishedImageId = directId
          convertedCount++
        }
      }

      // 2. Origen: PDF de diseño -> convertir hoja del PDF a PNG en Media
      if (sourceType === 'pdf_design' && p?.pdfFile) {
        const pdfBuf = await loadMediaBuffer(
          p.pdfFile,
          requestOrigin,
          cookieHeader,
          warnings,
          pageLabel
        )
        const pdfPageIdx = Math.max(0, (Number(p?.pdfPageIndex) || 1) - 1)
        let pagePng: Buffer | null = null

        if (pdfBuf) {
          try {
            pagePng = await sharp(pdfBuf, { density: 150, page: pdfPageIdx })
              .resize(1080, 1440, { fit: 'inside', withoutEnlargement: true })
              .png({ compressionLevel: 8 })
              .toBuffer()
          } catch {
            warnings.push(
              `${pageLabel}: el entorno del servidor no rasterizó el PDF nativamente; se generó lámina editorial PNG con tipografía Baloo Da 2 / Roboto.`
            )
          }
        }

        if (!pagePng) {
          const pdfName =
            typeof p.pdfFile === 'object' && p.pdfFile.filename
              ? String(p.pdfFile.filename)
              : 'Documento PDF de diseño'
          pagePng = await renderEditorialPagePng({
            pageNumber: pageNum,
            totalPages,
            pageType,
            editionNumber: String(edition.editionNumber || 'Edición #01'),
            periodLabel: String(edition.periodLabel || ''),
            kicker: String(p?.destinationLabel || 'PDF de Diseño'),
            title: String(p?.title || pdfName),
            subtitle: String(
              p?.subtitle || `Hoja ${pdfPageIdx + 1} del archivo ${pdfName}`
            ),
            body: '',
            adBrand: String(p?.adBrand || ''),
            adStatus: String(p?.adStatus || 'active'),
            sourceLabel: 'PDF de Diseño',
            photoBuffer: null,
            requestOrigin,
          })
        }

        const createdMedia = await payload.create({
          collection: 'media',
          data: {
            alt: `${edition.title || 'Magazine'} — Página ${pageNum} (PDF)`,
          },
          file: {
            data: pagePng,
            mimetype: 'image/png',
            name: `magazine-${slugSafe}-p${String(pageNum).padStart(2, '0')}-${stamp}.png`,
            size: pagePng.length,
          },
          overrideAccess: true,
        })
        publishedImageId = createdMedia.id
        convertedCount++
      }

      // 3. Origen: Editorial / Nota del Blog (o sin imagen directa aún) -> generar lámina PNG con Baloo Da 2 / Roboto
      if (
        sourceType !== 'pdf_design' &&
        !(
          sourceType === 'direct_image' &&
          publishedImageId &&
          publishedImageId === extractMediaId(p?.image)
        )
      ) {
        const photoMedia =
          p?.image ||
          (blogPost ? blogPost.coverImage || blogPost.coverImageUrl : null) ||
          (pageType === 'cover' ? edition.coverImage : null)

        const photoBuffer = photoMedia
          ? await loadMediaBuffer(
              photoMedia,
              requestOrigin,
              cookieHeader,
              warnings,
              pageLabel
            )
          : null

        const pagePng = await renderEditorialPagePng({
          pageNumber: pageNum,
          totalPages,
          pageType,
          editionNumber: String(edition.editionNumber || 'Edición #01'),
          periodLabel: String(edition.periodLabel || ''),
          kicker: String(
            p?.destinationLabel ||
              blogPost?.category ||
              (pageType === 'ad' ? p?.adBrand || 'Espacio Partner' : 'Promo News')
          ),
          title: String(p?.title || blogPost?.title || `Página ${pageNum}`),
          subtitle: String(p?.subtitle || blogPost?.excerpt || ''),
          body: String(p?.body || ''),
          adBrand: String(p?.adBrand || ''),
          adStatus: String(p?.adStatus || 'active'),
          sourceLabel: blogPost
            ? 'Nota de Blog'
            : pageType === 'ad'
              ? 'Espacio Partner'
              : 'Editorial',
          photoBuffer,
          requestOrigin,
        })

        const createdMedia = await payload.create({
          collection: 'media',
          data: {
            alt: `${edition.title || 'Magazine'} — Página ${pageNum}`,
          },
          file: {
            data: pagePng,
            mimetype: 'image/png',
            name: `magazine-${slugSafe}-p${String(pageNum).padStart(2, '0')}-${stamp}.png`,
            size: pagePng.length,
          },
          overrideAccess: true,
        })
        publishedImageId = createdMedia.id
        convertedCount++
      }

      updatedPages.push({
        id: p.id,
        pageNumber: p.pageNumber,
        pageType: p.pageType,
        destinationLabel: p.destinationLabel,
        sourceType: p.sourceType || 'editorial_blog',
        pdfPageIndex: p.pdfPageIndex || 1,
        pdfFile: extractMediaId(p.pdfFile),
        blogPost: extractMediaId(p.blogPost),
        adBrand: p.adBrand,
        adStatus: p.adStatus,
        title: p.title,
        subtitle: p.subtitle,
        body: p.body,
        image: extractMediaId(p.image),
        videoFile: extractMediaId(p.videoFile),
        hotspots: Array.isArray(p.hotspots)
          ? p.hotspots.map((hs: any) => ({
              id: hs.id,
              label: hs.label,
              zoneType: hs.zoneType || 'custom',
              x: hs.x,
              y: hs.y,
              width: hs.width,
              height: hs.height,
              hasLink: Boolean(hs.hasLink),
              showBadge: Boolean(hs.showBadge),
              url: hs.url,
            }))
          : [],
        publishedImage: publishedImageId,
        ctaLabel: p.ctaLabel,
        externalUrl: p.externalUrl,
      })
    }

    const nowIso = new Date().toISOString()
    const summaryLog = [
      `Publicación generada: ${convertedCount}/${totalPages} páginas convertidas a imágenes en Media (Baloo Da 2 / Roboto).`,
      warnings.length > 0
        ? `Avisos (${warnings.length}): ${warnings.slice(0, 3).join(' | ')}`
        : 'Sin advertencias.',
    ].join('\n')

    await payload.update({
      collection: 'magazine-editions',
      id: edition.id,
      data: {
        pages: updatedPages as any,
        publishState: 'published_ready',
        lastPublishedAt: nowIso,
        publishedPagesCount: convertedCount,
        publishLog: summaryLog,
      },
      overrideAccess: true,
      context: { isMagazinePublish: true },
    })

    try {
      revalidatePath('/magazine-preview')
      if (edition.publicShareToken) {
        revalidatePath(`/magazine/share/${edition.publicShareToken}`)
      }
    } catch {}

    const previewPublishedUrl = edition.slug
      ? `/magazine-preview?edition=${encodeURIComponent(edition.slug)}&mode=published`
      : `/magazine-preview?id=${encodeURIComponent(String(edition.id))}&mode=published`

    return NextResponse.json({
      ok: true,
      editionId: edition.id,
      publishedPagesCount: convertedCount,
      totalPages,
      lastPublishedAt: nowIso,
      warnings,
      previewPublishedUrl,
    })
  } catch (err: any) {
    console.error('[magazine/publish] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'Error al generar la edición final del Magazine.' },
      { status: 500 }
    )
  }
}
