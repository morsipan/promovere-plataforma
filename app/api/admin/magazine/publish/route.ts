import fs from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '@payload-config'
import { getMediaUrl } from '@/lib/media'

export const dynamic = 'force-dynamic'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const words = clean.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxCharsPerLine) {
      current = (current + ' ' + word).trim()
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length >= maxLines) break
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\.*$/, '') + '…'
  }
  return lines
}

function extractMediaId(media: unknown): number | string | null {
  if (typeof media === 'number' || typeof media === 'string') return media
  if (typeof media === 'object' && media !== null && 'id' in media) {
    const idVal = (media as { id?: unknown }).id
    if (typeof idVal === 'number' || typeof idVal === 'string') return idVal
  }
  return null
}

async function loadMediaBuffer(media: any, requestOrigin: string): Promise<Buffer | null> {
  if (!media) return null

  // 1. Intentar leer desde disco local si existe filename
  const filename = typeof media === 'object' && typeof media.filename === 'string' ? media.filename : ''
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

  // 2. Descargar vía URL (Blob / S3 / /api/media/file/[filename])
  const url = getMediaUrl(media, '')
  if (!url) return null
  const absoluteUrl = url.startsWith('http') ? url : `${requestOrigin}${url.startsWith('/') ? '' : '/'}${url}`

  try {
    const res = await fetch(absoluteUrl, { cache: 'no-store' })
    if (!res.ok) return null
    const arrayBuf = await res.arrayBuffer()
    return Buffer.from(arrayBuf)
  } catch {
    return null
  }
}

async function renderEditorialPagePng(opts: {
  pageNumber: number
  totalPages: number
  pageType: string
  editionNumber: string
  periodLabel: string
  kicker: string
  title: string
  subtitle: string
  body: string
  sourceLabel: string
  photoBuffer: Buffer | null
}): Promise<Buffer> {
  const W = 1080
  const H = 1440
  const isCover = opts.pageType === 'cover'
  const isAd = opts.pageType === 'ad'

  const titleLines = wrapText(opts.title || `Página ${opts.pageNumber}`, isCover ? 22 : 28, 3)
  const subLines = wrapText(opts.subtitle || '', 44, 3)
  const bodyLines = wrapText(opts.body || '', 54, 5)

  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="72" y="${(isCover ? 980 : 790) + i * (isCover ? 66 : 54)}" fill="${
          isCover ? '#ffffff' : '#4d4e4f'
        }" font-family="sans-serif" font-size="${isCover ? 56 : 44}" font-weight="800">${escapeXml(
          line
        )}</text>`
    )
    .join('')

  const subBaseY = (isCover ? 980 : 790) + titleLines.length * (isCover ? 66 : 54) + 18
  const subSvg = subLines
    .map(
      (line, i) =>
        `<text x="72" y="${subBaseY + i * 36}" fill="${
          isCover ? '#e7e7e8' : '#4d4e4f'
        }" opacity="${isCover ? '0.92' : '0.82'}" font-family="sans-serif" font-size="26" font-weight="500">${escapeXml(
          line
        )}</text>`
    )
    .join('')

  const bodyBaseY = subBaseY + subLines.length * 36 + 26
  const bodySvg =
    !isCover && !isAd
      ? bodyLines
          .map(
            (line, i) =>
              `<text x="72" y="${bodyBaseY + i * 32}" fill="#4d4e4f" opacity="0.72" font-family="sans-serif" font-size="22">${escapeXml(
                line
              )}</text>`
          )
          .join('')
      : ''

  const overlaySvg = isCover
    ? `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="covGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4d4e4f" stop-opacity="0.82"/>
            <stop offset="45%" stop-color="#4d4e4f" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#4d4e4f" stop-opacity="0.94"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#covGrad)"/>
        <line x1="72" y1="88" x2="${W - 72}" y2="88" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
        <text x="72" y="72" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">${escapeXml(
          opts.editionNumber || 'EDICIÓN #01'
        )}</text>
        <text x="${W - 72}" y="72" text-anchor="end" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">PÁG. ${String(
          opts.pageNumber
        ).padStart(2, '0')} / ${String(opts.totalPages).padStart(2, '0')}</text>
        <text x="${W / 2}" y="195" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="96" font-weight="800" letter-spacing="6">PROMOVÊRE</text>
        <text x="${W / 2}" y="238" text-anchor="middle" fill="#64c581" font-family="sans-serif" font-size="22" font-weight="700" letter-spacing="5">MAGAZINE DIGITAL DEL TRADE</text>
        <rect x="72" y="885" width="280" height="44" rx="22" fill="#3cac59"/>
        <text x="212" y="914" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">${escapeXml(
          (opts.kicker || 'NOTA CENTRAL').toUpperCase().slice(0, 24)
        )}</text>
        ${titleSvg}
        ${subSvg}
        <text x="72" y="${H - 48}" fill="#ffffff" opacity="0.7" font-family="sans-serif" font-size="18">${escapeXml(
          opts.periodLabel || 'Promovêre · Magazine Virtual'
        )}</text>
      </svg>`
    : `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${W}" height="${H}" fill="#ffffff"/>
        <rect x="0" y="0" width="${W}" height="92" fill="#f9f9f9"/>
        <line x1="0" y1="92" x2="${W}" y2="92" stroke="#e5e7eb" stroke-width="2"/>
        <rect x="72" y="26" width="320" height="40" rx="20" fill="${isAd ? '#4d4e4f' : '#3cac59'}"/>
        <text x="232" y="52" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="700">${escapeXml(
          (opts.kicker || (isAd ? 'ESPACIO PARTNER' : 'DESTINO')).toUpperCase().slice(0, 26)
        )}</text>
        <text x="${W - 72}" y="54" text-anchor="end" fill="#4d4e4f" opacity="0.65" font-family="sans-serif" font-size="20" font-weight="700">PÁG. ${opts.pageNumber} / ${opts.totalPages}</text>
        <rect x="72" y="130" width="${W - 144}" height="560" rx="24" fill="#e1f0f9"/>
        ${titleSvg}
        ${subSvg}
        ${bodySvg}
        <line x1="72" y1="${H - 92}" x2="${W - 72}" y2="${H - 92}" stroke="#e5e7eb" stroke-width="2"/>
        <text x="72" y="${H - 48}" fill="#1b87c7" font-family="sans-serif" font-size="18" font-weight="700">PROMOVÊRE · ${escapeXml(
          opts.sourceLabel.toUpperCase()
        )}</text>
        <text x="${W - 72}" y="${H - 48}" text-anchor="end" fill="#4d4e4f" opacity="0.6" font-family="sans-serif" font-size="18">${escapeXml(
          opts.editionNumber || 'Magazine Virtual'
        )}</text>
      </svg>`

  // Construir base con o sin foto
  if (isCover) {
    const base = opts.photoBuffer
      ? sharp(opts.photoBuffer).resize(W, H, { fit: 'cover', position: 'centre' })
      : sharp({
          create: {
            width: W,
            height: H,
            channels: 4,
            background: { r: 27, g: 135, b: 199, alpha: 1 },
          },
        })
    return base
      .composite([{ input: Buffer.from(overlaySvg), top: 0, left: 0 }])
      .png({ compressionLevel: 8 })
      .toBuffer()
  }

  const composites: sharp.OverlayOptions[] = [
    { input: Buffer.from(overlaySvg), top: 0, left: 0 },
  ]

  if (opts.photoBuffer) {
    try {
      const resizedPhoto = await sharp(opts.photoBuffer)
        .resize(W - 144, 560, { fit: 'cover', position: 'centre' })
        .png()
        .toBuffer()
      composites.push({ input: resizedPhoto, top: 130, left: 72 })
    } catch {
      // Si la imagen no es rasterizable por sharp, mantenemos el fondo corporativo
    }
  }

  return sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite(composites)
    .png({ compressionLevel: 8 })
    .toBuffer()
}

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const authRes = await payload.auth({ headers: req.headers }).catch(() => null)
    const user = authRes?.user as { id?: string | number; role?: string } | null

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Acceso denegado. Solo el Project Manager (admin) puede publicar el Magazine.' },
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
      depth: 2,
      overrideAccess: true,
    })) as any

    if (!edition) {
      return NextResponse.json({ error: 'Edición de Magazine no encontrada.' }, { status: 404 })
    }

    const requestOrigin = new URL(req.url).origin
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
        const pdfBuf = await loadMediaBuffer(p.pdfFile, requestOrigin)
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
              `Pág. ${pageNum}: el entorno del servidor no rasterizó el PDF nativamente; se generó lámina editorial PNG vinculada al PDF.`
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
            sourceLabel: 'PDF de Diseño',
            photoBuffer: null,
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

      // 3. Origen: Editorial / Nota del Blog (o sin imagen directa aún) -> generar lámina PNG en Media
      if (
        sourceType !== 'pdf_design' &&
        !(sourceType === 'direct_image' && publishedImageId && publishedImageId === extractMediaId(p?.image))
      ) {
        const photoMedia =
          p?.image ||
          (blogPost ? blogPost.coverImage : null) ||
          (pageType === 'cover' ? edition.coverImage : null)
        const photoBuffer = await loadMediaBuffer(photoMedia, requestOrigin)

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
          sourceLabel: blogPost ? 'Nota de Blog' : pageType === 'ad' ? 'Espacio Partner' : 'Editorial',
          photoBuffer,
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
      `Publicación generada: ${convertedCount}/${totalPages} páginas convertidas a imágenes en Media.`,
      warnings.length > 0 ? `Avisos (${warnings.length}): ${warnings.slice(0, 3).join(' | ')}` : 'Sin advertencias.',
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
