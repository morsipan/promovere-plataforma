import { buildDefault20PageTemplate, buildDefaultCoverTeasers } from '@/lib/magazineTemplate'
import { formatBlogDateUtc, getBlogPostSlug } from '@/lib/blog'
import { getMediaAlt, getMediaUrl } from '@/lib/media'
import type {
  MagazineCoverTeaserViewItem,
  MagazineEditionViewData,
  MagazineHotspotViewItem,
  MagazinePageViewItem,
  MagazineViewAdStatus,
  MagazineViewPageType,
} from '@/components/magazine/MagazinePreviewClient'

export function normalizeEditionPages(doc: any): MagazineEditionViewData {
  const coverImageUrl = getMediaUrl(doc?.coverImage, '')
  const coverImageAlt = getMediaAlt(doc?.coverImage, doc?.title || 'Portada Magazine Virtual')
  const rawPages: any[] = Array.isArray(doc?.pages) ? doc.pages : []

  const mappedPages: MagazinePageViewItem[] = rawPages.map((item: any, idx: number) => {
    const rawType = String(item?.pageType || 'destination')
    const pageType: MagazineViewPageType =
      rawType === 'cover' || rawType === 'ad' || rawType === 'editorial'
        ? rawType
        : 'destination'

    const rawAdStatus = String(item?.adStatus || 'active')
    const adStatus: MagazineViewAdStatus =
      rawAdStatus === 'available' || rawAdStatus === 'paused' ? rawAdStatus : 'active'

    const blogPost = item?.blogPost && typeof item.blogPost === 'object' ? item.blogPost : null

    const title =
      (typeof item?.title === 'string' && item.title.trim()) ||
      (typeof blogPost?.title === 'string' && blogPost.title.trim()) ||
      (pageType === 'ad'
        ? (typeof item?.adBrand === 'string' && item.adBrand.trim()) || 'Espacio Publicitario'
        : `Página ${idx + 1}`)

    const subtitle =
      (typeof item?.subtitle === 'string' && item.subtitle.trim()) ||
      (typeof blogPost?.excerpt === 'string' && blogPost.excerpt.trim()) ||
      ''

    const body = typeof item?.body === 'string' ? item.body.trim() : ''

    const ownImg = getMediaUrl(item?.image, '')
    const blogImg = blogPost
      ? getMediaUrl(blogPost.coverImage, blogPost.coverImageUrl || '')
      : ''
    const imageUrl = ownImg || blogImg || (pageType === 'cover' ? coverImageUrl : '')

    const imageAlt =
      getMediaAlt(item?.image, '') ||
      (blogPost ? getMediaAlt(blogPost.coverImage, title) : '') ||
      title

    const destinationLabel =
      (typeof item?.destinationLabel === 'string' && item.destinationLabel.trim()) ||
      (typeof blogPost?.category === 'string' && blogPost.category.trim()) ||
      ''

    const externalUrl = typeof item?.externalUrl === 'string' ? item.externalUrl.trim() : ''
    const blogHref = blogPost ? `/blog/${getBlogPostSlug(blogPost)}` : ''
    const href = externalUrl || blogHref
    const isExternal = Boolean(externalUrl)

    const pageNumber =
      typeof item?.pageNumber === 'number' &&
      Number.isFinite(item.pageNumber) &&
      item.pageNumber > 0
        ? item.pageNumber
        : idx + 1

    const rawSource = String(item?.sourceType || 'editorial_blog')
    const sourceType: 'editorial_blog' | 'pdf_design' | 'direct_image' =
      rawSource === 'pdf_design' || rawSource === 'direct_image'
        ? rawSource
        : 'editorial_blog'

    const pdfUrl = getMediaUrl(item?.pdfFile, '')
    const pdfPageIndex =
      typeof item?.pdfPageIndex === 'number' && item.pdfPageIndex > 0
        ? Math.floor(item.pdfPageIndex)
        : 1
    const publishedImageUrl = getMediaUrl(item?.publishedImage, '')
    const videoUrl = getMediaUrl(item?.videoFile, '')
    const rawHotspots: any[] = Array.isArray(item?.hotspots) ? item.hotspots : []
    const hotspots: MagazineHotspotViewItem[] = rawHotspots.map((hs: any, hIdx: number) => {
      const rawZone = String(hs?.zoneType || 'custom')
      const zoneType: MagazineHotspotViewItem['zoneType'] =
        rawZone === 'full_page' || rawZone === 'top_half' || rawZone === 'bottom_half'
          ? rawZone
          : 'custom'
      return {
        id: String(hs?.id || `hs-${idx}-${hIdx}`),
        label: typeof hs?.label === 'string' ? hs.label.trim() : '',
        zoneType,
        x: typeof hs?.x === 'number' && Number.isFinite(hs.x) ? hs.x : 10,
        y: typeof hs?.y === 'number' && Number.isFinite(hs.y) ? hs.y : 15,
        width: typeof hs?.width === 'number' && Number.isFinite(hs.width) ? hs.width : 80,
        height: typeof hs?.height === 'number' && Number.isFinite(hs.height) ? hs.height : 25,
        hasLink: Boolean(hs?.hasLink),
        showBadge: Boolean(hs?.showBadge),
        url: typeof hs?.url === 'string' ? hs.url.trim() : '',
      }
    })

    return {
      id: String(item?.id || `page-${idx + 1}`),
      pageNumber,
      pageType,
      sourceType,
      pdfUrl,
      pdfPageIndex,
      publishedImageUrl,
      videoUrl,
      hotspots,
      destinationLabel,
      title,
      subtitle,
      body,
      imageUrl,
      imageAlt,
      brand: (typeof blogPost?.brand === 'string' && blogPost.brand.trim()) || '',
      dateLabel: blogPost ? formatBlogDateUtc(blogPost.publishedDate || blogPost.createdAt) : '',
      adBrand: typeof item?.adBrand === 'string' ? item.adBrand.trim() : '',
      adStatus,
      ctaLabel: typeof item?.ctaLabel === 'string' ? item.ctaLabel.trim() : '',
      href,
      isExternal,
      hasLinkedBlog: Boolean(blogPost),
    }
  })

  const rawTeasers: any[] =
    Array.isArray(doc?.coverTeasers) && doc.coverTeasers.length > 0
      ? doc.coverTeasers
      : buildDefaultCoverTeasers()

  const coverTeasers: MagazineCoverTeaserViewItem[] = rawTeasers.map(
    (teaser: any, idx: number) => {
      const blogPost =
        teaser?.blogPost && typeof teaser.blogPost === 'object' ? teaser.blogPost : null
      const rawColor = String(teaser?.accentColor || 'green')
      const accentColor: 'green' | 'blue' | 'white' =
        rawColor === 'blue' || rawColor === 'white' ? rawColor : 'green'
      const targetPageNumber =
        typeof teaser?.targetPageNumber === 'number' &&
        Number.isFinite(teaser.targetPageNumber) &&
        teaser.targetPageNumber >= 1
          ? Math.floor(teaser.targetPageNumber)
          : null

      return {
        id: String(teaser?.id || `teaser-${idx + 1}`),
        kicker: typeof teaser?.kicker === 'string' ? teaser.kicker.trim() : '',
        headline:
          (typeof teaser?.headline === 'string' && teaser.headline.trim()) ||
          (typeof blogPost?.title === 'string' && blogPost.title.trim()) ||
          'Especial interior',
        accentColor,
        targetPageNumber,
        blogHref: blogPost ? `/blog/${getBlogPostSlug(blogPost)}` : '',
      }
    }
  )

  const rawPublishState = String(doc?.publishState || 'draft_only')
  const publishState: 'draft_only' | 'published_ready' | 'needs_republish' =
    rawPublishState === 'published_ready' || rawPublishState === 'needs_republish'
      ? rawPublishState
      : 'draft_only'

  return {
    id: String(doc?.id || ''),
    slug: typeof doc?.slug === 'string' ? doc.slug.trim() : '',
    title: typeof doc?.title === 'string' ? doc.title.trim() : 'Magazine Virtual Promovêre',
    subtitle: typeof doc?.subtitle === 'string' ? doc.subtitle.trim() : '',
    editionNumber: typeof doc?.editionNumber === 'string' ? doc.editionNumber.trim() : 'Edición #01',
    periodLabel: typeof doc?.periodLabel === 'string' ? doc.periodLabel.trim() : '',
    status: doc?.status === 'review' || doc?.status === 'approved' ? doc.status : 'draft',
    publishState,
    lastPublishedAt: typeof doc?.lastPublishedAt === 'string' ? doc.lastPublishedAt : '',
    publishedPagesCount:
      typeof doc?.publishedPagesCount === 'number' ? doc.publishedPagesCount : 0,
    publicShareEnabled: Boolean(doc?.publicShareEnabled),
    publicShareToken: typeof doc?.publicShareToken === 'string' ? doc.publicShareToken.trim() : '',
    coverImageUrl,
    coverImageAlt,
    editorialNote: typeof doc?.editorialNote === 'string' ? doc.editorialNote.trim() : '',
    coverTeasers,
    pages: mappedPages,
  }
}

export function buildFallbackMagazineEdition(
  recentPosts: any[] = [],
  selectedDoc?: any
): MagazineEditionViewData {
  const postById = new Map<string, any>()
  for (const p of recentPosts) {
    postById.set(String(p.id), p)
  }

  const templatePages = buildDefault20PageTemplate(recentPosts)
  const hydratedPages: MagazinePageViewItem[] = templatePages.map((tp, idx) => {
    const linked = tp.blogPost ? postById.get(String(tp.blogPost)) : null
    return {
      id: `template-p-${idx + 1}`,
      pageNumber: tp.pageNumber,
      pageType: tp.pageType,
      sourceType: 'editorial_blog',
      pdfUrl: '',
      pdfPageIndex: 1,
      publishedImageUrl: '',
      videoUrl: '',
      hotspots: [],
      destinationLabel: tp.destinationLabel || '',
      title: tp.title,
      subtitle: tp.subtitle || '',
      body: tp.body || '',
      imageUrl: linked ? getMediaUrl(linked.coverImage, linked.coverImageUrl || '') : '',
      imageAlt: linked ? getMediaAlt(linked.coverImage, tp.title) : tp.title,
      brand: linked?.brand || '',
      dateLabel: linked ? formatBlogDateUtc(linked.publishedDate || linked.createdAt) : '',
      adBrand: tp.adBrand || '',
      adStatus: tp.adStatus || 'active',
      ctaLabel: tp.ctaLabel || '',
      href: linked ? `/blog/${getBlogPostSlug(linked)}` : tp.externalUrl || '',
      isExternal: Boolean(tp.externalUrl),
      hasLinkedBlog: Boolean(linked),
    }
  })

  return {
    id: selectedDoc ? String(selectedDoc.id) : 'demo',
    slug: selectedDoc?.slug || 'edicion-01-base',
    title: selectedDoc?.title || 'Promovêre Magazine — Edición Especial Trade LATAM',
    subtitle: selectedDoc?.subtitle || '',
    editionNumber: selectedDoc?.editionNumber || 'Edición #01',
    periodLabel: selectedDoc?.periodLabel || 'Plantilla Base · 20 Páginas',
    status: 'draft',
    publishState: 'draft_only',
    lastPublishedAt: '',
    publishedPagesCount: 0,
    publicShareEnabled: Boolean(selectedDoc?.publicShareEnabled),
    publicShareToken:
      typeof selectedDoc?.publicShareToken === 'string' ? selectedDoc.publicShareToken.trim() : '',
    coverImageUrl: hydratedPages[0]?.imageUrl || '',
    coverImageAlt: hydratedPages[0]?.imageAlt || 'Promovêre Magazine',
    editorialNote: '',
    coverTeasers: buildDefaultCoverTeasers().map((t, idx) => ({
      id: `demo-teaser-${idx + 1}`,
      kicker: t.kicker,
      headline: t.headline,
      accentColor: t.accentColor,
      targetPageNumber: t.targetPageNumber ?? null,
      blogHref: '',
    })),
    pages: hydratedPages,
    isFallbackDemo: !selectedDoc,
  }
}
