import fs from 'fs'
import path from 'path'
import React from 'react'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'

export interface RenderEditorialPageOptions {
  pageNumber: number
  totalPages: number
  pageType: string
  editionNumber: string
  periodLabel: string
  kicker: string
  title: string
  subtitle: string
  body: string
  adBrand?: string
  adStatus?: string
  sourceLabel: string
  photoBuffer: Buffer | null
  requestOrigin?: string
}

interface LoadedFont {
  name: string
  data: ArrayBuffer
  weight: 400 | 500 | 700 | 800
  style: 'normal'
}

let cachedFonts: LoadedFont[] | null = null

async function readFontFile(filename: string, requestOrigin?: string): Promise<ArrayBuffer | null> {
  const candidates = [
    path.resolve(process.cwd(), 'public/fonts', filename),
    path.resolve('/var/task/public/fonts', filename),
  ]
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const buf = fs.readFileSync(candidate)
        return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
      }
    } catch {}
  }

  if (requestOrigin) {
    try {
      const res = await fetch(`${requestOrigin}/fonts/${encodeURIComponent(filename)}`, {
        cache: 'force-cache',
      })
      if (res.ok) {
        return await res.arrayBuffer()
      }
    } catch (err) {
      console.warn(`[magazineRenderer] No se pudo descargar fuente ${filename}:`, err)
    }
  }

  console.warn(`[magazineRenderer] Fuente local no encontrada: ${filename}`)
  return null
}

async function getMagazineFonts(requestOrigin?: string): Promise<LoadedFont[]> {
  if (cachedFonts && cachedFonts.length >= 5) {
    return cachedFonts
  }

  const specs: Array<{
    name: string
    file: string
    weight: 400 | 500 | 700 | 800
  }> = [
    { name: 'Baloo Da 2', file: 'BalooDa2-Bold.ttf', weight: 700 },
    { name: 'Baloo Da 2', file: 'BalooDa2-ExtraBold.ttf', weight: 800 },
    { name: 'Roboto', file: 'Roboto-Regular.ttf', weight: 400 },
    { name: 'Roboto', file: 'Roboto-Medium.ttf', weight: 500 },
    { name: 'Roboto', file: 'Roboto-Bold.ttf', weight: 700 },
  ]

  const loaded: LoadedFont[] = []
  for (const spec of specs) {
    const data = await readFontFile(spec.file, requestOrigin)
    if (data) {
      loaded.push({ name: spec.name, data, weight: spec.weight, style: 'normal' })
    }
  }

  if (loaded.length > 0) {
    cachedFonts = loaded
  }
  return loaded
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return ''
  if (clean.length <= maxLen) return clean
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '') + '…'
}

async function buildPhotoDataUri(
  photoBuffer: Buffer | null,
  width: number,
  height: number
): Promise<string | null> {
  if (!photoBuffer) return null
  try {
    const normalized = await sharp(photoBuffer)
      .resize(width, height, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 88 })
      .toBuffer()
    return `data:image/jpeg;base64,${normalized.toString('base64')}`
  } catch (err) {
    console.warn('[magazineRenderer] Error procesando imagen con sharp:', err)
    return null
  }
}

/**
 * Renderiza una página editorial del Magazine en PNG (1080×1440) usando next/og (Satori + Resvg WASM)
 * con fuentes Baloo Da 2 y Roboto embebidas localmente para evitar caracteres TOFU (□□□)
 * en entornos Linux serverless sin fontconfig.
 */
export async function renderEditorialPagePng(opts: RenderEditorialPageOptions): Promise<Buffer> {
  const W = 1080
  const H = 1440
  const isCover = opts.pageType === 'cover'
  const isAd = opts.pageType === 'ad'
  const fonts = await getMagazineFonts(opts.requestOrigin)

  const photoDataUri = await buildPhotoDataUri(
    opts.photoBuffer,
    isCover ? W : W - 144,
    isCover ? H : 560
  )

  const safeKicker = (opts.kicker || (isCover ? 'NOTA CENTRAL' : isAd ? 'ESPACIO PARTNER' : 'PROMO NEWS'))
    .toUpperCase()
    .slice(0, 32)
  const safeTitle = truncateText(opts.title || `Página ${opts.pageNumber}`, isCover ? 78 : 92)
  const safeSubtitle = truncateText(opts.subtitle || '', isCover ? 160 : 190)
  const safeBody = !isCover && !isAd ? truncateText(opts.body || '', 360) : ''
  const pageNumLabel = `${String(opts.pageNumber).padStart(2, '0')} / ${String(
    opts.totalPages
  ).padStart(2, '0')}`

  const element = isCover ? (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: `${W}px`,
        height: `${H}px`,
        position: 'relative',
        backgroundColor: '#4d4e4f',
        backgroundImage: photoDataUri
          ? undefined
          : 'linear-gradient(145deg, #4d4e4f 0%, #1b87c7 55%, #266f39 100%)',
        fontFamily: 'Roboto, "Baloo Da 2", sans-serif',
        color: '#ffffff',
        overflow: 'hidden',
      }}
    >
      {photoDataUri ? (
        <img
          src={photoDataUri}
          width={W}
          height={H}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${W}px`,
          height: `${H}px`,
          backgroundImage:
            'linear-gradient(180deg, rgba(77,78,79,0.84) 0%, rgba(77,78,79,0.20) 44%, rgba(77,78,79,0.94) 100%)',
          display: 'flex',
        }}
      />

      {/* Masthead */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '56px 72px 0 72px',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '2px solid rgba(255,255,255,0.32)',
            paddingBottom: '16px',
            fontSize: '21px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: 'rgba(255,255,255,0.92)',
          }}
        >
          <span>{(opts.editionNumber || 'EDICIÓN #01').toUpperCase()}</span>
          <span>{`PÁG. ${pageNumLabel}`}</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: '34px',
          }}
        >
          <span
            style={{
              fontFamily: '"Baloo Da 2", Roboto, sans-serif',
              fontSize: '104px',
              fontWeight: 800,
              letterSpacing: '0.07em',
              lineHeight: 0.98,
              color: '#ffffff',
            }}
          >
            PROMOVÊRE
          </span>
          <span
            style={{
              marginTop: '12px',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '0.24em',
              color: '#64c581',
            }}
          >
            MAGAZINE DIGITAL DEL TRADE
          </span>
        </div>
      </div>

      {/* Titular de portada */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '0 72px 68px 72px',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'flex-start',
            backgroundColor: '#3cac59',
            color: '#ffffff',
            borderRadius: '999px',
            padding: '10px 26px',
            fontSize: '20px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            marginBottom: '26px',
          }}
        >
          {safeKicker}
        </div>

        <div
          style={{
            fontFamily: '"Baloo Da 2", Roboto, sans-serif',
            fontSize: '60px',
            fontWeight: 800,
            lineHeight: 1.08,
            color: '#ffffff',
            marginBottom: '20px',
            display: 'flex',
          }}
        >
          {safeTitle}
        </div>

        {safeSubtitle ? (
          <div
            style={{
              fontSize: '27px',
              fontWeight: 400,
              lineHeight: 1.4,
              color: 'rgba(255,255,255,0.9)',
              marginBottom: '34px',
              display: 'flex',
            }}
          >
            {safeSubtitle}
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid rgba(255,255,255,0.24)',
            paddingTop: '22px',
            fontSize: '19px',
            fontWeight: 500,
            color: 'rgba(255,255,255,0.78)',
          }}
        >
          <span>{opts.periodLabel || 'Promovêre · Magazine Virtual'}</span>
          <span style={{ color: '#64c581', fontWeight: 700 }}>TRADE LATAM</span>
        </div>
      </div>
    </div>
  ) : (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: `${W}px`,
        height: `${H}px`,
        backgroundColor: '#ffffff',
        fontFamily: 'Roboto, "Baloo Da 2", sans-serif',
        color: '#4d4e4f',
        overflow: 'hidden',
      }}
    >
      {/* Cabecera superior */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '96px',
          padding: '0 72px',
          backgroundColor: '#f9f9f9',
          borderBottom: '2px solid #e5e7eb',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: isAd ? '#4d4e4f' : '#3cac59',
            color: '#ffffff',
            borderRadius: '999px',
            padding: '8px 24px',
            fontSize: '18px',
            fontWeight: 700,
            letterSpacing: '0.09em',
          }}
        >
          {safeKicker}
        </div>
        <span
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: 'rgba(77,78,79,0.68)',
          }}
        >
          {`PÁG. ${opts.pageNumber} / ${opts.totalPages}`}
        </span>
      </div>

      {/* Cuerpo principal */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: '44px 72px 36px 72px',
        }}
      >
        {/* Área visual (foto real o panel corporativo sin recuadros vacíos) */}
        {photoDataUri ? (
          <div
            style={{
              display: 'flex',
              width: `${W - 144}px`,
              height: '560px',
              borderRadius: '28px',
              overflow: 'hidden',
              marginBottom: '44px',
              border: '1px solid #e5e7eb',
            }}
          >
            <img
              src={photoDataUri}
              width={W - 144}
              height={560}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
        ) : isAd ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: `${W - 144}px`,
              height: '560px',
              borderRadius: '28px',
              backgroundColor: '#f9f9f9',
              border: '4px dashed #7bc1ea',
              padding: '48px',
              marginBottom: '44px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                backgroundColor: '#e1f6e6',
                color: '#235831',
                borderRadius: '999px',
                padding: '10px 26px',
                fontSize: '19px',
                fontWeight: 700,
                letterSpacing: '0.1em',
                marginBottom: '26px',
              }}
            >
              {opts.adStatus === 'available'
                ? 'ESPACIO PARTNER DISPONIBLE'
                : 'ESPACIO PARTNER DESTACADO'}
            </div>
            <div
              style={{
                fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                fontSize: '52px',
                fontWeight: 800,
                color: '#4d4e4f',
                lineHeight: 1.12,
                marginBottom: '18px',
                display: 'flex',
              }}
            >
              {opts.adBrand || 'Promovêre Partner'}
            </div>
            <div
              style={{
                fontSize: '24px',
                fontWeight: 400,
                color: 'rgba(77,78,79,0.72)',
                lineHeight: 1.4,
                display: 'flex',
                maxWidth: '720px',
              }}
            >
              {opts.editionNumber || 'Edición Especial Trade LATAM'}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: `${W - 144}px`,
              height: '560px',
              borderRadius: '28px',
              backgroundImage: 'linear-gradient(135deg, #4d4e4f 0%, #1b87c7 58%, #3cac59 100%)',
              color: '#ffffff',
              padding: '48px',
              marginBottom: '44px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                letterSpacing: '0.24em',
                color: 'rgba(255,255,255,0.88)',
                marginBottom: '18px',
                display: 'flex',
              }}
            >
              PROMOVÊRE · MAGAZINE DIGITAL
            </div>
            <div
              style={{
                fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                fontSize: '58px',
                fontWeight: 800,
                lineHeight: 1.1,
                color: '#ffffff',
                display: 'flex',
              }}
            >
              {safeKicker}
            </div>
            <div
              style={{
                marginTop: '20px',
                width: '96px',
                height: '6px',
                borderRadius: '999px',
                backgroundColor: '#64c581',
                display: 'flex',
              }}
            />
          </div>
        )}

        {/* Titular y bajada */}
        <div
          style={{
            fontFamily: '"Baloo Da 2", Roboto, sans-serif',
            fontSize: '48px',
            fontWeight: 800,
            lineHeight: 1.12,
            color: '#4d4e4f',
            marginBottom: '22px',
            display: 'flex',
          }}
        >
          {safeTitle}
        </div>

        {safeSubtitle ? (
          <div
            style={{
              fontSize: '27px',
              fontWeight: 500,
              lineHeight: 1.42,
              color: 'rgba(77,78,79,0.86)',
              marginBottom: safeBody ? '26px' : '0',
              display: 'flex',
            }}
          >
            {safeSubtitle}
          </div>
        ) : null}

        {safeBody ? (
          <div
            style={{
              fontSize: '23px',
              fontWeight: 400,
              lineHeight: 1.52,
              color: 'rgba(77,78,79,0.74)',
              display: 'flex',
            }}
          >
            {safeBody}
          </div>
        ) : null}
      </div>

      {/* Pie editorial */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '92px',
          margin: '0 72px',
          borderTop: '2px solid #e5e7eb',
          fontSize: '18px',
        }}
      >
        <span style={{ fontWeight: 700, color: '#1b87c7', letterSpacing: '0.06em' }}>
          {`PROMOVÊRE · ${opts.sourceLabel.toUpperCase()}`}
        </span>
        <span style={{ fontWeight: 500, color: 'rgba(77,78,79,0.62)' }}>
          {opts.editionNumber || 'Magazine Virtual'}
        </span>
      </div>
    </div>
  )

  const imgRes = new ImageResponse(element, {
    width: W,
    height: H,
    fonts: fonts.length > 0 ? fonts : undefined,
  })

  const arrayBuf = await imgRes.arrayBuffer()
  return Buffer.from(arrayBuf)
}
