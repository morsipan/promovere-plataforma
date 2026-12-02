export const LIVE_PREVIEW_BREAKPOINTS = [
  {
    label: 'Mobile (375px)',
    name: 'mobile',
    width: 375,
    height: 667,
  },
  {
    label: 'Tablet (768px)',
    name: 'tablet',
    width: 768,
    height: 1024,
  },
  {
    label: 'Desktop (1440px)',
    name: 'desktop',
    width: 1440,
    height: 900,
  },
]

export function buildCollectionLivePreviewUrl(
  collectionSlug: 'blog-posts' | 'press-items' | 'community-content' | 'representations',
  data: Record<string, any> | undefined,
  req: any,
): string {
  const idSegment = data?.id ? encodeURIComponent(String(data.id)) : 'new'
  const path = `/preview/${collectionSlug}/${idSegment}`

  if (req?.headers) {
    const headers = req.headers as any
    const host =
      typeof headers.get === 'function'
        ? headers.get('x-forwarded-host') || headers.get('host')
        : headers['x-forwarded-host'] || headers['host']
    const proto =
      (typeof headers.get === 'function'
        ? headers.get('x-forwarded-proto')
        : headers['x-forwarded-proto']) || (host?.includes('localhost') ? 'http' : 'https')
    if (host) {
      return `${proto}://${host}${path}`
    }
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}${path}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}${path}`
  }

  return path
}
