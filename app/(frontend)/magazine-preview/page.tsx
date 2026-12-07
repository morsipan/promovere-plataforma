import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Lock } from 'lucide-react';
import MagazinePreviewClient, {
  type MagazineCoverTeaserViewItem,
  type MagazineEditionOption,
  type MagazineEditionViewData,
  type MagazineHotspotViewItem,
  type MagazinePageViewItem,
  type MagazineViewAdStatus,
  type MagazineViewPageType,
} from '@/components/magazine/MagazinePreviewClient';
import {
  buildDefault20PageTemplate,
  buildDefaultCoverTeasers,
} from '@/lib/magazineTemplate';
import { getMediaAlt, getMediaUrl } from '@/lib/media';
import { formatBlogDateUtc, getBlogPostSlug } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Vista Previa — Magazine Virtual | Promovêre',
  description: 'Previsualización aislada del Magazine Virtual táctil (uso interno Project Manager).',
  robots: {
    index: false,
    follow: false,
  },
};

interface MagazinePreviewPageProps {
  searchParams: Promise<{
    edition?: string;
    id?: string;
    mode?: string;
  }>;
}

function normalizeEditionPages(doc: any): MagazineEditionViewData {
  const coverImageUrl = getMediaUrl(doc?.coverImage, '');
  const coverImageAlt = getMediaAlt(doc?.coverImage, doc?.title || 'Portada Magazine Virtual');
  const rawPages: any[] = Array.isArray(doc?.pages) ? doc.pages : [];

  const mappedPages: MagazinePageViewItem[] = rawPages.map((item: any, idx: number) => {
    const rawType = String(item?.pageType || 'destination');
    const pageType: MagazineViewPageType =
      rawType === 'cover' || rawType === 'ad' || rawType === 'editorial'
        ? rawType
        : 'destination';

    const rawAdStatus = String(item?.adStatus || 'active');
    const adStatus: MagazineViewAdStatus =
      rawAdStatus === 'available' || rawAdStatus === 'paused' ? rawAdStatus : 'active';

    const blogPost =
      item?.blogPost && typeof item.blogPost === 'object' ? item.blogPost : null;

    const title =
      (typeof item?.title === 'string' && item.title.trim()) ||
      (typeof blogPost?.title === 'string' && blogPost.title.trim()) ||
      (pageType === 'ad'
        ? (typeof item?.adBrand === 'string' && item.adBrand.trim()) || 'Espacio Publicitario'
        : `Página ${idx + 1}`);

    const subtitle =
      (typeof item?.subtitle === 'string' && item.subtitle.trim()) ||
      (typeof blogPost?.excerpt === 'string' && blogPost.excerpt.trim()) ||
      '';

    const body = typeof item?.body === 'string' ? item.body.trim() : '';

    const ownImg = getMediaUrl(item?.image, '');
    const blogImg = blogPost
      ? getMediaUrl(blogPost.coverImage, blogPost.coverImageUrl || '')
      : '';
    const imageUrl = ownImg || blogImg || (pageType === 'cover' ? coverImageUrl : '');

    const imageAlt =
      getMediaAlt(item?.image, '') ||
      (blogPost ? getMediaAlt(blogPost.coverImage, title) : '') ||
      title;

    const destinationLabel =
      (typeof item?.destinationLabel === 'string' && item.destinationLabel.trim()) ||
      (typeof blogPost?.category === 'string' && blogPost.category.trim()) ||
      '';

    const externalUrl =
      typeof item?.externalUrl === 'string' ? item.externalUrl.trim() : '';
    const blogHref = blogPost ? `/blog/${getBlogPostSlug(blogPost)}` : '';
    const href = externalUrl || blogHref;
    const isExternal = Boolean(externalUrl);

    const pageNumber =
      typeof item?.pageNumber === 'number' && Number.isFinite(item.pageNumber) && item.pageNumber > 0
        ? item.pageNumber
        : idx + 1;

    const rawSource = String(item?.sourceType || 'editorial_blog');
    const sourceType: 'editorial_blog' | 'pdf_design' | 'direct_image' =
      rawSource === 'pdf_design' || rawSource === 'direct_image'
        ? rawSource
        : 'editorial_blog';

    const pdfUrl = getMediaUrl(item?.pdfFile, '');
    const pdfPageIndex =
      typeof item?.pdfPageIndex === 'number' && item.pdfPageIndex > 0
        ? Math.floor(item.pdfPageIndex)
        : 1;
    const publishedImageUrl = getMediaUrl(item?.publishedImage, '');
    const videoUrl = getMediaUrl(item?.videoFile, '');
    const rawHotspots: any[] = Array.isArray(item?.hotspots) ? item.hotspots : [];
    const hotspots: MagazineHotspotViewItem[] = rawHotspots.map((hs: any, hIdx: number) => {
      const rawZone = String(hs?.zoneType || 'custom');
      const zoneType: MagazineHotspotViewItem['zoneType'] =
        rawZone === 'full_page' || rawZone === 'top_half' || rawZone === 'bottom_half'
          ? rawZone
          : 'custom';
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
      };
    });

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
      dateLabel: blogPost
        ? formatBlogDateUtc(blogPost.publishedDate || blogPost.createdAt)
        : '',
      adBrand: typeof item?.adBrand === 'string' ? item.adBrand.trim() : '',
      adStatus,
      ctaLabel: typeof item?.ctaLabel === 'string' ? item.ctaLabel.trim() : '',
      href,
      isExternal,
      hasLinkedBlog: Boolean(blogPost),
    };
  });

  const rawTeasers: any[] =
    Array.isArray(doc?.coverTeasers) && doc.coverTeasers.length > 0
      ? doc.coverTeasers
      : buildDefaultCoverTeasers();

  const coverTeasers: MagazineCoverTeaserViewItem[] = rawTeasers.map(
    (teaser: any, idx: number) => {
      const blogPost =
        teaser?.blogPost && typeof teaser.blogPost === 'object' ? teaser.blogPost : null;
      const rawColor = String(teaser?.accentColor || 'green');
      const accentColor: 'green' | 'blue' | 'white' =
        rawColor === 'blue' || rawColor === 'white' ? rawColor : 'green';
      const targetPageNumber =
        typeof teaser?.targetPageNumber === 'number' &&
        Number.isFinite(teaser.targetPageNumber) &&
        teaser.targetPageNumber >= 1
          ? Math.floor(teaser.targetPageNumber)
          : null;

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
      };
    }
  );

  const rawPublishState = String(doc?.publishState || 'draft_only');
  const publishState: 'draft_only' | 'published_ready' | 'needs_republish' =
    rawPublishState === 'published_ready' || rawPublishState === 'needs_republish'
      ? rawPublishState
      : 'draft_only';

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
    coverImageUrl,
    coverImageAlt,
    editorialNote: typeof doc?.editorialNote === 'string' ? doc.editorialNote.trim() : '',
    coverTeasers,
    pages: mappedPages,
  };
}

export default async function MagazinePreviewPage({
  searchParams,
}: MagazinePreviewPageProps) {
  const payload = await getPayload({ config });
  const reqHeaders = await headers();
  const authRes = await payload.auth({ headers: reqHeaders }).catch(() => null);
  const user = authRes?.user as { id?: string | number; role?: string } | null;

  // Aislamiento estricto: solo el Project Manager (rol 'admin') puede acceder a esta vista previa.
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-sm p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#4d4e4f] mb-2">
            Vista Previa Restringida
          </h1>
          <p className="text-sm text-[#4d4e4f]/75 leading-relaxed mb-6">
            El módulo de <strong>Magazine Virtual</strong> está aislado en fase de preparación y
            es visible únicamente para el perfil de Project Manager.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-sm font-bold transition-colors"
          >
            Ingresar al Panel /admin
          </Link>
        </div>
      </div>
    );
  }

  const resolvedParams = await searchParams;
  const requestedSlug =
    typeof resolvedParams?.edition === 'string' ? resolvedParams.edition.trim() : '';
  const requestedId =
    typeof resolvedParams?.id === 'string' ? resolvedParams.id.trim() : '';
  const requestedMode: 'draft' | 'published' =
    resolvedParams?.mode === 'published' ? 'published' : 'draft';

  let editionDocs: any[] = [];
  try {
    const editionsRes = await payload.find({
      collection: 'magazine-editions',
      sort: '-updatedAt',
      depth: 2,
      limit: 50,
      overrideAccess: false,
      user: user as any,
    });
    editionDocs = editionsRes?.docs || [];
  } catch {
    editionDocs = [];
  }

  const allEditions: MagazineEditionOption[] = editionDocs.map((doc: any) => ({
    id: String(doc.id),
    slug: typeof doc.slug === 'string' ? doc.slug : '',
    title: typeof doc.title === 'string' ? doc.title : 'Sin título',
    editionNumber: typeof doc.editionNumber === 'string' ? doc.editionNumber : '',
    status: typeof doc.status === 'string' ? doc.status : 'draft',
  }));

  let selectedDoc: any = null;
  if (requestedSlug) {
    selectedDoc = editionDocs.find((d: any) => d?.slug === requestedSlug) || null;
  }
  if (!selectedDoc && requestedId) {
    selectedDoc = editionDocs.find((d: any) => String(d?.id) === requestedId) || null;
  }
  if (!selectedDoc && editionDocs.length > 0) {
    selectedDoc = editionDocs[0];
  }

  let viewData: MagazineEditionViewData;

  if (selectedDoc && Array.isArray(selectedDoc.pages) && selectedDoc.pages.length > 0) {
    viewData = normalizeEditionPages(selectedDoc);
  } else {
    // Respaldo con la plantilla base de 20 páginas vinculada a notas reales del Blog
    let recentPosts: any[] = [];
    try {
      const blogRes = await payload.find({
        collection: 'blog-posts',
        where: { status: { equals: 'published' } },
        sort: '-createdAt',
        depth: 1,
        limit: 6,
      });
      recentPosts = blogRes?.docs || [];
    } catch {
      recentPosts = [];
    }

    const postById = new Map<string, any>();
    for (const p of recentPosts) {
      postById.set(String(p.id), p);
    }

    const templatePages = buildDefault20PageTemplate(recentPosts);
    const hydratedPages: MagazinePageViewItem[] = templatePages.map((tp, idx) => {
      const linked = tp.blogPost ? postById.get(String(tp.blogPost)) : null;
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
      };
    });

    viewData = {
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
    };
  }

  return (
    <MagazinePreviewClient
      edition={viewData}
      allEditions={allEditions}
      initialMode={requestedMode}
    />
  );
}
