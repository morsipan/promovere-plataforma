import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

function extractMediaId(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val
  if (val && typeof val === 'object' && typeof (val as any).id === 'number') {
    return (val as any).id
  }
  return null
}

function unwrapGoogleRedirect(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  try {
    const u = new URL(trimmed)
    if (u.hostname.includes('google.com') && u.pathname === '/url' && u.searchParams.get('q')) {
      return u.searchParams.get('q') || trimmed
    }
  } catch {}
  return trimmed
}

async function run() {
  const payload = await getPayload({ config })
  const current = (await payload.findGlobal({
    slug: 'community-settings',
    depth: 1,
    overrideAccess: true,
  })) as any

  const topBlock = Array.isArray(current?.adBannerTop) ? current.adBannerTop[0] : null
  const bottomBlock = Array.isArray(current?.adBannerBottom) ? current.adBannerBottom[0] : null
  const waChannel = current?.whatsappChannel || {}

  // 1. Primer banner (Promovêre — distribuidores oficiales) convertido a Banner de Impacto
  const topImageId = extractMediaId(topBlock?.image) || extractMediaId(topBlock?.appearance?.backgroundImage)
  const topHref =
    unwrapGoogleRedirect(topBlock?.buttonHref) ||
    topBlock?.buttons?.[0]?.url ||
    'https://sites.google.com/promovere.com.ar/comunidad/promo-select'

  const nextAdBannerTop = [
    {
      blockType: 'impactBanner',
      title: topBlock?.title || 'Promovêre — Distribuidores Oficiales',
      subtitle:
        topBlock?.subtitle ||
        'Conocé la red de distribuidores oficiales y accedé a beneficios y materiales de Promo Select para tu agencia.',
      buttons: [
        {
          label: topBlock?.buttonLabel || 'Ver distribuidores oficiales',
          url: topHref,
          style: 'primary',
        },
      ],
      appearance: {
        backgroundStyle: topImageId ? 'image' : 'gradient',
        theme: 'dark',
        height: 'natural',
        layout: 'split',
        enableAnimations: true,
        enableHoverEffect: false,
        backgroundColor: 'azul',
        overlayColor: 'antracita',
        overlayIntensity: 55,
        ...(topImageId ? { backgroundImage: topImageId } : {}),
        useImageOnMobile: true,
      },
    },
  ]

  // 2. Banner intermedio (influencers) — se mantiene intacto
  const nextAdBannerMiddle = Array.isArray(current?.adBannerMiddle) ? current.adBannerMiddle : []

  // 3. Último banner (Comunidad en WhatsApp) — únicamente Banner de Impacto (sin duplicado)
  const rawBottomUrl =
    unwrapGoogleRedirect(bottomBlock?.buttonHref) || bottomBlock?.buttons?.[0]?.url || ''
  const existingWaUrl =
    (rawBottomUrl && !rawBottomUrl.includes('5491100000000') ? rawBottomUrl : '') ||
    (waChannel?.whatsappUrl && !String(waChannel.whatsappUrl).includes('5491100000000')
      ? waChannel.whatsappUrl
      : '')
  const waHref = existingWaUrl || 'https://chat.whatsapp.com/ISsIz0DNEFrEfnDwA3JLiR'

  const nextAdBannerBottom = [
    {
      blockType: 'impactBanner',
      title: waChannel?.title || 'Sumate al Canal Oficial de WhatsApp Trade',
      subtitle:
        waChannel?.description ||
        'Recibí alertas instantáneas de promociones, cupos de Fam Tours, lanzamientos hoteleros y novedades comerciales directo en tu teléfono.',
      buttons: [
        {
          label: waChannel?.buttonLabel || 'Unirme por WhatsApp',
          url: waHref,
          style: 'secondary',
        },
      ],
      appearance: {
        backgroundStyle: 'gradient',
        theme: 'dark',
        height: 'natural',
        layout: 'split',
        enableAnimations: true,
        enableHoverEffect: false,
        backgroundColor: 'verde',
        overlayColor: null,
        overlayIntensity: null,
        backgroundImage: null,
        useImageOnMobile: true,
      },
    },
  ]

  await payload.updateGlobal({
    slug: 'community-settings',
    overrideAccess: true,
    data: {
      adBannerTop: nextAdBannerTop,
      adBannerMiddle: nextAdBannerMiddle,
      adBannerBottom: nextAdBannerBottom,
      // Desestimar el bloque duplicado de WhatsApp inferior para que el último banner sea único (ImpactBanner)
      whatsappChannel: {
        ...waChannel,
        enabled: false,
        whatsappUrl: waHref,
      },
    } as any,
  })

  console.log('✅ CommunitySettings actualizado:')
  console.log('   - Banner 1 (Superior): ImpactBanner Promovêre / Distribuidores Oficiales (img:', topImageId, '| url:', topHref, ')')
  console.log('   - Banner Intermedio:   Influencers intacto (', nextAdBannerMiddle.length, 'bloque)')
  console.log('   - Último Banner:       Único ImpactBanner Comunidad WhatsApp (url:', waHref, ')')
  console.log('   - Duplicado WhatsApp:  Desestimado (whatsappChannel.enabled = false)')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error actualizando banners de CommunitySettings:', err)
  process.exit(1)
})
