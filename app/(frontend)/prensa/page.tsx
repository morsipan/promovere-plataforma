import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { ArrowLeft, BookOpen, Newspaper, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageLivePreview from '@/components/PageLivePreview';
import PressSection from '@/components/blocks/PressSection';
import { pressContent } from '@/data/content';
import { sortPressItemsNewestFirst } from '@/lib/press';
import { resolveBlogSettings } from '@/lib/blogSettings';
import { renderSafeBrandTitle } from '@/lib/safeTitleSpan';
import { getMediaUrl } from '@/lib/media';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const defaultTitle = 'Prensa, Entrevistas y Coberturas en Medios — Promovêre';
  const defaultDescription =
    'Sección unificada de prensa de Promovêre: notas en medios especializados del trade turístico, entrevistas y coberturas en video.';

  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'prensa' } },
      depth: 1,
      limit: 1,
    });
    const page = docs?.[0] as any;
    const metaTitle = page?.meta?.title?.trim() || defaultTitle;
    const metaDescription = page?.meta?.description?.trim() || defaultDescription;
    const imageUrl = page?.meta?.image ? getMediaUrl(page.meta.image, '') : '';

    return {
      title: metaTitle,
      description: metaDescription,
      openGraph: {
        title: metaTitle,
        description: metaDescription,
        images: imageUrl ? [{ url: imageUrl }] : undefined,
      },
    };
  } catch {
    return {
      title: defaultTitle,
      description: defaultDescription,
    };
  }
}

export default async function PrensaPage() {
  let pageDoc: any = null;
  let headerData: any = null;
  let footerData: any = null;
  let siteSettings: any = null;
  let blogSettings: any = null;
  let pressItems: any[] = [];

  try {
    const payload = await getPayload({ config });
    const [{ docs }, headerRes, footerRes, settingsRes, blogSettingsRes, pressRes] = await Promise.all([
      payload
        .find({
          collection: 'pages',
          where: { slug: { equals: 'prensa' } },
          depth: 2,
          limit: 1,
        })
        .catch(() => ({ docs: [] })),
      payload.findGlobal({ slug: 'header', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'footer', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'site-settings', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'blog-settings', depth: 2 }).catch(() => null),
      payload
        .find({
          collection: 'press-items',
          where: { status: { equals: 'published' } },
          sort: '-createdAt',
          depth: 1,
          limit: 200,
        })
        .catch(() => ({ docs: [] })),
    ]);

    if (docs && docs.length > 0) {
      pageDoc = docs[0];
    }
    headerData = headerRes;
    footerData = footerRes;
    siteSettings = settingsRes;
    blogSettings = blogSettingsRes;
    pressItems = sortPressItemsNewestFirst(pressRes?.docs || []);
  } catch {
    // Fallback a contenido estático centralizado si aún no existe documento en CMS
  }

  // Preservar siempre los encabezados y banners de BlogSettings salvo bloques custom adicionales
  const hasCustomLayoutBlocks =
    pageDoc &&
    Array.isArray(pageDoc.layout) &&
    pageDoc.layout.some((b: any) => b?.blockType && b.blockType !== 'press');

  if (hasCustomLayoutBlocks) {
    return (
      <PageLivePreview
        initialData={pageDoc}
        headerData={headerData}
        footerData={footerData}
        siteSettings={siteSettings}
        blogSettings={blogSettings}
        pressItems={pressItems}
        slug="prensa"
        showFaqs={false}
      />
    );
  }

  const resolvedEditorial = resolveBlogSettings(blogSettings);
  const hdr = resolvedEditorial.pressHeader;
  const isDarkHdr = hdr.theme === 'dark' || Boolean(hdr.bgImageUrl);
  const isCentered = hdr.align === 'center';

  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      <Navbar data={headerData} />

      {/* Encabezado dinámico de página dedicada de Prensa Unificada */}
      <section
        className="pt-28 pb-14 relative overflow-hidden"
        style={{ backgroundColor: hdr.bgColor }}
      >
        {hdr.bgImageUrl ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url("${hdr.bgImageUrl}")` }}
            />
            {hdr.overlayOpacity > 0 ? (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundColor: hdr.overlayColor,
                  opacity: hdr.overlayOpacity / 100,
                }}
              />
            ) : null}
          </>
        ) : isDarkHdr ? (
          <>
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#3cac59]/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#1b87c7]/25 blur-3xl pointer-events-none" />
          </>
        ) : null}

        <div
          className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
            isCentered ? 'text-center flex flex-col items-center' : ''
          }`}
        >
          <Link
            href="/"
            className={`inline-flex items-center gap-2 text-xs font-bold mb-6 transition-colors ${
              isDarkHdr
                ? 'text-[#f9f9f9]/85 hover:text-white'
                : 'text-[#4d4e4f]/75 hover:text-[#4d4e4f]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Inicio</span>
          </Link>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 w-fit ${
              isDarkHdr
                ? 'bg-white/15 border-white/25 text-white'
                : 'bg-white border-slate-200 text-[#4d4e4f]'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>{hdr.eyebrow || pressContent.badge}</span>
          </div>

          <h1
            className={`font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4 max-w-3xl ${
              isDarkHdr ? 'text-white' : 'text-[#4d4e4f]'
            }`}
          >
            {renderSafeBrandTitle(hdr.title || pressContent.title)}
          </h1>
          <p
            className={`text-base sm:text-lg max-w-2xl leading-relaxed mb-8 ${
              isDarkHdr ? 'text-[#f9f9f9]/85' : 'text-[#4d4e4f]/80'
            }`}
          >
            {hdr.subtitle || pressContent.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/blog"
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors ${
                isDarkHdr
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-[#4d4e4f]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#1b87c7]" />
              <span>Ir al Blog Propio</span>
            </Link>
            <Link
              href="/comunidad"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#2d8d45] text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Acceder a Comunidad Promovêre</span>
            </Link>
          </div>
        </div>
      </section>

      <PressSection
        collectionItems={pressItems}
        blogSettings={blogSettings}
        hideViewAllCta
        showFilters
      />

      <Footer data={footerData} settings={siteSettings} />
    </main>
  );
}
