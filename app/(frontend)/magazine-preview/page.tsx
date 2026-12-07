import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Lock } from 'lucide-react';
import MagazinePreviewClient, {
  type MagazineAdSlotViewItem,
  type MagazineArticleViewItem,
  type MagazineEditionOption,
  type MagazineEditionViewData,
} from '@/components/magazine/MagazinePreviewClient';
import { getMediaAlt, getMediaUrl } from '@/lib/media';
import { formatBlogDateUtc, getBlogPostSlug } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Vista Previa — Magazine Virtual | Promovêre',
  description: 'Previsualización aislada del Magazine Virtual (uso interno Project Manager).',
  robots: {
    index: false,
    follow: false,
  },
};

interface MagazinePreviewPageProps {
  searchParams: Promise<{
    edition?: string;
    id?: string;
  }>;
}

function normalizeEditionToViewData(doc: any): MagazineEditionViewData {
  const rawArticles: any[] = Array.isArray(doc?.articles) ? doc.articles : [];

  const mappedArticles: Array<MagazineArticleViewItem & { _idx: number }> = rawArticles
    .map((item: any, idx: number) => {
      const itemType: 'blog_post' | 'highlight' =
        item?.itemType === 'highlight' ? 'highlight' : 'blog_post';
      const blogPost =
        item?.blogPost && typeof item.blogPost === 'object' ? item.blogPost : null;

      if (itemType === 'blog_post' && !blogPost && !item?.customTitle) {
        return null;
      }

      const title =
        (typeof item?.customTitle === 'string' && item.customTitle.trim()) ||
        (typeof blogPost?.title === 'string' && blogPost.title.trim()) ||
        'Nota editorial';

      const excerpt =
        (typeof item?.customExcerpt === 'string' && item.customExcerpt.trim()) ||
        (typeof blogPost?.excerpt === 'string' && blogPost.excerpt.trim()) ||
        '';

      const customImgUrl = getMediaUrl(item?.customImage, '');
      const blogImgUrl = blogPost
        ? getMediaUrl(blogPost.coverImage, blogPost.coverImageUrl || '')
        : '';
      const imageUrl = customImgUrl || blogImgUrl;
      const imageAlt =
        getMediaAlt(item?.customImage, '') ||
        (blogPost ? getMediaAlt(blogPost.coverImage, title) : title);

      const sectionTag =
        (typeof item?.sectionTag === 'string' && item.sectionTag.trim()) ||
        (typeof blogPost?.category === 'string' && blogPost.category.trim()) ||
        (itemType === 'highlight' ? 'Destacado' : 'Promo News');

      const brand =
        (typeof blogPost?.brand === 'string' && blogPost.brand.trim()) || 'Promovêre';

      const dateLabel = blogPost
        ? formatBlogDateUtc(blogPost.publishedDate || blogPost.createdAt)
        : '';

      const isExternal = itemType === 'highlight';
      const href = isExternal
        ? typeof item?.externalUrl === 'string'
          ? item.externalUrl.trim()
          : ''
        : blogPost
          ? `/blog/${getBlogPostSlug(blogPost)}`
          : '';

      const orderVal =
        typeof item?.order === 'number' && Number.isFinite(item.order) ? item.order : null;

      return {
        id: String(item?.id || `art-${idx}`),
        itemType,
        sectionTag,
        featured: Boolean(item?.featured),
        title,
        excerpt,
        imageUrl,
        imageAlt,
        brand,
        dateLabel,
        href,
        isExternal,
        order: orderVal,
        _idx: idx,
      };
    })
    .filter((item): item is MagazineArticleViewItem & { _idx: number } => item !== null);

  mappedArticles.sort((a, b) => {
    if (a.order !== null && b.order !== null && a.order !== b.order) {
      return a.order - b.order;
    }
    if (a.order !== null && b.order === null) return -1;
    if (a.order === null && b.order !== null) return 1;
    return a._idx - b._idx;
  });

  const rawAdSlots: any[] = Array.isArray(doc?.adSlots) ? doc.adSlots : [];
  const mappedAdSlots: MagazineAdSlotViewItem[] = rawAdSlots.map((slot: any, idx: number) => ({
    id: String(slot?.id || `ad-${idx}`),
    imageUrl: getMediaUrl(slot?.image, ''),
    title: typeof slot?.title === 'string' ? slot.title.trim() : '',
    alt:
      (typeof slot?.alt === 'string' && slot.alt.trim()) ||
      getMediaAlt(slot?.image, slot?.title || 'Espacio partner'),
    linkUrl: typeof slot?.linkUrl === 'string' ? slot.linkUrl.trim() : '',
    placement:
      slot?.placement === 'top' || slot?.placement === 'bottom'
        ? slot.placement
        : 'between_articles',
    position:
      typeof slot?.position === 'number' && Number.isFinite(slot.position) && slot.position >= 1
        ? slot.position
        : idx + 1,
    status:
      slot?.status === 'available' || slot?.status === 'paused' ? slot.status : 'active',
  }));

  return {
    id: String(doc?.id || ''),
    slug: typeof doc?.slug === 'string' ? doc.slug.trim() : '',
    title: typeof doc?.title === 'string' ? doc.title.trim() : 'Magazine Virtual Promovêre',
    subtitle: typeof doc?.subtitle === 'string' ? doc.subtitle.trim() : '',
    editionNumber: typeof doc?.editionNumber === 'string' ? doc.editionNumber.trim() : '',
    periodLabel: typeof doc?.periodLabel === 'string' ? doc.periodLabel.trim() : '',
    status:
      doc?.status === 'review' || doc?.status === 'approved' ? doc.status : 'draft',
    coverImageUrl: getMediaUrl(doc?.coverImage, ''),
    coverImageAlt: getMediaAlt(doc?.coverImage, doc?.title || 'Portada Magazine Virtual'),
    editorialNote: typeof doc?.editorialNote === 'string' ? doc.editorialNote.trim() : '',
    articles: mappedArticles.map(({ _idx: _ignored, ...rest }) => rest),
    adSlots: mappedAdSlots,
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

  if (selectedDoc) {
    viewData = normalizeEditionToViewData(selectedDoc);
  } else {
    // Respaldo estructural con notas reales del Blog si aún no hay ediciones creadas
    let recentPosts: any[] = [];
    try {
      const blogRes = await payload.find({
        collection: 'blog-posts',
        where: { status: { equals: 'published' } },
        sort: '-createdAt',
        depth: 1,
        limit: 4,
      });
      recentPosts = blogRes?.docs || [];
    } catch {
      recentPosts = [];
    }

    const fallbackArticles: MagazineArticleViewItem[] = recentPosts.map(
      (post: any, idx: number) => ({
        id: String(post.id || `demo-${idx}`),
        itemType: 'blog_post',
        sectionTag: post.category || 'Promo News',
        featured: idx === 0,
        title: post.title || 'Nota de Blog',
        excerpt: post.excerpt || '',
        imageUrl: getMediaUrl(post.coverImage, post.coverImageUrl || ''),
        imageAlt: getMediaAlt(post.coverImage, post.title || 'Nota de Blog'),
        brand: post.brand || 'Promovêre',
        dateLabel: formatBlogDateUtc(post.publishedDate || post.createdAt),
        href: `/blog/${getBlogPostSlug(post)}`,
        isExternal: false,
        order: idx + 1,
      })
    );

    viewData = {
      id: 'demo',
      slug: 'demo',
      title: 'Promovêre Magazine Virtual',
      subtitle:
        'Edición digital curada con novedades del Blog y espacios destacados para marcas y destinos.',
      editionNumber: 'Edición Preview',
      periodLabel: 'En preparación',
      status: 'draft',
      coverImageUrl: fallbackArticles[0]?.imageUrl || '',
      coverImageAlt: fallbackArticles[0]?.imageAlt || 'Promovêre Magazine Virtual',
      editorialNote: '',
      articles: fallbackArticles,
      adSlots: [
        {
          id: 'demo-slot-1',
          imageUrl: '',
          title: 'Espacio Partner #1 (Intercalado)',
          alt: 'Espacio publicitario disponible',
          linkUrl: '',
          placement: 'between_articles',
          position: 2,
          status: 'available',
        },
      ],
      isFallbackDemo: true,
    };
  }

  return <MagazinePreviewClient edition={viewData} allEditions={allEditions} />;
}
