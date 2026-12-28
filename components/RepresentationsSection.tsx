'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { MapPin, Building2, ArrowUpRight, X, Sparkles, PlusCircle } from 'lucide-react';
import { representationsContent } from '@/data/content';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, AppearanceData } from '@/lib/appearance';

interface RepresentationItemCMS {
  id?: string | number;
  slug?: string | null;
  cardType?: 'rep' | 'cta' | null;
  title: string;
  brand: string;
  country: string;
  category?: string;
  serviceBadge?: string | null;
  locationSubtitle?: string | null;
  tag?: string;
  description: string;
  popupSummary?: string | null;
  popupHighlights?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  image?: unknown;
  coverImage?: unknown;
  logo?: unknown;
  imageUrl?: string;
  coverImageUrl?: string | null;
  isPublished?: boolean | null;
}

interface RepresentationsSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string;
    title?: string;
    subtitle?: string;
    items?: RepresentationItemCMS[];
  };
  collectionReps?: RepresentationItemCMS[] | null;
}

interface ExtractedMetric {
  prefix: string;
  value: number;
  rawNumber: string;
  label: string;
}

function extractNumericHighlights(item: RepresentationItemCMS): ExtractedMetric[] {
  const results: ExtractedMetric[] = [];
  const seen = new Set<string>();

  // 1. Priorizar cifras explícitas configuradas en `popupHighlights` (ej: "+25 centros de consumo")
  if (typeof item.popupHighlights === 'string' && item.popupHighlights.trim().length > 0) {
    const segments = item.popupHighlights
      .split(/[·|;]/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const seg of segments) {
      const match = seg.match(/^(\+?)(\d[\d.]*)\s+(.+)$/);
      if (!match) continue;
      const prefix = match[1] || '';
      const rawNumber = match[2];
      const label = match[3].trim();
      const numeric = Number(rawNumber.replace(/\./g, ''));
      if (!Number.isFinite(numeric) || numeric <= 0 || !label) continue;
      const dedupeKey = `${rawNumber}-${label.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      results.push({ prefix, value: numeric, rawNumber, label });
      if (results.length >= 3) return results;
    }

    if (results.length > 0) {
      return results;
    }
  }

  // 2. Respaldo automático extrayendo cifras de los textos descriptivos
  const combined = `${item.tag || ''} · ${item.locationSubtitle || ''} · ${item.description || ''} · ${item.popupSummary || ''}`;

  const patterns: Array<{ regex: RegExp; labelFn: (m: RegExpExecArray) => string }> = [
    {
      regex: /(\+?)(\d[\d.]*)\s*(centros de consumo|circuitos garantizados|sitios de buceo|hoteles y servicios|propiedades|experiencias|países|paises|destinos|hoteles|circuitos|años)/gi,
      labelFn: (m) => m[3].trim(),
    },
    {
      regex: /desde\s+(?:el\s+año\s+)?(20\d{2})/gi,
      labelFn: () => 'Desde',
    },
    {
      regex: /incorporada\s+en\s+(20\d{2})/gi,
      labelFn: () => 'Incorporación',
    },
  ];

  for (const { regex, labelFn } of patterns) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(combined)) !== null) {
      const isYear = m.length === 2;
      const prefix = isYear ? '' : m[1] || '';
      const rawNumber = isYear ? m[1] : m[2];
      const numeric = Number(rawNumber.replace(/\./g, ''));
      if (!Number.isFinite(numeric) || numeric <= 0) continue;
      const label = labelFn(m);
      const dedupeKey = `${rawNumber}-${label.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      results.push({ prefix, value: numeric, rawNumber, label });
      if (results.length >= 3) return results;
    }
  }

  return results;
}

function AnimatedPopupNumber({ prefix, target, rawNumber }: { prefix: string; target: number; rawNumber: string }) {
  const [display, setDisplay] = useState(`${prefix}${rawNumber}`);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || target >= 1900 && target <= 2100) {
      setDisplay(`${prefix}${rawNumber}`);
      return;
    }

    const useDots = rawNumber.includes('.');
    let rafId = 0;
    const start = performance.now();
    const duration = 850;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.round(target * eased);
      const formatted = useDots
        ? String(current).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
        : String(current);
      setDisplay(p >= 1 ? `${prefix}${rawNumber}` : `${prefix}${formatted}`);
      if (p < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefix, target, rawNumber]);

  return <span className="tabular-nums">{display}</span>;
}

function normalizeBrandKey(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function resolvePublishedRepSlug(
  item: RepresentationItemCMS,
  collectionReps?: RepresentationItemCMS[] | null
): string | null {
  if (item.cardType === 'cta') return null;

  const publishedReps = Array.isArray(collectionReps)
    ? collectionReps.filter(
        (r) => r.isPublished !== false && typeof r.slug === 'string' && r.slug.trim().length > 0
      )
    : [];

  const directSlug =
    typeof item.slug === 'string' && item.slug.trim().length > 0 ? item.slug.trim() : '';

  if (directSlug) {
    if (publishedReps.length === 0) return directSlug;
    const matchedBySlug = publishedReps.find(
      (r) => normalizeBrandKey(r.slug) === normalizeBrandKey(directSlug)
    );
    if (matchedBySlug?.slug) return matchedBySlug.slug.trim();
  }

  if (publishedReps.length === 0) return null;

  const itemBrandKey = normalizeBrandKey(item.brand);
  const itemTitleKey = normalizeBrandKey(item.title);

  const matched = publishedReps.find((r) => {
    const repBrandKey = normalizeBrandKey(r.brand);
    const repTitleKey = normalizeBrandKey(r.title);
    if (itemBrandKey && (repBrandKey === itemBrandKey || repTitleKey === itemBrandKey)) {
      return true;
    }
    if (itemTitleKey && (repBrandKey === itemTitleKey || repTitleKey === itemTitleKey)) {
      return true;
    }
    return false;
  });

  return matched?.slug ? matched.slug.trim() : null;
}

export default function RepresentationsSection({
  data,
  collectionReps,
}: RepresentationsSectionProps = {}) {
  const [activeRep, setActiveRep] = useState<RepresentationItemCMS | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeRep) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveRep(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeRep]);

  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
    overlayOpacity: 'media',
  });

  const badge = data?.badge || representationsContent.badge;
  const title = data?.title || representationsContent.title;
  const subtitle = data?.subtitle || representationsContent.subtitle;

  const hasBlockItems = Array.isArray(data?.items) && data.items.length > 0;
  const hasCmsCollection = Array.isArray(collectionReps) && collectionReps.length > 0;

  // Priorizar los ítems configurados en el bloque de la página Home (9 ítems: 8 REPs + 1 CTA editable),
  // con respaldo automático a la colección Reps y luego al contenido estático.
  const rawSourceItems: RepresentationItemCMS[] = hasBlockItems
    ? data!.items!
    : hasCmsCollection
      ? collectionReps!
      : representationsContent.items;

  const items: RepresentationItemCMS[] = rawSourceItems.filter(
    (rep) => rep.cardType !== 'cta' && rep.isPublished !== false
  );

  const ctaCardFromCms = rawSourceItems.find((rep) => rep.cardType === 'cta');
  const showCtaCard = ctaCardFromCms ? ctaCardFromCms.isPublished !== false : true;
  const ctaCardBadge = ctaCardFromCms?.tag || 'Vê REPS® LATAM';
  const ctaCardTitle = ctaCardFromCms?.brand || ctaCardFromCms?.title || 'Tu marca puede estar acá';
  const ctaCardDescription =
    ctaCardFromCms?.description ||
    'Impulsamos destinos, cadenas hoteleras y DMCs internacionales en los mercados de Argentina y Cono Sur con representación comercial dedicada, PR y marketing turístico.';
  const ctaCardButtonLabel = ctaCardFromCms?.ctaLabel || 'Sumar mi marca a las representaciones';
  const ctaCardHref = ctaCardFromCms?.ctaHref || '#contacto';

  if (items.length === 0 && !showCtaCard) {
    return null;
  }

  const resolveCardImage = (item: RepresentationItemCMS) => {
    const primaryUrl = getMediaUrl(item.coverImage ?? item.image, '');
    const fallbackImageUrl =
      (typeof item.coverImageUrl === 'string' && item.coverImageUrl) ||
      ('imageUrl' in item && typeof (item as any).imageUrl === 'string'
        ? (item as any).imageUrl
        : '') ||
      (typeof item.image === 'string' ? item.image : '');

    if (primaryUrl && !brokenUrls[primaryUrl]) return primaryUrl;
    if (fallbackImageUrl && !brokenUrls[fallbackImageUrl]) return fallbackImageUrl;
    return '';
  };

  const activeMetrics = activeRep ? extractNumericHighlights(activeRep) : [];
  const activeRepSlug = activeRep ? resolvePublishedRepSlug(activeRep, collectionReps) : null;

  return (
    <section id="representaciones" className={`py-20 md:py-28 relative overflow-hidden ${sectionAppearance.bgClass}`}>
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo decorativo de representaciones"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          {sectionAppearance.hasOverlay ? (
            <div
              className={`absolute inset-0 ${sectionAppearance.overlayClass}`}
              style={sectionAppearance.overlayStyle}
            />
          ) : null}
        </div>
      ) : null}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          {badge ? (
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 font-sans ${sectionAppearance.badgeClass}`}>
              {badge}
            </div>
          ) : null}
          {title ? (
            <h2 className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${sectionAppearance.titleClass}`}>
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className={`text-base sm:text-lg leading-relaxed font-normal font-sans ${sectionAppearance.subtitleClass}`}>
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Grilla de 8 Representaciones + 9.ª Tarjeta CTA Final */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item, index) => {
            const imageUrl = resolveCardImage(item);
            const leftBadge = (item.serviceBadge || item.category || '').trim();
            const rightBadge = (item.tag || '').trim();
            const pinLocation = (item.country || '').trim();
            const repName = (item.brand || item.title || '').trim();
            const subUnderName = (item.locationSubtitle || (item.title && item.title !== repName ? item.title : '')).trim();

            return (
              <button
                key={item.id || `rep-${index}`}
                type="button"
                onClick={() => setActiveRep(item)}
                className="group relative overflow-hidden rounded-3xl bg-[#4d4e4f] shadow-md hover:shadow-lg transition-shadow duration-300 min-h-[410px] sm:min-h-[430px] flex flex-col justify-between text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
              >
                {/* Background Image con zoom muy sutil en hover */}
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${repName} - ${pinLocation}`}
                    loading="lazy"
                    onError={() =>
                      setBrokenUrls((prev) => (prev[imageUrl] ? prev : { ...prev, [imageUrl]: true }))
                    }
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 brightness-90"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7]/75 to-[#3cac59]/60" />
                )}

                {/* Overlays corporativos */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2a2b2c] via-[#4d4e4f]/55 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-transparent" />

                {/* Etiqueta izquierda (tipo de servicio) y derecha (valor agregado) */}
                <div className="relative z-10 p-5 flex items-start justify-between gap-2 w-full">
                  {leftBadge ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-semibold border border-white/25 font-sans leading-tight max-w-[52%]">
                      <Building2 className="w-3 h-3 text-white shrink-0" />
                      <span className="line-clamp-2">{leftBadge}</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  {rightBadge ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#1b87c7] text-white text-[11px] font-bold shadow-sm font-sans leading-tight text-right max-w-[46%]">
                      <span className="line-clamp-2">{rightBadge}</span>
                    </span>
                  ) : null}
                </div>

                {/* Contenido inferior */}
                <div className="relative z-10 p-6 sm:p-7 w-full">
                  {/* Badge de ubicación sobre el título con fondo blanco y texto oscuro legible */}
                  {pinLocation ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-2.5 shadow-xs font-sans">
                      <MapPin className="w-3.5 h-3.5 text-[#4d4e4f] shrink-0" />
                      <span>{pinLocation}</span>
                    </div>
                  ) : null}

                  {/* Título (nombre de la REP) — sin cambio de color en hover */}
                  <h3 className="text-2xl sm:text-[1.7rem] font-black text-white mb-1 leading-tight drop-shadow-sm font-heading">
                    {repName}
                  </h3>

                  {/* Subtítulo bajo nombre */}
                  {subUnderName ? (
                    <p className="text-xs font-semibold text-white/90 mb-2.5 drop-shadow-xs font-sans">
                      {subUnderName}
                    </p>
                  ) : null}

                  {/* Texto descriptivo */}
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-3 mb-4 font-sans">
                    {item.description}
                  </p>

                  <span className="inline-flex items-center gap-2 text-xs font-bold text-white drop-shadow-xs font-sans">
                    <span>Ver detalle del servicio</span>
                    <ArrowUpRight className="w-4 h-4 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}

          {/* Tarjeta/Banner Final Dinámico: Invitación a Nuevas Marcas (se adapta para evitar huecos huérfanos en la grilla) */}
          {showCtaCard ? (() => {
            const remLg = items.length % 3;
            const remMd = items.length % 2;
            const isFullWidthLg = remLg === 0;
            const lgSpanClass =
              remLg === 0 ? 'lg:col-span-3' : remLg === 1 ? 'lg:col-span-2' : 'lg:col-span-1';
            const mdSpanClass = remMd === 0 ? 'md:col-span-2' : 'md:col-span-1';
            const resolvedCtaHref = ctaCardHref.startsWith('#') ? `/${ctaCardHref}` : ctaCardHref;

            return (
              <a
                href={resolvedCtaHref}
                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] p-7 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col justify-between text-white hover:-translate-y-1 no-underline ${mdSpanClass} ${lgSpanClass} ${
                  isFullWidthLg
                    ? 'min-h-[260px] lg:flex-row lg:items-center lg:gap-10'
                    : 'min-h-[410px] sm:min-h-[430px]'
                }`}
              >
                <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#3cac59]/25 blur-2xl" />

                <div className={`relative z-10 ${isFullWidthLg ? 'lg:max-w-2xl' : 'w-full flex flex-col justify-between h-full'}`}>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold uppercase tracking-wider font-sans">
                      <Sparkles className="w-3.5 h-3.5 text-[#f9f9f9]" />
                      <span>{ctaCardBadge}</span>
                    </span>
                    {!isFullWidthLg && (
                      <PlusCircle className="w-6 h-6 text-white/80 group-hover:scale-110 transition-transform" />
                    )}
                  </div>

                  <div className={isFullWidthLg ? 'py-1' : 'my-auto py-6'}>
                    <h3 className="font-heading text-3xl sm:text-4xl font-black text-white leading-tight mb-3">
                      {ctaCardTitle}
                    </h3>
                    <p className="text-sm sm:text-base text-[#f9f9f9]/90 leading-relaxed font-sans">
                      {ctaCardDescription}
                    </p>
                  </div>

                  {!isFullWidthLg && (
                    <div className="mt-4">
                      <span className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl bg-white text-[#4d4e4f] group-hover:bg-[#f9f9f9] font-bold text-sm shadow-md transition-all font-sans">
                        <span>{ctaCardButtonLabel}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#1b87c7]" />
                      </span>
                    </div>
                  )}
                </div>

                {isFullWidthLg && (
                  <div className="relative z-10 mt-6 lg:mt-0 shrink-0">
                    <span className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white text-[#4d4e4f] group-hover:bg-[#f9f9f9] font-bold text-sm sm:text-base shadow-md transition-all font-sans">
                      <span>{ctaCardButtonLabel}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#1b87c7]" />
                    </span>
                  </div>
                )}
              </a>
            );
          })() : null}
        </div>
      </div>

      {/* Modal / Pop-up breve y limpio con detalle del servicio brindado (sin CTA de suscripción) */}
      {activeRep ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de servicio: ${activeRep.brand || activeRep.title}`}
          onClick={() => setActiveRep(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 text-[#4d4e4f] max-h-[90vh] flex flex-col"
          >
            {/* Cabecera visual del modal */}
            <div className="relative h-48 sm:h-56 bg-[#4d4e4f] shrink-0 overflow-hidden">
              {resolveCardImage(activeRep) ? (
                <img
                  src={resolveCardImage(activeRep)}
                  alt={activeRep.brand || activeRep.title}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a2b2c] via-[#4d4e4f]/50 to-black/30" />

              <button
                type="button"
                onClick={() => setActiveRep(null)}
                aria-label="Cerrar ventana"
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 z-10">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {(activeRep.serviceBadge || activeRep.category) ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-white text-[11px] font-semibold font-sans">
                      {activeRep.serviceBadge || activeRep.category}
                    </span>
                  ) : null}
                  {activeRep.tag ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1b87c7] text-white text-[11px] font-bold font-sans">
                      {activeRep.tag}
                    </span>
                  ) : null}
                </div>

                {activeRep.country ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-1.5 shadow-xs font-sans">
                    <MapPin className="w-3.5 h-3.5 text-[#4d4e4f]" />
                    <span>{activeRep.country}</span>
                  </div>
                ) : null}
                <h3 className="font-heading text-2xl sm:text-3xl font-black text-white leading-tight">
                  {activeRep.brand || activeRep.title}
                </h3>
                {activeRep.locationSubtitle ? (
                  <p className="text-xs sm:text-sm font-medium text-white/85 font-sans">
                    {activeRep.locationSubtitle}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Cuerpo del modal */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
              {/* Contadores animados si existen cifras relevantes */}
              {activeMetrics.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeMetrics.map((m, mIdx) => (
                    <div
                      key={`${m.rawNumber}-${mIdx}`}
                      className="rounded-2xl bg-[#f9f9f9] border border-gray-200/80 px-4 py-3 text-center"
                    >
                      <div
                        className={`font-heading text-2xl font-black leading-none mb-1 ${
                          mIdx % 2 === 0 ? 'text-[#1b87c7]' : 'text-[#3cac59]'
                        }`}
                      >
                        <AnimatedPopupNumber
                          prefix={m.prefix}
                          target={m.value}
                          rawNumber={m.rawNumber}
                        />
                      </div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#4d4e4f]/70 font-sans">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="space-y-3.5">
                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#1b87c7] font-sans">
                  Servicio brindado por Promovêre
                </span>
                {activeRep.description ? (
                  <p className="text-sm sm:text-base text-[#4d4e4f] leading-relaxed font-sans">
                    {activeRep.description}
                  </p>
                ) : null}
                {activeRep.popupSummary &&
                activeRep.popupSummary.trim() !== (activeRep.description || '').trim() ? (
                  <p className="text-sm sm:text-base text-[#4d4e4f]/90 leading-relaxed font-sans">
                    {activeRep.popupSummary}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Pie limpio del modal: acceso secundario compacto a la landing + Cerrar */}
            <div className="px-6 sm:px-8 py-4 bg-[#f9f9f9] border-t border-gray-100 flex items-center justify-end gap-2.5 shrink-0">
              {activeRepSlug ? (
                <a
                  href={`/reps/${encodeURIComponent(activeRepSlug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#1b87c7]/35 bg-white hover:bg-[#1b87c7] text-[#1b87c7] hover:text-white text-xs sm:text-sm font-bold transition-colors no-underline font-sans"
                >
                  <span>Ver landing</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => setActiveRep(null)}
                className="px-5 py-2.5 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer font-sans"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
