'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Newspaper,
  PlayCircle,
  X,
} from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';
import { trackEvent } from '@/lib/analytics';
import type { PressItemCMS } from '@/components/blocks/PressSection';

export interface CommunityPressMediaSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    pressLimit?: number | null;
    videosLimit?: number | null;
    ctaLabel?: string | null;
    ctaUrl?: string | null;
  };
  collectionItems?: PressItemCMS[] | null;
}

const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return '';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (isoMatch) {
    const [, year, monthStr, day] = isoMatch;
    const idx = Number(monthStr) - 1;
    if (idx >= 0 && idx < 12) return `${day} ${MONTHS_ES[idx]} ${year}`;
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return `${String(parsed.getUTCDate()).padStart(2, '0')} ${MONTHS_ES[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`;
}

function extractYouTubeId(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v) return v;
      const m = /^\/embed\/([A-Za-z0-9_-]{11})/.exec(url.pathname);
      if (m) return m[1];
    }
    if (url.hostname.includes('youtu.be')) {
      return url.pathname.replace('/', '').split('/')[0] || null;
    }
  } catch {
    return null;
  }
  return null;
}

function getEmbedUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const yt = extractYouTubeId(rawUrl);
  if (yt) return `https://www.youtube.com/embed/${yt}?autoplay=1`;
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (id) return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
  } catch {
    return null;
  }
  return null;
}

function resolveExternalHref(item: PressItemCMS): string | null {
  const raw = (item.articleUrl || '').trim();
  if (raw) {
    if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return raw;
    return `https://${raw}`;
  }
  const mediaHref = getMediaUrl(item.mediaFile, '').trim();
  return mediaHref || null;
}

export default function CommunityPressMediaSection({
  data,
  collectionItems = [],
}: CommunityPressMediaSectionProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'notas' | 'videos'>('all');
  const [activeVideo, setActiveVideo] = useState<PressItemCMS | null>(null);

  const appearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
    accentColor: 'azul',
    buttonColor: 'azul',
    badgeColor: 'azul',
  });

  const badge = data?.badge || 'PRENSA Y COMUNICACIONES';
  const title = data?.title || 'Promovêre en medios y coberturas del sector';
  const subtitle =
    data?.subtitle ||
    'Notas en prensa especializada, entrevistas y cobertura de eventos junto a nuestros destinos y cadenas aliadas.';
  const pressLimit =
    typeof data?.pressLimit === 'number' && data.pressLimit > 0 ? Math.min(data.pressLimit, 9) : 3;
  const videosLimit =
    typeof data?.videosLimit === 'number' && data.videosLimit > 0 ? Math.min(data.videosLimit, 9) : 3;
  const ctaLabel = data?.ctaLabel || 'Ver sección completa de Prensa y Coberturas';
  const ctaUrl = data?.ctaUrl || '/prensa';

  const { pressNotes, videoItems } = useMemo(() => {
    const items = collectionItems || [];
    return {
      pressNotes: items.filter((i) => i.format !== 'video').slice(0, pressLimit),
      videoItems: items.filter((i) => i.format === 'video').slice(0, videosLimit),
    };
  }, [collectionItems, pressLimit, videosLimit]);

  const showNotas = activeTab === 'all' || activeTab === 'notas';
  const showVideos = activeTab === 'all' || activeTab === 'videos';

  return (
    <section
      id="prensa-comunidad"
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Encabezado + Pestañas rápidas */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${appearance.badgeClass}`}
            >
              <Newspaper className="w-3.5 h-3.5" />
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

          <div className="inline-flex items-center gap-1.5 bg-[#f9f9f9] p-1.5 rounded-2xl border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#1b87c7] text-white shadow-xs'
                  : 'text-[#4d4e4f] hover:bg-white'
              }`}
            >
              Todo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notas')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'notas'
                  ? 'bg-[#1b87c7] text-white shadow-xs'
                  : 'text-[#4d4e4f] hover:bg-white'
              }`}
            >
              Notas de Prensa ({pressNotes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('videos')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'videos'
                  ? 'bg-[#3cac59] text-white shadow-xs'
                  : 'text-[#4d4e4f] hover:bg-white'
              }`}
            >
              Entrevistas y Videos ({videoItems.length})
            </button>
          </div>
        </div>

        {/* Sub-fila 1: Últimas Notas de Prensa */}
        {showNotas && pressNotes.length > 0 && (
          <div className="space-y-4">
            <h3
              className={`font-baloo text-xl sm:text-2xl font-extrabold flex items-center gap-2 ${appearance.titleClass}`}
            >
              <Newspaper className="w-5 h-5 text-[#1b87c7]" />
              <span>Últimas Notas de Prensa</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pressNotes.map((item, idx) => {
                const href = resolveExternalHref(item) || '/prensa';
                const coverSrc =
                  getMediaUrl(item.coverImage, '') ||
                  item.coverImageUrl ||
                  item.image ||
                  '/assets/reps/rep-hero-atelier-de-hoteles.jpg';
                const dateLabel = formatDateEs(item.publishedDate);

                return (
                  <article
                    key={String(item.id || idx)}
                    className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
                  >
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block h-44 w-full overflow-hidden bg-slate-100"
                    >
                      <img
                        src={coverSrc}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1b87c7] text-white text-[11px] font-bold shadow-xs">
                        {item.mediaOutlet || 'Prensa'}
                      </span>
                    </a>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        {dateLabel && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4d4e4f]/60 mb-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#1b87c7]" />
                            <span>{dateLabel}</span>
                          </div>
                        )}
                        <h4 className="font-baloo text-lg font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] leading-snug line-clamp-2">
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-underline text-inherit"
                          >
                            {item.title}
                          </a>
                        </h4>
                        {item.summary && (
                          <p className="font-roboto text-xs text-[#4d4e4f]/75 mt-2 line-clamp-3 leading-relaxed">
                            {item.summary}
                          </p>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-slate-100">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent({
                              eventType: 'press_click',
                              label: item.title,
                              section: 'prensa_comunidad',
                              itemId: item.id ?? item.title,
                              itemTitle: item.title,
                              sourceMedia: item.mediaOutlet,
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:text-[#156ea3] no-underline"
                        >
                          <span>Ver nota en medio</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-fila 2: Entrevistas y Coberturas en Video (Modal único) */}
        {showVideos && videoItems.length > 0 && (
          <div className="space-y-4">
            <h3
              className={`font-baloo text-xl sm:text-2xl font-extrabold flex items-center gap-2 ${appearance.titleClass}`}
            >
              <PlayCircle className="w-5 h-5 text-[#3cac59]" />
              <span>Entrevistas y Coberturas en Video</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {videoItems.map((video, idx) => {
                const ytId = extractYouTubeId(video.videoUrl);
                const ytThumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '';
                const coverSrc =
                  getMediaUrl(video.coverImage, '') ||
                  video.coverImageUrl ||
                  video.image ||
                  ytThumb ||
                  '/assets/reps/rep-hero-mais-brasil.jpg';
                const dateLabel = formatDateEs(video.publishedDate);

                return (
                  <article
                    key={String(video.id || idx)}
                    className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent({
                          eventType: 'content_open',
                          label: video.title,
                          section: 'contenidos_comunidad',
                          itemId: video.id ?? video.title,
                          itemTitle: video.title,
                          sourceMedia: video.mediaOutlet,
                        });
                        setActiveVideo(video);
                      }}
                      className="relative block h-48 w-full overflow-hidden bg-[#4d4e4f] text-left cursor-pointer"
                    >
                      <img
                        src={coverSrc}
                        alt={video.title}
                        loading="lazy"
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="w-14 h-14 rounded-full bg-[#3cac59] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <PlayCircle className="w-7 h-7" />
                        </span>
                      </div>
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#3cac59] text-white text-[11px] font-bold shadow-xs">
                        {video.mediaOutlet || 'Video'}
                      </span>
                      {video.duration && (
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 text-white text-[11px] font-bold">
                          <Clock className="w-3 h-3" />
                          <span>{video.duration}</span>
                        </span>
                      )}
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        {dateLabel && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4d4e4f]/60 mb-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#3cac59]" />
                            <span>{dateLabel}</span>
                          </div>
                        )}
                        <h4 className="font-baloo text-lg font-extrabold text-[#4d4e4f] group-hover:text-[#3cac59] leading-snug line-clamp-2">
                          {video.title}
                        </h4>
                        {video.summary && (
                          <p className="font-roboto text-xs text-[#4d4e4f]/75 mt-2 line-clamp-2 leading-relaxed">
                            {video.summary}
                          </p>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(video)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3cac59] hover:text-[#266f39] cursor-pointer"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>Reproducir entrevista</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA Inferior */}
        <div className="pt-2 text-center">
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

      {/* Modal único de reproducción de video (evita superposición de audios) */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3cac59]">
                  {activeVideo.mediaOutlet || 'Entrevista / Cobertura'}
                </span>
                <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] truncate">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Cerrar video"
                className="p-2 rounded-xl text-slate-500 hover:text-[#4d4e4f] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {(() => {
                const embed = getEmbedUrl(activeVideo.videoUrl);
                if (embed) {
                  return (
                    <iframe
                      src={embed}
                      title={activeVideo.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                }
                const fileUrl = getMediaUrl(activeVideo.mediaFile, '');
                if (fileUrl) {
                  return (
                    <video
                      src={fileUrl}
                      controls
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                  );
                }
                return (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center gap-3">
                    <p className="text-sm">Este video se reproduce en el medio externo.</p>
                    {activeVideo.videoUrl && (
                      <a
                        href={activeVideo.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#3cac59] text-white text-xs font-bold no-underline"
                      >
                        Abrir video externo
                      </a>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
