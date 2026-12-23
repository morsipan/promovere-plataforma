'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Building2, Calendar, ExternalLink, Tag } from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';
import { getBlogPostSlug, formatBlogDateUtc } from '@/lib/blog';
import { resolveBlogSettings, type BlogSettingsData } from '@/lib/blogSettings';
import NewsInlineBanner from '@/components/blocks/NewsInlineBanner';
import type { BlogPostCMS } from '@/components/blocks/BlogSection';
import { normalizeBlogCategory } from '@/lib/communityTaxonomies';

export interface CommunityNewsBlogSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    itemsLimit?: number | null;
    ctaLabel?: string | null;
    ctaUrl?: string | null;
  };
  collectionPosts?: BlogPostCMS[] | null;
  blogSettings?: BlogSettingsData | null;
}

const FALLBACK_BLOG_POSTS: BlogPostCMS[] = [
  {
    id: 'fb-blog-1',
    slug: 'caribe-mexicano-claves-comerciales',
    title: 'Destinos y representaciones oficiales para potenciar tu oferta',
    category: 'Cada Rep y destino',
    brand: 'Promovêre',
    excerpt:
      'Repasamos los diferenciales clave de nuestras marcas representadas para asesorar con mayor precisión a tus pasajeros.',
    image: '/assets/reps/rep-hero-caribe-mexicano.jpg',
  },
  {
    id: 'fb-blog-2',
    slug: 'tips-comerciales-venta-consultiva',
    title: 'Tips comerciales para mejorar la conversión en viajes a medida',
    category: 'Tips comercial',
    brand: 'Promovêre',
    excerpt:
      'Cómo estructurar propuestas claras, destacar valor agregado y acompañar al viajero en cada etapa de la decisión.',
    image: '/assets/reps/rep-hero-mais-brasil.jpg',
  },
  {
    id: 'fb-blog-3',
    slug: 'guias-de-ventas-trade-latam',
    title: 'Guías prácticas y novedades del trade turístico en América Latina',
    category: 'Guías de ventas',
    brand: 'Promovêre',
    excerpt:
      'Tendencias de temporada, herramientas digitales y recursos editoriales actualizados para agencias y operadores.',
    image: '/assets/reps/rep-hero-hellenic-travel-network.jpg',
  },
];

export default function CommunityNewsBlogSection({
  data,
  collectionPosts = [],
  blogSettings,
}: CommunityNewsBlogSectionProps) {
  const appearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blancoHumo',
    theme: 'light',
    accentColor: 'azul',
    buttonColor: 'azul',
    badgeColor: 'verde',
  });

  const blogStyle = resolveBlogSettings(blogSettings);

  const badge = data?.badge || 'GUÍAS COMERCIALES Y NOVEDADES';
  const title = data?.title || 'Guías comerciales y tendencias para potenciar tus ventas';
  const subtitle =
    data?.subtitle ||
    'Recursos editoriales, lanzamientos de destinos y novedades de nuestras marcas representadas para profesionales del turismo.';
  const itemsLimit =
    typeof data?.itemsLimit === 'number' && data.itemsLimit > 0 ? Math.min(data.itemsLimit, 3) : 3;
  const ctaLabel = data?.ctaLabel || 'Acceder a Guías comerciales y novedades';
  const ctaUrl = data?.ctaUrl || '/blog';

  const realPosts = Array.isArray(collectionPosts) ? collectionPosts : [];
  const posts = (
    realPosts.length >= itemsLimit
      ? realPosts
      : [
          ...realPosts,
          ...FALLBACK_BLOG_POSTS.filter(
            (fb) => !realPosts.some((rp) => rp.title.toLowerCase() === fb.title.toLowerCase())
          ),
        ]
  ).slice(0, itemsLimit);
  const inlineBanner = blogStyle.promoNewsBanner1 || blogStyle.banners[0] || null;

  return (
    <section
      id="novedades"
      className={`relative overflow-hidden py-16 sm:py-20 scroll-mt-24 ${appearance.bgClass}`}
    >
      {appearance.backgroundImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url("${appearance.backgroundImageUrl}")` }}
        />
      )}
      {appearance.hasOverlay && (
        <div
          className={`absolute inset-0 pointer-events-none ${appearance.overlayClass}`}
          style={appearance.overlayStyle}
        />
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="max-w-3xl mb-10 sm:mb-12">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${appearance.badgeClass}`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{badge}</span>
          </div>
          <h2
            className={`font-baloo text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight ${appearance.titleClass}`}
          >
            {title}
          </h2>
          {subtitle && (
            <p
              className={`font-roboto text-sm sm:text-base mt-3 leading-relaxed ${appearance.subtitleClass}`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Grilla de Notas Reales de Blog (Promo News) */}
        {posts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm text-[#4d4e4f]/70">
            Próximamente publicaremos nuevas guías y novedades del trade.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, idx) => {
              const postSlug = getBlogPostSlug(post);
              const isFallbackPost = String(post.id || '').startsWith('fb-blog-');
              // Ruta relativa siempre hacia el blog propio de la nueva plataforma
              const href = isFallbackPost ? '/blog' : `/blog/${postSlug}`;
              const coverSrc =
                getMediaUrl(post.coverImage, '') ||
                post.coverImageUrl ||
                post.image ||
                '/assets/reps/rep-hero-caribe-mexicano.jpg';
              const categoryLabel = normalizeBlogCategory(post.category);
              const dateLabel = formatBlogDateUtc(post.publishedDate);

              const showInlineBannerAfter =
                Boolean(inlineBanner) && idx === 2 && posts.length > 3;

              return (
                <React.Fragment key={String(post.id || postSlug || idx)}>
                  <article className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block h-52 w-full overflow-hidden bg-slate-100"
                    >
                      <img
                        src={coverSrc}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${blogStyle.categoryListBadgeClass}`}
                        >
                          <Tag className="w-3 h-3" />
                          <span>{categoryLabel}</span>
                        </span>
                        {post.brand && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${blogStyle.tagListBadgeClass}`}
                          >
                            <Building2 className="w-3 h-3" />
                            <span>{post.brand}</span>
                          </span>
                        )}
                      </div>
                    </a>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        {dateLabel && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4d4e4f]/60 mb-2">
                            <Calendar className="w-3.5 h-3.5 text-[#1b87c7]" />
                            <span>{dateLabel}</span>
                          </div>
                        )}
                        <h3 className="font-baloo text-lg sm:text-xl font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] transition-colors leading-snug line-clamp-2">
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-underline text-inherit"
                          >
                            {post.title}
                          </a>
                        </h3>
                        {post.excerpt && (
                          <p className="font-roboto text-xs sm:text-sm text-[#4d4e4f]/75 mt-2 line-clamp-3 leading-relaxed">
                            {post.excerpt}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:text-[#156ea3] no-underline"
                        >
                          <span>Leer nota completa</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>

                  {showInlineBannerAfter && inlineBanner && (
                    <div className="md:col-span-2 lg:col-span-3">
                      <NewsInlineBanner banner={inlineBanner} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* CTA Inferior */}
        <div className="mt-10 text-center">
          <Link
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-roboto font-bold text-sm shadow-sm no-underline transition-all hover:scale-[1.02] ${appearance.buttonClass}`}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
