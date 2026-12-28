'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PageFlip } from 'page-flip';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Grid,
  Image as ImageIcon,
  Layers,
  Link2,
  Monitor,
  Pencil,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Wand2,
  X,
} from 'lucide-react';

export type MagazineViewPageType = 'cover' | 'destination' | 'ad' | 'editorial';
export type MagazineViewAdStatus = 'active' | 'available' | 'paused';
export type MagazineDeviceMode = 'auto' | 'desktop' | 'mobile';

export type MagazineHotspotZoneType = 'full_page' | 'top_half' | 'bottom_half' | 'custom';

export interface MagazineHotspotViewItem {
  id: string;
  label: string;
  zoneType: MagazineHotspotZoneType;
  x: number;
  y: number;
  width: number;
  height: number;
  hasLink: boolean;
  showBadge: boolean;
  url: string;
}

export interface MagazinePageViewItem {
  id: string;
  pageNumber: number;
  pageType: MagazineViewPageType;
  sourceType: 'editorial_blog' | 'pdf_design' | 'direct_image';
  pdfUrl: string;
  pdfPageIndex: number;
  publishedImageUrl: string;
  videoUrl: string;
  hotspots: MagazineHotspotViewItem[];
  destinationLabel: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  brand: string;
  dateLabel: string;
  adBrand: string;
  adStatus: MagazineViewAdStatus;
  ctaLabel: string;
  href: string;
  isExternal: boolean;
  hasLinkedBlog: boolean;
}

export interface MagazineCoverTeaserViewItem {
  id: string;
  kicker: string;
  headline: string;
  accentColor: 'green' | 'blue' | 'white';
  targetPageNumber: number | null;
  blogHref: string;
}

export interface MagazineEditionViewData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  editionNumber: string;
  periodLabel: string;
  status: 'draft' | 'review' | 'approved';
  publishState: 'draft_only' | 'published_ready' | 'needs_republish';
  lastPublishedAt: string;
  publishedPagesCount: number;
  publicShareEnabled?: boolean;
  publicShareToken?: string;
  coverImageUrl: string;
  coverImageAlt: string;
  editorialNote: string;
  coverTeasers: MagazineCoverTeaserViewItem[];
  pages: MagazinePageViewItem[];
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
  initialMode?: 'draft' | 'published';
  shareOnly?: boolean;
}

const PAGE_TYPE_BADGE: Record<
  MagazineViewPageType,
  { label: string; short: string; pillClass: string; dotClass: string }
> = {
  cover: {
    label: 'Portada · Nota Central',
    short: 'Portada',
    pillClass: 'bg-[#1b87c7] text-white',
    dotClass: 'bg-[#1b87c7]',
  },
  destination: {
    label: 'Destino',
    short: 'Destino',
    pillClass: 'bg-[#3cac59] text-white',
    dotClass: 'bg-[#3cac59]',
  },
  ad: {
    label: 'Espacio Partner',
    short: 'Publicidad',
    pillClass: 'bg-[#4d4e4f] text-white',
    dotClass: 'bg-[#4d4e4f]',
  },
  editorial: {
    label: 'Editorial',
    short: 'Editorial',
    pillClass: 'bg-[#1b87c7]/15 text-[#1b87c7] border border-[#1b87c7]/30',
    dotClass: 'bg-[#1b87c7]',
  },
};

const stopFlipDrag = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

function getHotspotBoxStyle(hs: MagazineHotspotViewItem): React.CSSProperties {
  if (hs.zoneType === 'full_page') {
    return { left: '0%', top: '0%', width: '100%', height: '100%' };
  }
  if (hs.zoneType === 'top_half') {
    return { left: '0%', top: '0%', width: '100%', height: '50%' };
  }
  if (hs.zoneType === 'bottom_half') {
    return { left: '0%', top: '50%', width: '100%', height: '50%' };
  }
  return {
    left: `${Math.max(0, Math.min(95, hs.x))}%`,
    top: `${Math.max(0, Math.min(95, hs.y))}%`,
    width: `${Math.max(5, Math.min(100, hs.width))}%`,
    height: `${Math.max(5, Math.min(100, hs.height))}%`,
  };
}

function HotspotOverlayLayer({ hotspots }: { hotspots: MagazineHotspotViewItem[] }) {
  if (!hotspots || hotspots.length === 0) return null;

  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {hotspots.map((hs) => {
        const style = getHotspotBoxStyle(hs);
        const isClickable = Boolean(hs.hasLink && hs.url);

        if (isClickable) {
          return (
            <a
              key={hs.id}
              href={hs.url}
              target="_blank"
              rel="noopener noreferrer"
              title={hs.label || hs.url}
              aria-label={hs.label || 'Abrir enlace externo'}
              style={style}
              onMouseDown={stopFlipDrag}
              onTouchStart={stopFlipDrag}
              onClick={stopFlipDrag}
              className="pointer-events-auto absolute block transition-all rounded-md hover:bg-[#1b87c7]/15 hover:ring-2 hover:ring-[#3cac59]/75 focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
            >
              {hs.showBadge && hs.label ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 m-2 rounded-full bg-[#3cac59]/95 text-white text-[10px] font-bold shadow-md">
                  <span>{hs.label}</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </span>
              ) : null}
            </a>
          );
        }

        if (hs.showBadge && hs.label) {
          return (
            <div key={hs.id} style={style} className="pointer-events-none absolute">
              <span className="inline-flex items-center px-2.5 py-1 m-2 rounded-full bg-[#4d4e4f]/80 text-white text-[10px] font-bold">
                {hs.label}
              </span>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}

function SafePageVideoPlayer({
  videoUrl,
  isVisiblePage,
}: {
  videoUrl: string;
  isVisiblePage: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Pausa automática cuando el usuario pasa a otra hoja para evitar audios superpuestos
  useEffect(() => {
    if (!isVisiblePage && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, [isVisiblePage]);

  if (!videoUrl) return null;

  return (
    <div
      onMouseDown={stopFlipDrag}
      onTouchStart={stopFlipDrag}
      onClick={stopFlipDrag}
      className="relative z-30 mt-2 rounded-xl overflow-hidden bg-black border border-gray-200 shadow-sm shrink-0"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        controls
        playsInline
        muted
        preload="metadata"
        className="w-full max-h-[165px] object-cover block"
      />
    </div>
  );
}

function MagazineSheetContent({
  page,
  edition,
  totalPages,
  viewMode,
  isVisiblePage,
  shareOnly = false,
  onGoNext,
  onJumpToPage,
}: {
  page: MagazinePageViewItem;
  edition: MagazineEditionViewData;
  totalPages: number;
  viewMode: 'draft' | 'published';
  isVisiblePage: boolean;
  shareOnly?: boolean;
  onGoNext: () => void;
  onJumpToPage: (pageNumber: number) => void;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [page.id, page.imageUrl, page.publishedImageUrl, viewMode]);

  // MODO EDICIÓN PUBLICADA: lámina final convertida a imagen en Media (/api/media/file/[filename])
  if (viewMode === 'published' && page.publishedImageUrl && !imgError) {
    return (
      <div className="relative flex flex-col h-full w-full bg-white overflow-hidden select-none">
        <img
          src={page.publishedImageUrl}
          alt={page.imageAlt || page.title}
          onError={() => setImgError(true)}
          draggable={false}
          className="w-full h-full object-cover flex-1 block"
        />
        {!shareOnly ? (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#3cac59]/90 text-white text-[9px] font-bold uppercase tracking-wider shadow-sm">
            Final · P.{page.pageNumber}
          </div>
        ) : null}
        {page.href ? (
          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex justify-end pointer-events-none">
            <a
              href={page.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={stopFlipDrag}
              onTouchStart={stopFlipDrag}
              onClick={stopFlipDrag}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1b87c7]/95 hover:bg-[#1b87c7] text-white text-xs font-bold shadow-lg transition-colors"
            >
              <span>{page.ctaLabel || (page.isExternal ? 'Visitar enlace' : 'Leer nota')}</span>
              {page.isExternal ? (
                <ExternalLink className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5" />
              )}
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  // MODO BORRADOR EN VIVO — HOJA DE PDF DE DISEÑO (`sourceType === 'pdf_design'`)
  if (page.sourceType === 'pdf_design') {
    return (
      <div className="flex flex-col h-full w-full bg-[#f9f9f9] overflow-hidden select-none">
        <div className="bg-[#1b87c7] text-white px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>PDF de Diseño · Hoja {page.pdfPageIndex}</span>
          </span>
          <span className="text-[10px] font-bold text-white/90">
            Pág. {page.pageNumber} / {totalPages}
          </span>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          {page.pdfUrl ? (
            <iframe
              src={`${page.pdfUrl}#toolbar=0&navpanes=0&page=${page.pdfPageIndex}`}
              title={`PDF Página ${page.pageNumber}`}
              className="w-full flex-1 border-0 bg-white"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <FileText className="w-9 h-9 text-[#1b87c7]/50 mb-2.5" />
              <h2 className="font-heading text-base font-bold text-[#4d4e4f]">
                {page.title || 'PDF de diseño pendiente'}
              </h2>
              <p className="text-xs text-[#4d4e4f]/70 mt-1 max-w-xs">
                Subí el PDF desde Media en /admin. Al ejecutar &quot;Publicar / Generar Edición
                Final&quot;, esta hoja se convertirá a imagen de página.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white border-t border-gray-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-bold text-[#4d4e4f] truncate">
            {page.destinationLabel || page.title}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {page.pdfUrl ? (
              <a
                href={page.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseDown={stopFlipDrag}
                onTouchStart={stopFlipDrag}
                onClick={stopFlipDrag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f9f9f9] border border-gray-200 text-[11px] font-bold text-[#1b87c7] hover:bg-[#1b87c7] hover:text-white transition-colors"
              >
                <span>PDF</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
            {page.href ? (
              <a
                href={page.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseDown={stopFlipDrag}
                onTouchStart={stopFlipDrag}
                onClick={stopFlipDrag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3cac59] text-white text-[11px] font-bold"
              >
                <span>{page.ctaLabel || 'Visitar'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const coverUrl = page.imageUrl || (page.pageType === 'cover' ? edition.coverImageUrl : '');
  const hasImage = Boolean(coverUrl) && !imgError;
  const badgeMeta = PAGE_TYPE_BADGE[page.pageType];

  // 1. PORTADA / TAPA ESTILO ROLLING STONE (Página 1 — Imagen a sangre + múltiples titulares de tapa)
  if (page.pageType === 'cover') {
    const teasers = (edition.coverTeasers || []).slice(0, 6);
    const leftTeasers = teasers.filter((_, i) => i % 2 === 0);
    const rightTeasers = teasers.filter((_, i) => i % 2 === 1);

    const getKickerColor = (accent: 'green' | 'blue' | 'white') => {
      if (accent === 'green') return 'text-[#64c581]';
      if (accent === 'blue') return 'text-[#7bc1ea]';
      return 'text-white/90';
    };

    const renderTeaserItem = (teaser: MagazineCoverTeaserViewItem, align: 'left' | 'right') => {
      const content = (
        <div
          className={`group/teaser backdrop-blur-[2px] bg-[#4d4e4f]/50 hover:bg-[#4d4e4f]/75 border border-white/15 rounded-lg px-2.5 py-1.5 transition-all ${
            align === 'right' ? 'text-right' : 'text-left'
          }`}
        >
          <div
            className={`flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em] ${getKickerColor(
              teaser.accentColor
            )} ${align === 'right' ? 'justify-end' : 'justify-start'}`}
          >
            <span className="truncate">{teaser.kicker || 'DESTACADO'}</span>
            {teaser.targetPageNumber ? (
              <span className="px-1 py-0.5 rounded bg-white/15 text-white text-[8px] font-bold shrink-0">
                P.{String(teaser.targetPageNumber).padStart(2, '0')}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 font-heading text-[11px] font-bold text-white leading-tight group-hover/teaser:text-[#64c581] transition-colors line-clamp-2">
            {teaser.headline}
          </p>
        </div>
      );

      if (teaser.targetPageNumber) {
        return (
          <button
            key={teaser.id}
            type="button"
            onMouseDown={stopFlipDrag}
            onTouchStart={stopFlipDrag}
            onClick={(e) => {
              e.stopPropagation();
              onJumpToPage(teaser.targetPageNumber!);
            }}
            className="block w-full focus:outline-none focus:ring-2 focus:ring-[#3cac59] rounded-lg"
          >
            {content}
          </button>
        );
      }

      if (teaser.blogHref) {
        return (
          <a
            key={teaser.id}
            href={teaser.blogHref}
            target="_blank"
            rel="noopener noreferrer"
            onMouseDown={stopFlipDrag}
            onTouchStart={stopFlipDrag}
            onClick={stopFlipDrag}
            className="block w-full focus:outline-none focus:ring-2 focus:ring-[#1b87c7] rounded-lg"
          >
            {content}
          </a>
        );
      }

      return <div key={teaser.id}>{content}</div>;
    };

    return (
      <div className="relative flex flex-col justify-between h-full w-full overflow-hidden bg-[#4d4e4f] text-white select-none">
        {hasImage ? (
          <img
            src={coverUrl}
            alt={page.imageAlt || edition.coverImageAlt || page.title}
            onError={() => setImgError(true)}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#266f39]" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#4d4e4f]/85 via-[#4d4e4f]/25 to-[#4d4e4f]/95"
        />

        {/* Masthead Rolling Stone */}
        <div className="relative z-10 px-4 pt-3.5 pb-1.5">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.16em] text-white/85 border-b border-white/25 pb-1 mb-1.5">
            <span>{edition.editionNumber || 'EDICIÓN #01'}</span>
            <span className="truncate px-2">{edition.periodLabel || 'MAGAZINE VIRTUAL'}</span>
            <span>P.01/{String(totalPages).padStart(2, '0')}</span>
          </div>
          <div className="text-center">
            <div className="font-heading text-3xl sm:text-4xl font-extrabold tracking-[0.06em] uppercase leading-none text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]">
              PROMOVÊRE
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-[#64c581]">
              <span className="w-4 h-[2px] bg-[#3cac59] inline-block" />
              <span>MAGAZINE DIGITAL DEL TRADE</span>
              <span className="w-4 h-[2px] bg-[#3cac59] inline-block" />
            </div>
          </div>
        </div>

        {/* Avances de Tapa */}
        {teasers.length > 0 ? (
          <div className="relative z-10 px-3.5 py-2 grid grid-cols-2 gap-2 items-start my-auto">
            <div className="space-y-1.5">{leftTeasers.map((t) => renderTeaserItem(t, 'left'))}</div>
            <div className="space-y-1.5">
              {rightTeasers.map((t) => renderTeaserItem(t, 'right'))}
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* Titular Central */}
        <div className="relative z-10 px-4 pb-4 pt-2">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#3cac59] text-white text-[9.5px] font-extrabold uppercase tracking-wider shadow-md mb-1.5">
            <Sparkles className="w-3 h-3" />
            <span>{page.destinationLabel || 'Nota Central'}</span>
          </div>

          <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-white leading-[1.1] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] line-clamp-3">
            {page.title || edition.title}
          </h1>

          {(page.subtitle || edition.subtitle) ? (
            <p className="mt-1.5 text-[11px] sm:text-xs text-white/90 leading-snug line-clamp-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
              {page.subtitle || edition.subtitle}
            </p>
          ) : null}

          <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {page.href ? (
                <a
                  href={page.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseDown={stopFlipDrag}
                  onTouchStart={stopFlipDrag}
                  onClick={stopFlipDrag}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-[11px] font-bold shadow-md transition-colors"
                >
                  <span>{page.ctaLabel || 'Nota central'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ) : null}
              <button
                type="button"
                onMouseDown={stopFlipDrag}
                onTouchStart={stopFlipDrag}
                onClick={(e) => {
                  e.stopPropagation();
                  onGoNext();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3cac59] hover:bg-[#3cac59]/90 text-white text-[11px] font-bold shadow-md transition-colors"
              >
                <span>Abrir</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-wider text-white/75">
              Arrastrá la esquina ↗
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 2. PÁGINA PUBLICITARIA DEDICADA (`ad`)
  if (page.pageType === 'ad') {
    const isAvailable = page.adStatus === 'available' || !hasImage;

    return (
      <div className="flex flex-col h-full w-full bg-[#f9f9f9] overflow-hidden select-none">
        <div className="bg-white border-b border-gray-200/80 px-4 py-2.5 flex items-center justify-between shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#4d4e4f]/70">
            <Layers className="w-3.5 h-3.5 text-[#1b87c7]" />
            <span>Espacio Partner · Publicidad</span>
          </span>
          <span className="text-[10px] font-bold text-[#4d4e4f]/60">
            Pág. {page.pageNumber} / {totalPages}
          </span>
        </div>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3 min-h-0">
          {hasImage ? (
            <div className="relative flex-1 min-h-0 rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-sm flex items-center justify-center">
              <img
                src={page.imageUrl}
                alt={page.imageAlt || page.title}
                onError={() => setImgError(true)}
                draggable={false}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex-1 min-h-0 rounded-2xl border-2 border-dashed border-[#1b87c7]/35 bg-white p-5 flex flex-col items-center justify-center text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mb-2.5">
                <ImageIcon className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#3cac59]/10 text-[#3cac59] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                {page.adStatus === 'available'
                  ? 'Espacio Publicitario Disponible'
                  : 'Creatividad Partner'}
              </span>
              <h2 className="font-heading text-lg font-bold text-[#4d4e4f] max-w-xs leading-snug">
                {page.adBrand || page.title}
              </h2>
              {page.subtitle ? (
                <p className="mt-1.5 text-xs text-[#4d4e4f]/75 max-w-xs leading-relaxed line-clamp-3">
                  {page.subtitle}
                </p>
              ) : null}
              {isAvailable ? (
                <p className="mt-3 text-[10px] text-[#4d4e4f]/55">
                  Cargá imagen desde Media o PDF en /admin para activar este espacio.
                </p>
              ) : null}
            </div>
          )}

          <div className="rounded-xl bg-white border border-gray-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1b87c7] truncate">
                {page.destinationLabel || page.adBrand || 'Anunciante Partner'}
              </p>
              <h3 className="font-heading text-sm font-bold text-[#4d4e4f] truncate">
                {page.title}
              </h3>
            </div>

            {page.href ? (
              <a
                href={page.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseDown={stopFlipDrag}
                onTouchStart={stopFlipDrag}
                onClick={stopFlipDrag}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3cac59] hover:bg-[#3cac59]/90 text-white text-[11px] font-bold transition-colors shrink-0"
              >
                <span>{page.ctaLabel || 'Visitar'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-[#f9f9f9] border border-gray-200 text-[10px] font-bold text-[#4d4e4f]/70 shrink-0">
                {page.adStatus === 'available' ? 'Disponible' : 'Activo'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. PÁGINA POR DESTINO O EDITORIAL (`destination` | `editorial`)
  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden select-none">
      <div className="bg-[#f9f9f9] border-b border-gray-200/80 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider truncate ${badgeMeta.pillClass}`}
        >
          <Tag className="w-2.5 h-2.5 shrink-0" />
          <span className="truncate">{page.destinationLabel || badgeMeta.label}</span>
        </span>
        <span className="text-[10px] font-bold text-[#4d4e4f]/60 shrink-0">
          Pág. {page.pageNumber} / {totalPages}
        </span>
      </div>

      <div className="relative w-full h-[40%] min-h-[180px] bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7]/85 to-[#3cac59]/80 overflow-hidden shrink-0">
        {hasImage ? (
          <img
            src={page.imageUrl}
            alt={page.imageAlt || page.title}
            onError={() => setImgError(true)}
            draggable={false}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-5 text-white text-center">
            <BookOpen className="w-7 h-7 mb-1.5 opacity-85" />
            <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] opacity-85">
              {page.destinationLabel || 'Promovêre Editorial'}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3 min-h-0 overflow-hidden">
        <div className="min-h-0 overflow-hidden">
          {(page.brand || page.dateLabel) ? (
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#4d4e4f]/65 mb-1.5">
              {page.brand ? (
                <span className="font-bold text-[#1b87c7]">{page.brand}</span>
              ) : null}
              {page.dateLabel ? (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#3cac59]" />
                  <span>{page.dateLabel}</span>
                </span>
              ) : null}
            </div>
          ) : null}

          <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#4d4e4f] leading-snug line-clamp-3">
            {page.title}
          </h2>

          {page.subtitle ? (
            <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-[#4d4e4f]/85 leading-relaxed line-clamp-3">
              {page.subtitle}
            </p>
          ) : null}

        {page.body ? (
          <p className="mt-2 text-[11px] sm:text-xs text-[#4d4e4f]/75 leading-relaxed line-clamp-4 whitespace-pre-line">
            {page.body}
          </p>
        ) : null}

        <SafePageVideoPlayer videoUrl={page.videoUrl} isVisiblePage={isVisiblePage} />
      </div>

        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 shrink-0">
          {page.href ? (
            <a
              href={page.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={stopFlipDrag}
              onTouchStart={stopFlipDrag}
              onClick={stopFlipDrag}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-[11px] font-bold transition-colors"
            >
              <span>
                {page.ctaLabel ||
                  (page.hasLinkedBlog ? 'Leer nota completa' : 'Abrir enlace')}
              </span>
              {page.isExternal ? (
                <ExternalLink className="w-3 h-3" />
              ) : (
                <ArrowUpRight className="w-3.5 h-3.5" />
              )}
            </a>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#3cac59]">
              Promovêre · Trade LATAM
            </span>
          )}
          <span className="text-[10px] font-medium text-[#4d4e4f]/55">
            {edition.editionNumber || 'Magazine Virtual'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function MagazinePreviewClient({
  edition,
  allEditions,
  initialMode = 'draft',
  shareOnly = false,
}: MagazinePreviewClientProps) {
  const hasPublishedEdition =
    edition.publishState !== 'draft_only' ||
    edition.pages.some((p) => Boolean(p.publishedImageUrl));

  const [viewMode, setViewMode] = useState<'draft' | 'published'>(
    initialMode === 'published' && hasPublishedEdition ? 'published' : 'draft'
  );
  const [deviceMode, setDeviceMode] = useState<MagazineDeviceMode>('auto');
  const [detectedDevice, setDetectedDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showIndexDrawer, setShowIndexDrawer] = useState<boolean>(false);
  const [showSharePanel, setShowSharePanel] = useState<boolean>(false);
  const [shareEnabled, setShareEnabled] = useState<boolean>(Boolean(edition.publicShareEnabled));
  const [shareToken, setShareToken] = useState<string>(edition.publicShareToken || '');
  const [shareSaving, setShareSaving] = useState<boolean>(false);
  const [shareError, setShareError] = useState<string>('');
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const sharePath = shareToken ? `/magazine/share/${shareToken}` : '';

  const handleToggleShare = async () => {
    if (edition.isFallbackDemo || !edition.id) return;
    setShareSaving(true);
    setShareError('');
    try {
      const nextEnabled = !shareEnabled;
      const res = await fetch('/api/admin/magazine/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ editionId: edition.id, enabled: nextEnabled }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setShareError(json?.error || 'No se pudo actualizar el enlace público.');
      } else {
        setShareEnabled(Boolean(json.enabled));
        if (typeof json.token === 'string') {
          setShareToken(json.token);
        }
      }
    } catch {
      setShareError('Error de red al guardar el enlace público.');
    } finally {
      setShareSaving(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!sharePath) return;
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${sharePath}` : sharePath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
    } catch {
      setShareError('No se pudo copiar automáticamente. Copiá el enlace manualmente.');
    }
  };

  const flipHostRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const lastPageIndexRef = useRef<number>(0);

  // Detección automática de device / ancho de pantalla (`Auto` por defecto)
  useEffect(() => {
    const updateDevice = () => {
      const isMobileWidth = window.innerWidth < 900;
      setDetectedDevice(isMobileWidth ? 'mobile' : 'desktop');
    };
    updateDevice();
    window.addEventListener('resize', updateDevice);
    return () => window.removeEventListener('resize', updateDevice);
  }, []);

  const effectiveDevice: 'desktop' | 'mobile' =
    deviceMode === 'auto' ? detectedDevice : deviceMode;

  const visiblePages = useMemo(
    () =>
      edition.pages.filter((p) => !(p.pageType === 'ad' && p.adStatus === 'paused')),
    [edition.pages]
  );
  const totalPages = visiblePages.length;
  const safeIndex = totalPages > 0 ? Math.min(currentIndex, totalPages - 1) : 0;
  const currentPage = visiblePages[safeIndex] || null;

  // Clave estable para reinicializar StPageFlip limpiamente al cambiar dispositivo o modo Borrador/Publicado
  const flipKey = `${edition.id}-${viewMode}-${effectiveDevice}-${totalPages}`;

  useEffect(() => {
    lastPageIndexRef.current = safeIndex;
  }, [safeIndex]);

  // Inicialización del motor real StPageFlip (page-flip) con page-curl de esquina y sombra de lomo
  useEffect(() => {
    const hostEl = flipHostRef.current;
    if (!hostEl || totalPages === 0) return;

    const pageNodes = hostEl.querySelectorAll<HTMLElement>('.mag-flip-page');
    if (pageNodes.length === 0) return;

    const isMobilePortrait = effectiveDevice === 'mobile';
    const pageWidth = isMobilePortrait ? 380 : 470;
    const pageHeight = isMobilePortrait ? 570 : 640;

    const pf = new PageFlip(hostEl, {
      width: pageWidth,
      height: pageHeight,
      size: 'stretch',
      minWidth: isMobilePortrait ? 280 : 340,
      maxWidth: isMobilePortrait ? 430 : 540,
      minHeight: isMobilePortrait ? 430 : 500,
      maxHeight: isMobilePortrait ? 650 : 720,
      startPage: Math.min(lastPageIndexRef.current, totalPages - 1),
      drawShadow: true,
      maxShadowOpacity: 0.55,
      flippingTime: 700,
      usePortrait: isMobilePortrait,
      showCover: true,
      autoSize: true,
      mobileScrollSupport: true,
      showPageCorners: true,
      clickEventForward: true,
      useMouseEvents: true,
      swipeDistance: 30,
      disableFlipByClick: false,
    });

    pf.on('flip', (evt) => {
      const nextIdx = typeof evt?.data === 'number' ? evt.data : 0;
      setCurrentIndex(nextIdx);
    });

    pf.loadFromHTML(pageNodes);
    pageFlipRef.current = pf;

    return () => {
      try {
        pf.off('flip');
        pf.getUI()?.removeHandlers?.();
      } catch {}
      if (pageFlipRef.current === pf) {
        pageFlipRef.current = null;
      }
    };
  }, [flipKey, effectiveDevice, totalPages]);

  const goPrev = useCallback(() => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipPrev('top');
    } else if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    }
  }, [safeIndex]);

  const goNext = useCallback(() => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipNext('top');
    } else if (safeIndex < totalPages - 1) {
      setCurrentIndex(safeIndex + 1);
    }
  }, [safeIndex, totalPages]);

  const goToPageIndex = useCallback(
    (targetIdx: number) => {
      if (totalPages === 0) return;
      const clamped = Math.max(0, Math.min(totalPages - 1, targetIdx));
      if (pageFlipRef.current) {
        try {
          pageFlipRef.current.flip(clamped, 'top');
        } catch {
          pageFlipRef.current.turnToPage(clamped);
        }
      }
      setCurrentIndex(clamped);
    },
    [totalPages]
  );

  // Navegación por teclado (Flechas izquierda/derecha, Inicio/Fin)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPageIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPageIndex(totalPages - 1);
      } else if (e.key === 'Escape' && showIndexDrawer) {
        setShowIndexDrawer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, goToPageIndex, totalPages, showIndexDrawer]);

  const isSpreadDisplay =
    effectiveDevice === 'desktop' &&
    safeIndex > 0 &&
    !(safeIndex === totalPages - 1 && totalPages % 2 === 0);
  const spreadRightNum = isSpreadDisplay && safeIndex + 1 < totalPages ? safeIndex + 2 : null;
  const pageIndicatorText = spreadRightNum
    ? `Páginas ${safeIndex + 1}–${spreadRightNum} de ${totalPages}`
    : `Página ${safeIndex + 1} de ${totalPages}`;

  const progressPct = totalPages > 0 ? Math.round(((safeIndex + 1) / totalPages) * 100) : 0;
  const adminEditHref = edition.isFallbackDemo
    ? '/admin/collections/magazine-editions'
    : `/admin/collections/magazine-editions/${encodeURIComponent(edition.id)}`;

  // MODO ENLACE PÚBLICO COMPARTIBLE ("SOLO PÁGINAS"): sin Navbar, Footer, barras ni miniaturas.
  if (shareOnly) {
    return (
      <main
        className="relative min-h-screen w-full bg-[#f9f9f9] text-[#4d4e4f] font-sans flex items-center justify-center p-2 sm:p-4 overflow-hidden"
        style={{ fontFamily: 'var(--font-roboto), "Roboto", system-ui, sans-serif' }}
      >
        <button
          type="button"
          onClick={goPrev}
          disabled={safeIndex <= 0}
          aria-label="Página anterior"
          className={`fixed left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
            safeIndex <= 0
              ? 'opacity-0 pointer-events-none'
              : 'bg-white/75 hover:bg-white border-gray-200/80 text-[#4d4e4f]/70 hover:text-[#1b87c7] shadow-sm backdrop-blur-xs opacity-40 hover:opacity-100 focus:opacity-100'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          key={flipKey}
          className={`relative flex items-center justify-center mx-auto transition-all ${
            effectiveDevice === 'mobile'
              ? 'w-full max-w-[410px]'
              : 'w-full max-w-[1000px]'
          }`}
        >
          <div
            ref={flipHostRef}
            className="mx-auto drop-shadow-[0_22px_36px_rgba(77,78,79,0.2)]"
          >
            {visiblePages.map((page, idx) => {
              const isHardCover = idx === 0 || idx === totalPages - 1;
              const isVisiblePage =
                idx === safeIndex || (isSpreadDisplay && idx === safeIndex + 1);
              return (
                <div
                  key={`${page.id}-${idx}`}
                  data-density={isHardCover ? 'hard' : 'soft'}
                  className="mag-flip-page relative bg-white overflow-hidden border border-gray-200/80"
                >
                  <MagazineSheetContent
                    page={page}
                    edition={edition}
                    totalPages={totalPages}
                    viewMode={viewMode}
                    isVisiblePage={isVisiblePage}
                    shareOnly={true}
                    onGoNext={goNext}
                    onJumpToPage={(pageNum) => {
                      const foundIdx = visiblePages.findIndex(
                        (vp) => vp.pageNumber === pageNum
                      );
                      goToPageIndex(foundIdx >= 0 ? foundIdx : Math.max(0, pageNum - 1));
                    }}
                  />
                  <HotspotOverlayLayer hotspots={page.hotspots} />
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={safeIndex >= totalPages - 1}
          aria-label="Página siguiente"
          className={`fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
            safeIndex >= totalPages - 1
              ? 'opacity-0 pointer-events-none'
              : 'bg-white/75 hover:bg-white border-gray-200/80 text-[#4d4e4f]/70 hover:text-[#1b87c7] shadow-sm backdrop-blur-xs opacity-40 hover:opacity-100 focus:opacity-100'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans flex flex-col">
      {/* Barra superior exclusiva PM */}
      <header className="sticky top-0 z-40 bg-[#4d4e4f] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-white text-[11px] font-bold uppercase tracking-wider shrink-0 ${
                viewMode === 'published' ? 'bg-[#3cac59]' : 'bg-[#1b87c7]'
              }`}
            >
              {viewMode === 'published' ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              <span>
                {viewMode === 'published' ? 'Edición Publicada' : 'Borrador en Vivo'}
              </span>
            </span>
            <span className="font-heading text-sm sm:text-base font-bold truncate">
              Magazine Virtual · Flipbook
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector Borrador en Vivo vs Edición Final Publicada */}
            <div
              className="inline-flex items-center rounded-lg bg-white/10 p-0.5 border border-white/15"
              role="group"
              aria-label="Modo Borrador o Publicado"
            >
              <button
                type="button"
                onClick={() => setViewMode('draft')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  viewMode === 'draft'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Borrador
              </button>
              <button
                type="button"
                disabled={!hasPublishedEdition}
                title={
                  hasPublishedEdition
                    ? 'Ver imágenes finales generadas al publicar'
                    : 'Ejecutá "Publicar / Generar Edición Final" en /admin primero'
                }
                onClick={() => setViewMode('published')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  viewMode === 'published'
                    ? 'bg-[#3cac59] text-white'
                    : hasPublishedEdition
                      ? 'text-white/80 hover:text-white'
                      : 'text-white/35 cursor-not-allowed'
                }`}
              >
                Publicada
              </button>
            </div>

            {allEditions.length > 1 ? (
              <select
                aria-label="Cambiar edición"
                value={edition.slug || edition.id}
                onChange={(e) => {
                  const selected = allEditions.find(
                    (item) => (item.slug || item.id) === e.target.value
                  );
                  if (!selected) return;
                  const query = selected.slug
                    ? `edition=${encodeURIComponent(selected.slug)}`
                    : `id=${encodeURIComponent(selected.id)}`;
                  window.location.href = `/magazine-preview?${query}&mode=${viewMode}`;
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
            ) : null}

            {/* Detección automática de device con opción manual: Auto / Desktop / Mobile */}
            <div
              className="inline-flex items-center rounded-lg bg-white/10 p-0.5 border border-white/15"
              role="group"
              aria-label="Detección de dispositivo"
            >
              <button
                type="button"
                onClick={() => setDeviceMode('auto')}
                title={`Automático (detectado: ${detectedDevice === 'desktop' ? 'Desktop · Doble Pliego' : 'Mobile · Página Simple'})`}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  deviceMode === 'auto'
                    ? 'bg-[#3cac59] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Auto</span>
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                title="Forzar vista Desktop (Doble Pliego)"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  deviceMode === 'desktop'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('mobile')}
                title="Forzar vista Mobile (Página Simple)"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  deviceMode === 'mobile'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowIndexDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
            >
              <Grid className="w-3.5 h-3.5 text-[#3cac59]" />
              <span>Índice ({totalPages})</span>
            </button>

            {!edition.isFallbackDemo ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowSharePanel((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-bold transition-colors ${
                    shareEnabled
                      ? 'bg-[#3cac59] hover:bg-[#3cac59]/90'
                      : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{shareEnabled ? 'Compartida' : 'Compartir'}</span>
                </button>

                {showSharePanel ? (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white text-[#4d4e4f] border border-gray-200 shadow-2xl p-4 z-50">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-heading text-sm font-bold text-[#4d4e4f]">
                          Enlace público (solo páginas)
                        </h3>
                        <p className="text-[11px] text-[#4d4e4f]/70 leading-snug mt-0.5">
                          Sin barras superior ni inferior. Solo las hojas del magazine.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSharePanel(false)}
                        aria-label="Cerrar compartir"
                        className="p-1 rounded-lg hover:bg-gray-100 text-[#4d4e4f]/70"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={shareSaving}
                      onClick={handleToggleShare}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        shareEnabled
                          ? 'bg-[#3cac59]/10 border-[#3cac59]/40 text-[#235831]'
                          : 'bg-[#f9f9f9] border-gray-200 text-[#4d4e4f]'
                      }`}
                    >
                      <span>
                        {shareSaving
                          ? 'Guardando…'
                          : shareEnabled
                            ? 'Enlace público habilitado'
                            : 'Habilitar enlace público'}
                      </span>
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          shareEnabled ? 'bg-[#3cac59] justify-end' : 'bg-gray-300 justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
                      </span>
                    </button>

                    {shareToken && shareEnabled ? (
                      <div className="mt-3 space-y-2">
                        <div className="px-2.5 py-2 rounded-lg bg-[#f9f9f9] border border-gray-200 text-[11px] text-[#4d4e4f] break-all select-all font-mono">
                          {sharePath}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopyShareLink}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-xs font-bold transition-colors"
                          >
                            {shareCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>¡Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copiar enlace público</span>
                              </>
                            )}
                          </button>
                          <a
                            href={sharePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-[#f9f9f9] border border-gray-200 hover:border-[#1b87c7] text-[#1b87c7] text-xs font-bold transition-colors"
                            title="Abrir en nueva pestaña"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ) : null}

                    {shareError ? (
                      <p className="mt-2 text-[11px] text-red-600 font-medium">{shareError}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            <Link
              href={adminEditHref}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-xs font-bold transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Editar en /admin</span>
            </Link>
          </div>
        </div>

        {/* Barra fina de progreso de lectura */}
        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full bg-[#3cac59] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Escenario principal del motor StPageFlip (AnyFlip-style page-curl + doble pliego) */}
      <main className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-6 overflow-x-clip">
        {/* Indicador superior de página actual y modo detectado */}
        <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-heading text-sm sm:text-base font-bold text-[#4d4e4f]">
              {pageIndicatorText}
            </span>
            {currentPage ? (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  PAGE_TYPE_BADGE[currentPage.pageType].pillClass
                }`}
              >
                {PAGE_TYPE_BADGE[currentPage.pageType].short}
              </span>
            ) : null}
            <span className="px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[10px] font-bold text-[#4d4e4f]/70">
              {deviceMode === 'auto'
                ? `Auto → ${effectiveDevice === 'desktop' ? 'Desktop (Doble Pliego)' : 'Mobile (Hoja Simple)'}`
                : effectiveDevice === 'desktop'
                  ? 'Desktop (Doble Pliego)'
                  : 'Mobile (Hoja Simple)'}
            </span>
          </div>
          <span className="text-[11px] text-[#4d4e4f]/65 hidden sm:inline">
            Arrastrá cualquier esquina para doblar la hoja · o usá ← / →
          </span>
        </div>

        {/* Contenedor del Flipbook con flechas laterales */}
        <div className="w-full max-w-6xl flex items-center justify-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex <= 0}
            aria-label="Página anterior"
            className={`hidden md:flex w-11 h-11 rounded-full items-center justify-center border shadow-sm transition-all shrink-0 z-20 ${
              safeIndex <= 0
                ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed'
                : 'bg-white border-gray-200 text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] hover:shadow-md'
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Escenario StPageFlip (keyed para re-montar limpiamente sin conflictos DOM en React 19) */}
          <div
            key={flipKey}
            className={`relative flex items-center justify-center mx-auto transition-all ${
              effectiveDevice === 'mobile'
                ? 'w-full max-w-[410px]'
                : 'w-full max-w-[1000px]'
            }`}
          >
            <div
              ref={flipHostRef}
              className="mx-auto drop-shadow-[0_22px_36px_rgba(77,78,79,0.22)]"
            >
              {visiblePages.map((page, idx) => {
                const isHardCover = idx === 0 || idx === totalPages - 1;
                const isVisiblePage =
                  idx === safeIndex || (isSpreadDisplay && idx === safeIndex + 1);
                return (
                  <div
                    key={`${page.id}-${idx}`}
                    data-density={isHardCover ? 'hard' : 'soft'}
                    className="mag-flip-page relative bg-white overflow-hidden border border-gray-200/80"
                  >
                    <MagazineSheetContent
                      page={page}
                      edition={edition}
                      totalPages={totalPages}
                      viewMode={viewMode}
                      isVisiblePage={isVisiblePage}
                      onGoNext={goNext}
                      onJumpToPage={(pageNum) => {
                        const foundIdx = visiblePages.findIndex(
                          (vp) => vp.pageNumber === pageNum
                        );
                        goToPageIndex(foundIdx >= 0 ? foundIdx : Math.max(0, pageNum - 1));
                      }}
                    />
                    <HotspotOverlayLayer hotspots={page.hotspots} />
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex >= totalPages - 1}
            aria-label="Página siguiente"
            className={`hidden md:flex w-11 h-11 rounded-full items-center justify-center border shadow-sm transition-all shrink-0 z-20 ${
              safeIndex >= totalPages - 1
                ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed'
                : 'bg-white border-gray-200 text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] hover:shadow-md'
            }`}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Dock inferior táctil de paginación + selector rápido de páginas */}
        <nav
          aria-label="Navegación de páginas de la revista"
          className="mt-5 w-full max-w-2xl bg-white rounded-2xl border border-gray-200/90 shadow-sm p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={safeIndex <= 0}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                safeIndex <= 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#f9f9f9] hover:bg-[#1b87c7] hover:text-white text-[#4d4e4f]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={() => setShowIndexDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f9f9f9] hover:bg-[#1b87c7]/10 text-xs font-bold text-[#4d4e4f] transition-colors"
            >
              <Grid className="w-3.5 h-3.5 text-[#1b87c7]" />
              <span>{pageIndicatorText}</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={safeIndex >= totalPages - 1}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                safeIndex >= totalPages - 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#3cac59] hover:bg-[#3cac59]/90 text-white'
              }`}
            >
              <span>Siguiente</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Selector rápido horizontal de números de página (1..20) */}
          <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto pb-1">
            {visiblePages.map((p, idx) => {
              const isCurrent =
                idx === safeIndex || (isSpreadDisplay && idx === safeIndex + 1);
              const dotClass = PAGE_TYPE_BADGE[p.pageType].dotClass;
              return (
                <button
                  key={`quick-page-${p.id}-${idx}`}
                  type="button"
                  onClick={() => goToPageIndex(idx)}
                  title={`Página ${idx + 1}: ${p.destinationLabel || p.title}`}
                  className={`relative shrink-0 min-w-[34px] h-8 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center ${
                    isCurrent
                      ? 'bg-[#1b87c7] text-white shadow-sm'
                      : 'bg-[#f9f9f9] text-[#4d4e4f] hover:bg-gray-200/80'
                  }`}
                >
                  <span>{idx + 1}</span>
                  {!isCurrent ? (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${dotClass}`}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>

        <p className="mt-4 text-[11px] text-[#4d4e4f]/55 text-center">
          Previsualización interna aislada (solo Project Manager) · Motor StPageFlip con efecto
          page-curl y sombra de lomo · No indexada ni enlazada en navegación pública.
        </p>
      </main>

      {/* Modal / Drawer de Índice Rápido de las 20 Páginas */}
      {showIndexDrawer ? (
        <div
          className="fixed inset-0 z-50 bg-[#4d4e4f]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Índice rápido de páginas"
        >
          <div className="w-full sm:max-w-2xl max-h-[85vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#4d4e4f] text-white flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-bold">
                  Índice de la Edición ({totalPages} páginas)
                </h2>
                <p className="text-xs text-white/75">
                  Tocá cualquier página para girar directamente a esa hoja.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIndexDrawer(false)}
                aria-label="Cerrar índice"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-[#f9f9f9]">
              {visiblePages.map((p, idx) => {
                const isCurrent =
                  idx === safeIndex || (isSpreadDisplay && idx === safeIndex + 1);
                const meta = PAGE_TYPE_BADGE[p.pageType];
                return (
                  <button
                    key={`drawer-page-${p.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      goToPageIndex(idx);
                      setShowIndexDrawer(false);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-[#1b87c7]/10 border-[#1b87c7] shadow-xs'
                        : 'bg-white border-gray-200 hover:border-[#1b87c7]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-heading text-xs font-extrabold text-[#4d4e4f]">
                        Página {idx + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${meta.pillClass}`}
                      >
                        {meta.short}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#4d4e4f] line-clamp-1">
                      {p.destinationLabel || p.adBrand || p.title}
                    </p>
                    <p className="text-[11px] text-[#4d4e4f]/70 line-clamp-1 mt-0.5">
                      {p.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
