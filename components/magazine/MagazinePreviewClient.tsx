'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ExternalLink,
  FileText,
  Grid,
  Image as ImageIcon,
  Layers,
  Monitor,
  Pencil,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';

export type MagazineViewPageType = 'cover' | 'destination' | 'ad' | 'editorial';
export type MagazineViewAdStatus = 'active' | 'available' | 'paused';

export interface MagazinePageViewItem {
  id: string;
  pageNumber: number;
  pageType: MagazineViewPageType;
  sourceType: 'editorial_blog' | 'pdf_design' | 'direct_image';
  pdfUrl: string;
  pdfPageIndex: number;
  publishedImageUrl: string;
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

function MagazineSheetContent({
  page,
  edition,
  totalPages,
  viewMode,
  onGoNext,
  onJumpToPage,
}: {
  page: MagazinePageViewItem;
  edition: MagazineEditionViewData;
  totalPages: number;
  viewMode: 'draft' | 'published';
  onGoNext: () => void;
  onJumpToPage: (pageNumber: number) => void;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [page.id, page.imageUrl, page.publishedImageUrl, viewMode]);

  // MODO EDICIÓN PUBLICADA: renderiza la lámina final convertida a imagen en Media (/api/media/file/[filename])
  if (viewMode === 'published' && page.publishedImageUrl && !imgError) {
    return (
      <div className="relative flex flex-col h-full min-h-[600px] sm:min-h-[660px] bg-white overflow-hidden">
        <img
          src={page.publishedImageUrl}
          alt={page.imageAlt || page.title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover flex-1 block"
        />
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#3cac59]/90 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
          Imagen Final · Pág. {page.pageNumber}
        </div>
        {page.href ? (
          <div className="absolute bottom-4 left-4 right-4 flex justify-end pointer-events-none">
            <a
              href={page.href}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7]/95 hover:bg-[#1b87c7] text-white text-xs sm:text-sm font-bold shadow-lg transition-colors"
            >
              <span>{page.ctaLabel || (page.isExternal ? 'Visitar enlace' : 'Leer nota')}</span>
              {page.isExternal ? (
                <ExternalLink className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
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
      <div className="flex flex-col h-full min-h-[600px] sm:min-h-[660px] bg-[#f9f9f9]">
        <div className="bg-[#1b87c7] text-white px-5 py-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>PDF de Diseño · Hoja {page.pdfPageIndex}</span>
          </span>
          <span className="text-[11px] font-bold text-white/90">
            Pág. {page.pageNumber} / {totalPages}
          </span>
        </div>

        <div className="flex-1 flex flex-col">
          {page.pdfUrl ? (
            <iframe
              src={`${page.pdfUrl}#toolbar=0&navpanes=0&page=${page.pdfPageIndex}`}
              title={`PDF Página ${page.pageNumber}`}
              className="w-full flex-1 min-h-[480px] border-0 bg-white"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <FileText className="w-10 h-10 text-[#1b87c7]/50 mb-3" />
              <h2 className="font-heading text-lg font-bold text-[#4d4e4f]">
                {page.title || 'PDF de diseño pendiente'}
              </h2>
              <p className="text-xs text-[#4d4e4f]/70 mt-1 max-w-sm">
                Subí el PDF desde Media en /admin. Al ejecutar &quot;Publicar / Generar Edición
                Final&quot;, esta hoja se convertirá a imagen de página.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white border-t border-gray-200 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#4d4e4f] truncate">
            {page.destinationLabel || page.title}
          </span>
          <div className="flex items-center gap-2">
            {page.pdfUrl ? (
              <a
                href={page.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f9f9f9] border border-gray-200 text-xs font-bold text-[#1b87c7] hover:bg-[#1b87c7] hover:text-white transition-colors"
              >
                <span>Abrir PDF</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}
            {page.href ? (
              <a
                href={page.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3cac59] text-white text-xs font-bold"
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
          className={`group/teaser backdrop-blur-[2px] bg-[#4d4e4f]/45 hover:bg-[#4d4e4f]/70 border border-white/15 rounded-xl px-3 py-2 transition-all ${
            align === 'right' ? 'text-right' : 'text-left'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] ${getKickerColor(
              teaser.accentColor
            )} ${align === 'right' ? 'justify-end' : 'justify-start'}`}
          >
            <span>{teaser.kicker || 'DESTACADO'}</span>
            {teaser.targetPageNumber ? (
              <span className="px-1.5 py-0.5 rounded bg-white/15 text-white text-[9px] font-bold">
                P.{String(teaser.targetPageNumber).padStart(2, '0')}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 font-heading text-xs sm:text-sm font-bold text-white leading-snug group-hover/teaser:text-[#64c581] transition-colors line-clamp-2">
            {teaser.headline}
          </p>
        </div>
      );

      if (teaser.targetPageNumber) {
        return (
          <button
            key={teaser.id}
            type="button"
            onClick={() => onJumpToPage(teaser.targetPageNumber!)}
            className="block w-full focus:outline-none focus:ring-2 focus:ring-[#3cac59] rounded-xl"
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
            className="block w-full focus:outline-none focus:ring-2 focus:ring-[#1b87c7] rounded-xl"
          >
            {content}
          </a>
        );
      }

      return <div key={teaser.id}>{content}</div>;
    };

    return (
      <div className="relative flex flex-col justify-between min-h-[600px] sm:min-h-[660px] h-full w-full overflow-hidden bg-[#4d4e4f] text-white">
        {/* Fotografía de tapa a sangre completa (full-bleed) */}
        {hasImage ? (
          <img
            src={coverUrl}
            alt={page.imageAlt || edition.coverImageAlt || page.title}
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#266f39]" />
        )}

        {/* Velos editoriales superior e inferior para legibilidad impecable de titulares */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#4d4e4f]/85 via-[#4d4e4f]/25 to-[#4d4e4f]/95"
        />

        {/* 1. CABECERA / MASTHEAD ESTILO ROLLING STONE */}
        <div className="relative z-10 px-5 pt-4 pb-2">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 border-b border-white/25 pb-1.5 mb-2">
            <span>{edition.editionNumber || 'EDICIÓN #01'}</span>
            <span>{edition.periodLabel || 'MAGAZINE VIRTUAL · LATAM'}</span>
            <span>PÁG. 01 / {String(totalPages).padStart(2, '0')}</span>
          </div>
          <div className="text-center">
            <div className="font-heading text-4xl sm:text-5xl font-extrabold tracking-[0.06em] uppercase leading-none text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]">
              PROMOVÊRE
            </div>
            <div className="mt-1 inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em] text-[#64c581]">
              <span className="w-5 h-[2px] bg-[#3cac59] inline-block" />
              <span>MAGAZINE DIGITAL DEL TRADE</span>
              <span className="w-5 h-[2px] bg-[#3cac59] inline-block" />
            </div>
          </div>
        </div>

        {/* 2. AVANCES / TITULARES SECUNDARIOS DE TAPA (columnas izquierda y derecha) */}
        {teasers.length > 0 ? (
          <div className="relative z-10 px-4 sm:px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-start my-auto">
            <div className="space-y-2">{leftTeasers.map((t) => renderTeaserItem(t, 'left'))}</div>
            <div className="space-y-2">
              {rightTeasers.map((t) => renderTeaserItem(t, 'right'))}
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* 3. TITULAR PRINCIPAL / NOTA CENTRAL DE TAPA */}
        <div className="relative z-10 px-5 sm:px-6 pb-5 pt-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3cac59] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider shadow-md mb-2.5">
            <Sparkles className="w-3 h-3" />
            <span>{page.destinationLabel || 'Nota Central'}</span>
          </div>

          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-white leading-[1.08] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            {page.title || edition.title}
          </h1>

          {(page.subtitle || edition.subtitle) ? (
            <p className="mt-2 text-xs sm:text-sm text-white/90 leading-relaxed max-w-xl line-clamp-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
              {page.subtitle || edition.subtitle}
            </p>
          ) : null}

          <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {page.href ? (
                <a
                  href={page.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
                >
                  <span>{page.ctaLabel || 'Leer nota central'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : null}
              <button
                type="button"
                onClick={onGoNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3cac59] hover:bg-[#3cac59]/90 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
              >
                <span>Abrir Revista</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/75">
              Tocá un titular para ir directo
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
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        {/* Encabezado discreto de hoja comercial */}
        <div className="bg-white border-b border-gray-200/80 px-5 py-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#4d4e4f]/70">
            <Layers className="w-3.5 h-3.5 text-[#1b87c7]" />
            <span>Espacio Partner · Publicidad</span>
          </span>
          <span className="text-[11px] font-bold text-[#4d4e4f]/60">
            Pág. {page.pageNumber} / {totalPages}
          </span>
        </div>

        <div className="flex-1 p-5 sm:p-7 flex flex-col justify-between gap-5">
          {hasImage ? (
            <div className="relative flex-1 min-h-[260px] rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-sm flex items-center justify-center">
              <img
                src={page.imageUrl}
                alt={page.imageAlt || page.title}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex-1 min-h-[260px] rounded-2xl border-2 border-dashed border-[#1b87c7]/35 bg-white p-6 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mb-3">
                <ImageIcon className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#3cac59]/10 text-[#3cac59] text-[11px] font-bold uppercase tracking-wider mb-2">
                {page.adStatus === 'available'
                  ? 'Espacio Publicitario Disponible'
                  : 'Creatividad Partner'}
              </span>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#4d4e4f] max-w-md">
                {page.adBrand || page.title}
              </h2>
              {page.subtitle ? (
                <p className="mt-2 text-xs sm:text-sm text-[#4d4e4f]/75 max-w-md leading-relaxed">
                  {page.subtitle}
                </p>
              ) : null}
              <p className="mt-4 text-[11px] text-[#4d4e4f]/55">
                {isAvailable
                  ? 'Asigná la imagen desde Media y enlace externo en /admin para publicar la pieza.'
                  : ''}
              </p>
            </div>
          )}

          {/* Pie de página publicitaria con título/CTA */}
          <div className="rounded-2xl bg-white border border-gray-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
                {page.destinationLabel || page.adBrand || 'Anunciante Partner'}
              </p>
              <h3 className="font-heading text-base sm:text-lg font-bold text-[#4d4e4f] truncate">
                {page.title}
              </h3>
            </div>

            {page.href ? (
              <a
                href={page.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3cac59] hover:bg-[#3cac59]/90 text-white text-xs sm:text-sm font-bold transition-colors shrink-0"
              >
                <span>{page.ctaLabel || 'Visitar sitio'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="px-3 py-1 rounded-full bg-[#f9f9f9] border border-gray-200 text-[11px] font-bold text-[#4d4e4f]/70">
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
    <div className="flex flex-col h-full bg-white">
      {/* Folio superior */}
      <div className="bg-[#f9f9f9] border-b border-gray-200/80 px-5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${badgeMeta.pillClass}`}
          >
            <Tag className="w-2.5 h-2.5" />
            <span>{page.destinationLabel || badgeMeta.label}</span>
          </span>
        </div>
        <span className="text-[11px] font-bold text-[#4d4e4f]/60 shrink-0">
          Pág. {page.pageNumber} / {totalPages}
        </span>
      </div>

      {/* Fotografía principal de la hoja */}
      <div className="relative w-full aspect-[16/9] bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7]/85 to-[#3cac59]/80 overflow-hidden shrink-0">
        {hasImage ? (
          <img
            src={page.imageUrl}
            alt={page.imageAlt || page.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white text-center">
            <BookOpen className="w-8 h-8 mb-2 opacity-85" />
            <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] opacity-85">
              {page.destinationLabel || 'Promovêre Editorial'}
            </span>
          </div>
        )}
      </div>

      {/* Cuerpo editorial de la hoja */}
      <div className="flex-1 p-5 sm:p-7 flex flex-col justify-between gap-4">
        <div>
          {(page.brand || page.dateLabel) ? (
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4d4e4f]/65 mb-2">
              {page.brand ? (
                <span className="font-bold text-[#1b87c7]">{page.brand}</span>
              ) : null}
              {page.dateLabel ? (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#3cac59]" />
                  <span>{page.dateLabel}</span>
                </span>
              ) : null}
            </div>
          ) : null}

          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#4d4e4f] leading-snug">
            {page.title}
          </h2>

          {page.subtitle ? (
            <p className="mt-2.5 text-sm sm:text-base font-medium text-[#4d4e4f]/85 leading-relaxed">
              {page.subtitle}
            </p>
          ) : null}

          {page.body ? (
            <p className="mt-3 text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed whitespace-pre-line">
              {page.body}
            </p>
          ) : null}
        </div>

        {/* Pie de página editorial */}
        <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          {page.href ? (
            <a
              href={page.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <span>
                {page.ctaLabel ||
                  (page.hasLinkedBlog ? 'Leer nota completa' : 'Abrir enlace')}
              </span>
              {page.isExternal ? (
                <ExternalLink className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
              )}
            </a>
          ) : (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3cac59]">
              Promovêre · Trade LATAM
            </span>
          )}
          <span className="text-[11px] font-medium text-[#4d4e4f]/55">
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
}: MagazinePreviewClientProps) {
  const hasPublishedEdition =
    edition.publishState !== 'draft_only' ||
    edition.pages.some((p) => Boolean(p.publishedImageUrl));
  const [viewMode, setViewMode] = useState<'draft' | 'published'>(
    initialMode === 'published' && hasPublishedEdition ? 'published' : 'draft'
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const [viewportMode, setViewportMode] = useState<'mobile' | 'desktop' | 'spread'>('mobile');
  const [showIndexDrawer, setShowIndexDrawer] = useState<boolean>(false);

  // En escritorio ancho (lg+), iniciar automáticamente en Pliego doble (AnyFlip); en mobile, 1 hoja táctil
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setViewportMode('spread');
    }
  }, []);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const visiblePages = edition.pages.filter(
    (p) => !(p.pageType === 'ad' && p.adStatus === 'paused')
  );
  const totalPages = visiblePages.length;
  const safeIndex = totalPages > 0 ? Math.min(currentIndex, totalPages - 1) : 0;
  const currentPage = visiblePages[safeIndex] || null;

  const goToPage = useCallback(
    (targetIdx: number) => {
      if (totalPages === 0) return;
      const clamped = Math.max(0, Math.min(totalPages - 1, targetIdx));
      setTurnDirection(clamped >= safeIndex ? 'next' : 'prev');
      setCurrentIndex(clamped);
    },
    [safeIndex, totalPages]
  );

  const isSpreadMode = viewportMode === 'spread';
  // En modo pliego (libro abierto): Pág. 1 (portada) sola, luego pares (2-3, 4-5, ...), y última sola si es par
  const isSingleInSpread =
    !isSpreadMode || safeIndex === 0 || (safeIndex === totalPages - 1 && totalPages % 2 === 0);
  const leftSpreadIndex = isSingleInSpread
    ? safeIndex
    : safeIndex % 2 === 1
      ? safeIndex
      : Math.max(1, safeIndex - 1);
  const rightSpreadIndex =
    !isSingleInSpread && leftSpreadIndex + 1 < totalPages ? leftSpreadIndex + 1 : null;

  const leftPage = visiblePages[leftSpreadIndex] || null;
  const rightPage = rightSpreadIndex !== null ? visiblePages[rightSpreadIndex] || null : null;

  const goPrev = useCallback(() => {
    if (safeIndex <= 0) return;
    if (isSpreadMode) {
      if (leftSpreadIndex <= 1) {
        goToPage(0);
      } else {
        goToPage(leftSpreadIndex - 2);
      }
      return;
    }
    goToPage(safeIndex - 1);
  }, [safeIndex, isSpreadMode, leftSpreadIndex, goToPage]);

  const goNext = useCallback(() => {
    if (safeIndex >= totalPages - 1) return;
    if (isSpreadMode) {
      if (safeIndex === 0) {
        goToPage(1);
      } else if (rightSpreadIndex !== null && rightSpreadIndex < totalPages - 1) {
        goToPage(rightSpreadIndex + 1);
      } else {
        goToPage(totalPages - 1);
      }
      return;
    }
    goToPage(safeIndex + 1);
  }, [safeIndex, totalPages, isSpreadMode, rightSpreadIndex, goToPage]);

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
        goToPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPage(totalPages - 1);
      } else if (e.key === 'Escape' && showIndexDrawer) {
        setShowIndexDrawer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, goToPage, totalPages, showIndexDrawer]);

  // Gestos táctiles (swipe horizontal suave)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStartX.current;
    const deltaY = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Solo dispara cambio de hoja si el desplazamiento horizontal domina sobre el vertical
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const progressPct = totalPages > 0 ? Math.round(((safeIndex + 1) / totalPages) * 100) : 0;
  const adminEditHref = edition.isFallbackDemo
    ? '/admin/collections/magazine-editions'
    : `/admin/collections/magazine-editions/${encodeURIComponent(edition.id)}`;

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans flex flex-col">
      {/* Barra superior exclusiva PM */}
      <header className="sticky top-0 z-40 bg-[#4d4e4f] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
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
              Magazine Virtual · Revista Táctil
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
            ) : null}

            <div
              className="hidden sm:inline-flex items-center rounded-lg bg-white/10 p-0.5 border border-white/15"
              role="group"
              aria-label="Formato de vista"
            >
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  viewportMode === 'mobile'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  viewportMode === 'desktop'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Hoja</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('spread')}
                className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                  viewportMode === 'spread'
                    ? 'bg-[#1b87c7] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Pliego</span>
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

      {/* Escenario principal tipo libro / flipbook táctil */}
      <main className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 py-5 sm:py-7">
        {/* Indicador superior de página actual */}
        <div className="w-full max-w-4xl flex items-center justify-between gap-3 mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="font-heading text-sm sm:text-base font-bold text-[#4d4e4f]">
              {rightSpreadIndex !== null
                ? `Páginas ${leftSpreadIndex + 1}–${rightSpreadIndex + 1} de ${totalPages}`
                : `Página ${safeIndex + 1} de ${totalPages}`}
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
          </div>
          <span className="text-[11px] text-[#4d4e4f]/60 hidden sm:inline">
            Deslizá o usá ← / → para pasar de hoja
          </span>
        </div>

        {/* Contenedor con botones laterales + hoja/pliego central */}
        <div className="w-full max-w-6xl flex items-center justify-center gap-3 sm:gap-5">
          {/* Flecha izquierda (Desktop) */}
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex <= 0}
            aria-label="Página anterior"
            className={`hidden md:flex w-11 h-11 rounded-full items-center justify-center border shadow-sm transition-all shrink-0 ${
              safeIndex <= 0
                ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed'
                : 'bg-white border-gray-200 text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] hover:shadow-md'
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Hoja o Pliego de la Revista (Flipbook táctil con transición direccional) */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`w-full transition-all duration-200 ${
              viewportMode === 'mobile'
                ? 'max-w-[430px]'
                : viewportMode === 'spread' && rightPage
                  ? 'max-w-[1040px]'
                  : 'max-w-[660px]'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {leftPage ? (
                <motion.div
                  key={`${leftPage.id}-${leftSpreadIndex}-${rightSpreadIndex ?? 'single'}-${viewMode}`}
                  style={{ transformPerspective: 1400 }}
                  initial={{
                    opacity: 0,
                    x: turnDirection === 'next' ? 44 : -44,
                    rotateY: turnDirection === 'next' ? -10 : 10,
                    scale: 0.985,
                  }}
                  animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    x: turnDirection === 'next' ? -44 : 44,
                    rotateY: turnDirection === 'next' ? 10 : -10,
                    scale: 0.985,
                  }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className={
                    rightPage
                      ? 'relative grid grid-cols-1 lg:grid-cols-2 rounded-[24px] overflow-hidden bg-white border border-gray-200/90 shadow-[0_20px_54px_rgba(77,78,79,0.18)] min-h-[620px]'
                      : 'relative rounded-[24px] overflow-hidden bg-white border border-gray-200/90 shadow-[0_14px_40px_rgba(77,78,79,0.14)] min-h-[560px] sm:min-h-[620px] flex flex-col'
                  }
                >
                  {rightPage ? (
                    <>
                      <div className="relative border-r border-gray-200/90 flex flex-col">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#4d4e4f]/15 via-[#4d4e4f]/5 to-transparent z-10"
                        />
                        <MagazineSheetContent
                          page={leftPage}
                          edition={edition}
                          totalPages={totalPages}
                          viewMode={viewMode}
                          onGoNext={goNext}
                          onJumpToPage={(pageNum) => {
                            const foundIdx = visiblePages.findIndex(
                              (vp) => vp.pageNumber === pageNum
                            );
                            goToPage(foundIdx >= 0 ? foundIdx : Math.max(0, pageNum - 1));
                          }}
                        />
                      </div>
                      <div className="relative flex flex-col">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#4d4e4f]/15 via-[#4d4e4f]/5 to-transparent z-10"
                        />
                        <MagazineSheetContent
                          page={rightPage}
                          edition={edition}
                          totalPages={totalPages}
                          viewMode={viewMode}
                          onGoNext={goNext}
                          onJumpToPage={(pageNum) => {
                            const foundIdx = visiblePages.findIndex(
                              (vp) => vp.pageNumber === pageNum
                            );
                            goToPage(foundIdx >= 0 ? foundIdx : Math.max(0, pageNum - 1));
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Efecto sutil de lomo de revista a la izquierda */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#4d4e4f]/14 to-transparent z-10"
                      />
                      <MagazineSheetContent
                        page={leftPage}
                        edition={edition}
                        totalPages={totalPages}
                        viewMode={viewMode}
                        onGoNext={goNext}
                        onJumpToPage={(pageNum) => {
                          const foundIdx = visiblePages.findIndex(
                            (vp) => vp.pageNumber === pageNum
                          );
                          goToPage(foundIdx >= 0 ? foundIdx : Math.max(0, pageNum - 1));
                        }}
                      />
                    </>
                  )}
                </motion.div>
              ) : (
                <div className="rounded-2xl bg-white border border-gray-200 p-10 text-center">
                  <p className="font-heading text-lg font-bold text-[#4d4e4f]">
                    No hay páginas disponibles en esta edición
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Flecha derecha (Desktop) */}
          <button
            type="button"
            onClick={goNext}
            disabled={
              isSpreadMode
                ? (rightSpreadIndex ?? leftSpreadIndex) >= totalPages - 1
                : safeIndex >= totalPages - 1
            }
            aria-label="Página siguiente"
            className={`hidden md:flex w-11 h-11 rounded-full items-center justify-center border shadow-sm transition-all shrink-0 ${
              (isSpreadMode
                ? (rightSpreadIndex ?? leftSpreadIndex) >= totalPages - 1
                : safeIndex >= totalPages - 1)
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
              <span>
                Página {safeIndex + 1} de {totalPages}
              </span>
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
              const isCurrent = idx === safeIndex;
              const dotClass = PAGE_TYPE_BADGE[p.pageType].dotClass;
              return (
                <button
                  key={`quick-page-${p.id}-${idx}`}
                  type="button"
                  onClick={() => goToPage(idx)}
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
          Previsualización interna aislada (solo Project Manager) · No indexada ni enlazada en
          navegación pública.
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
                  Tocá cualquier página para saltar directamente a esa hoja.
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
                const isCurrent = idx === safeIndex;
                const meta = PAGE_TYPE_BADGE[p.pageType];
                return (
                  <button
                    key={`drawer-page-${p.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      goToPage(idx);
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
