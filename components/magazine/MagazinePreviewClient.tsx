'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  Monitor,
  Pencil,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react';

export interface MagazineArticleViewItem {
  id: string;
  itemType: 'blog_post' | 'highlight';
  sectionTag: string;
  featured: boolean;
  title: string;
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  brand: string;
  dateLabel: string;
  href: string;
  isExternal: boolean;
  order: number | null;
}

export interface MagazineAdSlotViewItem {
  id: string;
  imageUrl: string;
  title: string;
  alt: string;
  linkUrl: string;
  placement: 'top' | 'between_articles' | 'bottom';
  position: number;
  status: 'active' | 'available' | 'paused';
}

export interface MagazineEditionViewData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  editionNumber: string;
  periodLabel: string;
  status: 'draft' | 'review' | 'approved';
  coverImageUrl: string;
  coverImageAlt: string;
  editorialNote: string;
  articles: MagazineArticleViewItem[];
  adSlots: MagazineAdSlotViewItem[];
  isFallbackDemo?: boolean;
}

export interface MagazineEditionOption {
  id: string;
  slug: string;
  title: string;
  editionNumber: string;
  status: string;
}

interface MagazinePreviewClientProps {
  edition: MagazineEditionViewData;
  allEditions: MagazineEditionOption[];
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  draft: {
    label: 'Borrador (Solo PM)',
    className: 'bg-[#4d4e4f]/10 text-[#4d4e4f] border-[#4d4e4f]/20',
  },
  review: {
    label: 'En Revisión (Solo PM)',
    className: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/25',
  },
  approved: {
    label: 'Aprobada (Aislada)',
    className: 'bg-[#3cac59]/10 text-[#3cac59] border-[#3cac59]/25',
  },
};

function AdSlotCard({ slot }: { slot: MagazineAdSlotViewItem }) {
  const [imgError, setImgError] = useState(false);

  if (slot.status === 'paused') return null;

  if (slot.status === 'available') {
    return (
      <aside
        aria-label={slot.title || `Espacio disponible posición ${slot.position}`}
        className="rounded-2xl border-2 border-dashed border-[#1b87c7]/35 bg-white/80 p-5 text-center"
      >
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] font-bold uppercase tracking-wider mb-2">
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Espacio Publicitario Disponible</span>
        </div>
        <p className="font-heading text-base font-bold text-[#4d4e4f]">
          {slot.title || `Posición #${slot.position}`}
        </p>
        <p className="text-xs text-[#4d4e4f]/70 mt-1">
          Espacio reservable para marca o destino partner (sin creatividad cargada aún).
        </p>
      </aside>
    );
  }

  const hasValidImage = Boolean(slot.imageUrl) && !imgError;

  const innerContent = (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-gray-100 bg-[#f9f9f9]">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#4d4e4f]/65">
          Espacio Partner
        </span>
        {slot.linkUrl ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1b87c7]">
            <span>Visitar</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        ) : null}
      </div>

      {hasValidImage ? (
        <div className="relative w-full bg-[#f9f9f9]">
          <img
            src={slot.imageUrl}
            alt={slot.alt || slot.title || 'Espacio publicitario'}
            onError={() => setImgError(true)}
            className="w-full h-auto max-h-[340px] object-cover block transition-transform duration-300 group-hover:scale-[1.01]"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 px-6 bg-gradient-to-br from-[#1b87c7]/10 via-[#f9f9f9] to-[#3cac59]/10 text-center">
          <ImageIcon className="w-8 h-8 text-[#1b87c7]/60 mb-2" />
          <p className="font-heading text-base font-bold text-[#4d4e4f]">
            {slot.title || 'Espacio Partner Promovêre'}
          </p>
          {slot.alt ? (
            <p className="text-xs text-[#4d4e4f]/70 mt-1 max-w-md">{slot.alt}</p>
          ) : null}
        </div>
      )}

      {slot.title && hasValidImage ? (
        <div className="px-4 py-2.5 bg-white flex items-center justify-between gap-3">
          <p className="font-heading text-sm font-bold text-[#4d4e4f] truncate">{slot.title}</p>
          {slot.linkUrl ? (
            <ArrowUpRight className="w-4 h-4 text-[#3cac59] shrink-0" />
          ) : null}
        </div>
      ) : null}
    </div>
  );

  if (slot.linkUrl) {
    return (
      <aside aria-label={slot.title || 'Espacio partner'}>
        <a
          href={slot.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block focus:outline-none focus:ring-2 focus:ring-[#1b87c7] rounded-2xl"
        >
          {innerContent}
        </a>
      </aside>
    );
  }

  return <aside aria-label={slot.title || 'Espacio partner'}>{innerContent}</aside>;
}

function ArticleCard({
  article,
  isMobileViewport,
}: {
  article: MagazineArticleViewItem;
  isMobileViewport: boolean;
}) {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(article.imageUrl) && !imgError;

  const cardBody = (
    <article
      className={`group overflow-hidden rounded-2xl bg-white border transition-all duration-200 hover:shadow-md ${
        article.featured
          ? 'border-[#1b87c7]/35 shadow-sm'
          : 'border-gray-200/80 shadow-[0_1px_3px_rgba(77,78,79,0.06)]'
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7]/80 to-[#3cac59]/75 ${
          article.featured ? 'aspect-[16/10]' : 'aspect-[16/9]'
        }`}
      >
        {hasImage ? (
          <img
            src={article.imageUrl}
            alt={article.imageAlt || article.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white/90 text-center">
            <BookOpen className="w-8 h-8 mb-2 opacity-85" />
            <span className="font-heading text-xs font-bold uppercase tracking-widest opacity-80">
              Promovêre Magazine
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {article.featured ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3cac59] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>Destacada</span>
            </span>
          ) : null}
          {article.sectionTag ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4d4e4f]/85 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wider">
              <Tag className="w-3 h-3 text-[#3cac59]" />
              <span>{article.sectionTag}</span>
            </span>
          ) : null}
        </div>
      </div>

      <div className={article.featured && !isMobileViewport ? 'p-6' : 'p-4 sm:p-5'}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4d4e4f]/65 mb-2">
          {article.brand ? (
            <span className="font-bold text-[#1b87c7]">{article.brand}</span>
          ) : null}
          {article.dateLabel ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#3cac59]" />
              <span>{article.dateLabel}</span>
            </span>
          ) : null}
        </div>

        <h2
          className={`font-heading font-bold text-[#4d4e4f] leading-snug group-hover:text-[#1b87c7] transition-colors ${
            article.featured ? 'text-xl sm:text-2xl' : 'text-lg'
          }`}
        >
          {article.title}
        </h2>

        {article.excerpt ? (
          <p className="mt-2 text-sm text-[#4d4e4f]/80 leading-relaxed line-clamp-3">
            {article.excerpt}
          </p>
        ) : null}

        {article.href ? (
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold text-[#1b87c7] inline-flex items-center gap-1.5 group-hover:text-[#3cac59] transition-colors">
              <span>
                {article.isExternal ? 'Abrir enlace destacado' : 'Leer nota completa'}
              </span>
              {article.isExternal ? (
                <ExternalLink className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5" />
              )}
            </span>
          </div>
        ) : null}
      </div>
    </article>
  );

  if (!article.href) return cardBody;

  if (article.isExternal) {
    return (
      <a
        href={article.href}
        target="_blank"
        rel="noopener noreferrer"
        className="block focus:outline-none focus:ring-2 focus:ring-[#1b87c7] rounded-2xl"
      >
        {cardBody}
      </a>
    );
  }

  return (
    <Link
      href={article.href}
      target="_blank"
      rel="noopener noreferrer"
      className="block focus:outline-none focus:ring-2 focus:ring-[#1b87c7] rounded-2xl"
    >
      {cardBody}
    </Link>
  );
}

export default function MagazinePreviewClient({
  edition,
  allEditions,
}: MagazinePreviewClientProps) {
  const [viewportMode, setViewportMode] = useState<'mobile' | 'responsive'>('mobile');
  const [coverImgError, setCoverImgError] = useState(false);

  const visibleAdSlots = useMemo(
    () => edition.adSlots.filter((s) => s.status !== 'paused'),
    [edition.adSlots]
  );

  const topAds = useMemo(
    () =>
      visibleAdSlots
        .filter((s) => s.placement === 'top')
        .sort((a, b) => a.position - b.position),
    [visibleAdSlots]
  );

  const betweenAdsByPosition = useMemo(() => {
    const map = new Map<number, MagazineAdSlotViewItem[]>();
    const between = visibleAdSlots
      .filter((s) => s.placement === 'between_articles')
      .sort((a, b) => a.position - b.position);

    for (const ad of between) {
      const targetPos = Math.max(1, Math.floor(ad.position || 1));
      const existing = map.get(targetPos) || [];
      existing.push(ad);
      map.set(targetPos, existing);
    }
    return map;
  }, [visibleAdSlots]);

  const overflowBetweenAds = useMemo(() => {
    const maxArticles = edition.articles.length;
    const extras: MagazineAdSlotViewItem[] = [];
    betweenAdsByPosition.forEach((ads, pos) => {
      if (pos > maxArticles) {
        extras.push(...ads);
      }
    });
    return extras;
  }, [betweenAdsByPosition, edition.articles.length]);

  const bottomAds = useMemo(
    () => [
      ...overflowBetweenAds,
      ...visibleAdSlots
        .filter((s) => s.placement === 'bottom')
        .sort((a, b) => a.position - b.position),
    ],
    [overflowBetweenAds, visibleAdSlots]
  );

  const statusMeta = STATUS_LABELS[edition.status] || STATUS_LABELS.draft;
  const isMobileFrame = viewportMode === 'mobile';
  const hasCoverImg = Boolean(edition.coverImageUrl) && !coverImgError;

  const adminEditHref = edition.isFallbackDemo
    ? '/admin/collections/magazine-editions/create'
    : `/admin/collections/magazine-editions/${encodeURIComponent(edition.id)}`;

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      {/* Barra superior exclusiva de previsualización PM (no es navegación pública) */}
      <header className="sticky top-0 z-40 bg-[#4d4e4f] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3cac59] text-white text-[11px] font-bold uppercase tracking-wider shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Preview PM</span>
            </span>
            <span className="font-heading text-sm sm:text-base font-bold truncate">
              Magazine Virtual · Vista Aislada
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allEditions.length > 1 ? (
              <div className="flex items-center gap-1.5">
                <label htmlFor="magazine-edition-switcher" className="sr-only">
                  Cambiar edición
                </label>
                <select
                  id="magazine-edition-switcher"
                  value={edition.slug || edition.id}
                  onChange={(e) => {
                    const selected = allEditions.find(
                      (item) => (item.slug || item.id) === e.target.value
                    );
                    if (!selected) return;
                    const query = selected.slug
                      ? `edition=${encodeURIComponent(selected.slug)}`
                      : `id=${encodeURIComponent(selected.id)}`;
                    window.location.href = `/magazine-preview?${query}`;
                  }}
                  className="rounded-lg bg-white/10 border border-white/20 text-white text-xs font-medium px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                >
                  {allEditions.map((item) => (
                    <option
                      key={item.id}
                      value={item.slug || item.id}
                      className="text-[#4d4e4f] bg-white"
                    >
                      {item.editionNumber ? `${item.editionNumber} — ` : ''}
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {/* Selector de viewport: Mobile-first vs Responsive completo */}
            <div
              className="hidden sm:inline-flex items-center rounded-lg bg-white/10 p-0.5 border border-white/15"
              role="group"
              aria-label="Modo de previsualización"
            >
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  isMobileFrame
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('responsive')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  !isMobileFrame
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Completo</span>
              </button>
            </div>

            <Link
              href={adminEditHref}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-xs font-bold transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{edition.isFallbackDemo ? 'Crear Edición' : 'Editar en CMS'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Aviso informativo cuando todavía no hay ediciones cargadas en CMS */}
      {edition.isFallbackDemo ? (
        <div className="max-w-3xl mx-auto px-4 pt-5">
          <div className="rounded-2xl border border-[#1b87c7]/30 bg-[#1b87c7]/5 px-4 py-3 text-xs sm:text-sm text-[#4d4e4f]">
            <p className="font-heading font-bold text-[#1b87c7] mb-0.5">
              Vista demostrativa inicial (sin ediciones guardadas todavía)
            </p>
            <p className="text-[#4d4e4f]/80">
              Se están mostrando notas publicadas actuales del Blog como referencia estructural.
              Creá tu primera edición en{' '}
              <Link
                href="/admin/collections/magazine-editions/create"
                className="font-bold text-[#1b87c7] underline"
              >
                /admin/collections/magazine-editions
              </Link>{' '}
              para curar el orden editorial y configurar los espacios publicitarios.
            </p>
          </div>
        </div>
      ) : null}

      {/* Contenedor principal de la revista digital (Mobile-first) */}
      <div className="py-6 sm:py-8 px-3 sm:px-6">
        <main
          className={`mx-auto transition-all duration-200 ${
            isMobileFrame
              ? 'max-w-[430px] rounded-[28px] border border-gray-200 bg-[#f9f9f9] shadow-xl overflow-hidden'
              : 'max-w-4xl'
          }`}
        >
          {/* Cabecera editorial (Masthead) */}
          <section className="bg-white border-b border-gray-200/80 px-5 pt-6 pb-5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-widest text-[#4d4e4f]/65 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[#1b87c7]">
                <BookOpen className="w-3.5 h-3.5 text-[#3cac59]" />
                <span>Promovêre Magazine</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusMeta.className}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4d4e4f]/70 mb-2">
              {edition.editionNumber ? (
                <span className="px-2.5 py-0.5 rounded-full bg-[#3cac59]/10 text-[#3cac59] font-bold">
                  {edition.editionNumber}
                </span>
              ) : null}
              {edition.periodLabel ? (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#1b87c7]" />
                  <span>{edition.periodLabel}</span>
                </span>
              ) : null}
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f] leading-tight tracking-tight">
              {edition.title}
            </h1>

            {edition.subtitle ? (
              <p className="mt-2 text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed">
                {edition.subtitle}
              </p>
            ) : null}

            {/* Imagen de Portada */}
            <div className="mt-5 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] aspect-[16/10]">
              {hasCoverImg ? (
                <img
                  src={edition.coverImageUrl}
                  alt={edition.coverImageAlt || edition.title}
                  onError={() => setCoverImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white text-center">
                  <span className="font-heading text-xs uppercase tracking-[0.22em] text-white/80 mb-2">
                    Edición Digital · Trade Turístico LATAM
                  </span>
                  <span className="font-heading text-2xl font-extrabold tracking-tight">
                    Promovêre
                  </span>
                </div>
              )}
            </div>

            {edition.editorialNote ? (
              <div className="mt-5 rounded-xl bg-[#f9f9f9] border-l-4 border-[#3cac59] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#3cac59] mb-1">
                  Nota Editorial
                </p>
                <p className="text-sm text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line">
                  {edition.editorialNote}
                </p>
              </div>
            ) : null}
          </section>

          {/* Cuerpo editorial: banners superiores, notas intercaladas con espacios publicitarios y cierre */}
          <div className="px-4 sm:px-6 py-6 space-y-6">
            {/* Espacios publicitarios superiores */}
            {topAds.length > 0 ? (
              <section aria-label="Espacios destacados superiores" className="space-y-4">
                {topAds.map((slot) => (
                  <AdSlotCard key={slot.id} slot={slot} />
                ))}
              </section>
            ) : null}

            {/* Notas seleccionadas + espacios intercalados */}
            <section aria-label="Notas de la edición" className="space-y-5">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <h2 className="font-heading text-lg font-bold text-[#4d4e4f]">
                  Contenidos de esta Edición
                </h2>
                <span className="text-xs font-medium text-[#4d4e4f]/65">
                  {edition.articles.length}{' '}
                  {edition.articles.length === 1 ? 'nota' : 'notas'}
                </span>
              </div>

              {edition.articles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                  <BookOpen className="w-8 h-8 text-[#1b87c7]/50 mx-auto mb-2" />
                  <p className="font-heading text-base font-bold text-[#4d4e4f]">
                    Aún no hay notas seleccionadas en esta edición
                  </p>
                  <p className="text-xs text-[#4d4e4f]/70 mt-1">
                    Agregá notas del Blog o bloques destacados desde el editor de Magazine Virtual
                    en /admin.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {edition.articles.map((article, idx) => {
                    const positionNumber = idx + 1;
                    const interleavedAds = betweenAdsByPosition.get(positionNumber) || [];

                    return (
                      <React.Fragment key={article.id}>
                        <ArticleCard
                          article={article}
                          isMobileViewport={isMobileFrame}
                        />
                        {interleavedAds.map((slot) => (
                          <AdSlotCard key={slot.id} slot={slot} />
                        ))}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Espacios publicitarios de cierre / contratapa */}
            {bottomAds.length > 0 ? (
              <section aria-label="Espacios de cierre" className="space-y-4 pt-2">
                {bottomAds.map((slot) => (
                  <AdSlotCard key={slot.id} slot={slot} />
                ))}
              </section>
            ) : null}

            {/* Colofón aislado del Magazine (sin Footer público) */}
            <footer className="pt-4 pb-2 border-t border-gray-200 text-center">
              <p className="font-heading text-sm font-bold text-[#4d4e4f]">
                Promovêre · Magazine Virtual
              </p>
              <p className="text-[11px] text-[#4d4e4f]/65 mt-1">
                Previsualización interna restringida al Project Manager · No indexada ni enlazada
                en navegación pública.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
