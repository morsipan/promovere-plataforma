'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Lock,
  MapPin,
  PlayCircle,
  Video,
} from 'lucide-react';
import { getMediaUrl } from '@/lib/media';

function toEmbedVideoUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const ytMatch = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function PropertiesCarouselBlockView({ block }: { block: any }) {
  const slides: any[] = Array.isArray(block?.slides) ? block.slides : [];
  const [activeIdx, setActiveIdx] = useState(0);

  if (slides.length === 0) return null;
  const safeIdx = Math.min(activeIdx, slides.length - 1);

  return (
    <section className="space-y-5 font-roboto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          {block.title ? (
            <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
              {block.title}
            </h2>
          ) : null}
          {block.subtitle ? (
            <p className="text-sm text-[#4d4e4f]/75 mt-1 leading-relaxed">{block.subtitle}</p>
          ) : null}
        </div>

        {slides.length > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev > 0 ? prev - 1 : slides.length - 1))}
              aria-label="Anterior"
              className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#1b87c7] text-[#4d4e4f] hover:text-[#1b87c7] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#4d4e4f]/70 min-w-[52px] text-center">
              {safeIdx + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev < slides.length - 1 ? prev + 1 : 0))}
              aria-label="Siguiente"
              className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#1b87c7] text-[#4d4e4f] hover:text-[#1b87c7] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Grilla horizontal scrollable / carrusel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {slides.map((slide: any, idx: number) => {
          const imgSrc = getMediaUrl(slide.image, slide.imageUrl || '');
          const isFocused = idx === safeIdx;
          return (
            <article
              key={slide.id || `slide-${idx}`}
              onClick={() => setActiveIdx(idx)}
              className={`bg-white rounded-2xl border overflow-hidden transition-all cursor-pointer flex flex-col justify-between ${
                isFocused
                  ? 'border-[#1b87c7] shadow-md'
                  : 'border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              {imgSrc ? (
                <div className="h-48 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={slide.name || 'Propiedad'}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
              <div className="p-5 space-y-2 flex-1">
                {slide.locationTag ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f9f9f9] border border-slate-200 text-[11px] font-bold text-[#4d4e4f]">
                    <MapPin className="w-3 h-3 text-[#4d4e4f]" />
                    <span>{slide.locationTag}</span>
                  </span>
                ) : null}
                <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug">
                  {slide.name}
                </h3>
                {slide.description ? (
                  <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed">
                    {slide.description}
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function StrategicAllianceBlock({ alliance }: { alliance?: any }) {
  if (!alliance?.enabled || (!alliance.partnerName && !alliance.description)) return null;
  const partnerLogoUrl = getMediaUrl(alliance.partnerLogo, '');

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center gap-5 font-roboto">
      {partnerLogoUrl ? (
        <div className="bg-[#f9f9f9] border border-slate-200 rounded-2xl px-4 py-3 shrink-0 flex items-center justify-center">
          <img
            src={partnerLogoUrl}
            alt={alliance.partnerName || 'Alianza Estratégica'}
            className="h-10 w-auto max-w-[160px] object-contain"
          />
        </div>
      ) : (
        <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center shrink-0">
          <Award className="w-6 h-6" />
        </div>
      )}
      <div className="space-y-1">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
          Alianza Estratégica Oficial
        </span>
        {alliance.partnerName ? (
          <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f]">
            {alliance.partnerName}
          </h3>
        ) : null}
        {alliance.description ? (
          <p className="text-xs sm:text-sm text-[#4d4e4f]/80 leading-relaxed">
            {alliance.description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function FeaturedVideoBlock({
  video,
  isAuthenticated = true,
  loginRedirectHref,
}: {
  video?: any;
  isAuthenticated?: boolean;
  loginRedirectHref?: string;
}) {
  if (!video?.youtubeOrEmbedUrl && !video?.fallbackNotice) return null;
  const embedUrl = toEmbedVideoUrl(video?.youtubeOrEmbedUrl);

  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4 font-roboto">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Video className="w-5 h-5 text-[#1b87c7]" />
          <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f]">
            {video.title || 'Video Institucional de la Marca'}
          </h2>
        </div>
        {video.youtubeOrEmbedUrl ? (
          !isAuthenticated && loginRedirectHref ? (
            <Link
              href={loginRedirectHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:underline no-underline"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Iniciar sesión para ver video</span>
            </Link>
          ) : (
            <a
              href={video.youtubeOrEmbedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1b87c7] hover:underline no-underline"
            >
              <span>Abrir video en nueva pestaña</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )
        ) : null}
      </div>

      {!isAuthenticated && loginRedirectHref ? (
        <Link
          href={loginRedirectHref}
          className="flex flex-col items-center justify-center gap-2 w-full aspect-video rounded-2xl border border-dashed border-[#1b87c7]/40 bg-[#f9f9f9] hover:bg-slate-100 text-[#4d4e4f] no-underline transition-colors p-6 text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#1b87c7] shadow-xs">
            <Lock className="w-5 h-5" />
          </div>
          <span className="font-baloo text-lg font-bold text-[#4d4e4f]">
            Contenido audiovisual reservado para miembros
          </span>
          <span className="text-xs font-semibold text-[#1b87c7]">
            Iniciá sesión o creá tu cuenta para reproducirlo y volver a esta página →
          </span>
        </Link>
      ) : embedUrl ? (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#4d4e4f]">
          <iframe
            src={embedUrl}
            title={video.title || 'Video destacado'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f9f9f9] p-8 text-center">
          <PlayCircle className="w-8 h-8 text-[#1b87c7] mx-auto mb-2" />
          <p className="text-xs sm:text-sm text-[#4d4e4f]/75">
            {video.fallbackNotice || 'Video institucional temporalmente no disponible.'}
          </p>
        </div>
      )}
    </section>
  );
}

export default function RepSectionsRenderer({
  sections,
  isAuthenticated = true,
  loginRedirectHref,
}: {
  sections?: any[] | null;
  isAuthenticated?: boolean;
  loginRedirectHref?: string;
}) {
  if (!Array.isArray(sections) || sections.length === 0) return null;

  return (
    <div className="space-y-12 font-roboto">
      {sections.map((block, index) => {
        const key = block?.id || `${block?.blockType || 'sec'}-${index}`;

        switch (block?.blockType) {
          case 'photoGallery': {
            const images: any[] = Array.isArray(block.images) ? block.images : [];
            if (images.length === 0) return null;
            return (
              <section key={key} className="space-y-4">
                {block.title ? (
                  <div>
                    <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                      {block.title}
                    </h2>
                    {block.subtitle ? (
                      <p className="text-sm text-[#4d4e4f]/75 mt-1">{block.subtitle}</p>
                    ) : null}
                  </div>
                ) : null}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {images.map((img: any, i: number) => {
                    const src = getMediaUrl(img.image, img.imageUrl || '');
                    if (!src) return null;
                    return (
                      <figure
                        key={img.id || `pg-${i}`}
                        className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                      >
                        <img
                          src={src}
                          alt={img.caption || block.title || 'Galería'}
                          loading="lazy"
                          className="w-full h-56 object-cover"
                        />
                        {img.caption ? (
                          <figcaption className="px-4 py-2.5 text-xs text-[#4d4e4f]/75">
                            {img.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    );
                  })}
                </div>
              </section>
            );
          }

          case 'visualHighlights': {
            const items: any[] = Array.isArray(block.items) ? block.items : [];
            if (items.length === 0) return null;
            return (
              <section key={key} className="space-y-5">
                {block.title ? (
                  <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                    {block.title}
                  </h2>
                ) : null}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {items.map((item: any, i: number) => {
                    const src = getMediaUrl(item.image, item.imageUrl || '');
                    return (
                      <article
                        key={item.id || `vh-${i}`}
                        className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md overflow-hidden transition-all flex flex-col"
                      >
                        {src ? (
                          <div className="h-44 w-full bg-slate-100 overflow-hidden">
                            <img
                              src={src}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : null}
                        <div className="p-5 space-y-2 flex-1">
                          <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug">
                            {item.title}
                          </h3>
                          {item.description ? (
                            <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          }

          case 'propertiesCarousel':
            return <PropertiesCarouselBlockView key={key} block={block} />;

          case 'differentialsGrid': {
            const items: any[] = Array.isArray(block.items) ? block.items : [];
            if (items.length === 0 && !block.title) return null;
            return (
              <section key={key} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
                <div className="space-y-1.5">
                  {block.badge ? (
                    <span className="inline-block px-3 py-1 rounded-full bg-[#f9f9f9] border border-slate-200 text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
                      {block.badge}
                    </span>
                  ) : null}
                  {block.title ? (
                    <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                      {block.title}
                    </h2>
                  ) : null}
                  {block.subtitle ? (
                    <p className="text-sm text-[#4d4e4f]/75 leading-relaxed">{block.subtitle}</p>
                  ) : null}
                </div>

                {items.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((item: any, i: number) => {
                      const src = getMediaUrl(item.image, '');
                      return (
                        <div
                          key={item.id || `dg-${i}`}
                          className="rounded-2xl bg-[#f9f9f9] border border-slate-200/80 p-5 space-y-2"
                        >
                          {src ? (
                            <img
                              src={src}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-36 object-cover rounded-xl mb-2"
                            />
                          ) : null}
                          <div className="inline-flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#1b87c7] shrink-0" />
                            <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f]">
                              {item.title}
                            </h3>
                          </div>
                          {item.description ? (
                            <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          }

          case 'virtualTourVr': {
            if (!block.vrEmbedUrl) return null;
            return (
              <section key={key} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-1">
                      <Compass className="w-4 h-4" />
                      <span>Experiencia Inmersiva 360°</span>
                    </div>
                    <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                      {block.title || 'Recorrido Virtual 360°'}
                    </h2>
                    {block.description ? (
                      <p className="text-sm text-[#4d4e4f]/75 mt-1">{block.description}</p>
                    ) : null}
                  </div>
                  {!isAuthenticated && loginRedirectHref ? (
                    <Link
                      href={loginRedirectHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold no-underline transition-colors shrink-0"
                    >
                      <Lock className="w-4 h-4 text-white" />
                      <span>Iniciar sesión para acceder al VR</span>
                    </Link>
                  ) : (
                    <a
                      href={block.vrEmbedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs sm:text-sm font-bold no-underline transition-colors shrink-0"
                    >
                      <span>{block.ctaLabel || 'Abrir experiencia VR en pantalla completa'}</span>
                      <ExternalLink className="w-4 h-4 text-white" />
                    </a>
                  )}
                </div>

                {!isAuthenticated && loginRedirectHref ? (
                  <Link
                    href={loginRedirectHref}
                    className="flex flex-col items-center justify-center gap-2 w-full h-[300px] sm:h-[340px] rounded-2xl border border-dashed border-[#1b87c7]/40 bg-[#f9f9f9] hover:bg-slate-100 text-[#4d4e4f] no-underline transition-colors p-6 text-center"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#1b87c7] shadow-xs">
                      <Lock className="w-5 h-5" />
                    </div>
                    <span className="font-baloo text-lg font-bold text-[#4d4e4f]">
                      Recorrido virtual interactivo exclusivo para usuarios registrados
                    </span>
                    <span className="text-xs font-semibold text-[#1b87c7]">
                      Iniciá sesión o creá tu cuenta para abrir la experiencia 360° →
                    </span>
                  </Link>
                ) : (
                  <div className="relative w-full h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border border-slate-200 bg-[#4d4e4f]">
                    <iframe
                      src={block.vrEmbedUrl}
                      title={block.title || 'Recorrido Virtual 360°'}
                      allowFullScreen
                      loading="lazy"
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
              </section>
            );
          }

          case 'closingHighlightBanner': {
            const bgSrc = getMediaUrl(block.backgroundImage, '');
            return (
              <section
                key={key}
                className="relative overflow-hidden rounded-3xl bg-[#4d4e4f] text-white p-8 sm:p-10 shadow-md"
              >
                {bgSrc ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center pointer-events-none"
                    style={{ backgroundImage: `url("${bgSrc}")` }}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-r from-[#2a2b2c]/90 via-[#4d4e4f]/80 to-[#1b87c7]/75 pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="max-w-2xl space-y-2">
                    <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      {block.title}
                    </h2>
                    {block.subtitle ? (
                      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                        {block.subtitle}
                      </p>
                    ) : null}
                  </div>
                  {block.ctaLabel && block.ctaUrl ? (
                    !isAuthenticated && loginRedirectHref ? (
                      <Link
                        href={loginRedirectHref}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-sm font-bold no-underline shadow-md transition-colors shrink-0"
                      >
                        <Lock className="w-4 h-4 text-white" />
                        <span>Iniciar sesión para acceder</span>
                      </Link>
                    ) : (
                      <a
                        href={block.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-sm font-bold no-underline shadow-md transition-colors shrink-0"
                      >
                        <span>{block.ctaLabel}</span>
                        <ExternalLink className="w-4 h-4 text-white" />
                      </a>
                    )
                  ) : null}
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
