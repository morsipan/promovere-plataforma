'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Building2, MapPin } from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';

export interface CommunityRepCardItem {
  id?: string | number;
  slug?: string | null;
  title: string;
  brand: string;
  country?: string | null;
  category?: string | null;
  serviceBadge?: string | null;
  locationSubtitle?: string | null;
  tag?: string | null;
  description?: string | null;
  tagline?: string | null;
  coverImage?: unknown;
  coverImageUrl?: string | null;
  logo?: unknown;
  isPublished?: boolean | null;
}

export interface CommunityRepsGridSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    ctaLabel?: string | null;
  };
  collectionReps?: CommunityRepCardItem[] | null;
}

function normalizeSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function CommunityRepsGridSection({
  data,
  collectionReps,
}: CommunityRepsGridSectionProps) {
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blancoHumo',
    theme: 'light',
    overlayOpacity: 'media',
    accentColor: 'azul',
    buttonColor: 'azul',
    badgeColor: 'azul',
  });

  const badge = data?.badge || 'DESTINOS Y CATÁLOGOS';
  const title = data?.title || 'Destinos y catálogos';
  const subtitle =
    data?.subtitle ||
    'Explorá las fichas completas de nuestras marcas y representaciones oficiales en América Latina. Iniciá sesión en Comunidad para descargar material comercial, fotos, videos y acceder a beneficios exclusivos.';
  const ctaLabel = data?.ctaLabel || 'Ver ficha completa';

  const publishedReps = (collectionReps || []).filter(
    (rep) => rep && rep.isPublished !== false && Boolean(rep.slug || rep.brand || rep.title)
  );

  if (publishedReps.length === 0) {
    return null;
  }

  return (
    <section
      id="destinos"
      className={`py-20 md:py-24 relative overflow-hidden scroll-mt-20 ${sectionAppearance.bgClass}`}
    >
      <span id="reps" className="sr-only" aria-hidden="true" />
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo representaciones Comunidad"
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
        {/* Cabecera de la sección */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          {badge ? (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 font-sans ${sectionAppearance.badgeClass}`}
            >
              {badge}
            </div>
          ) : null}
          {title ? (
            <h2
              className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${sectionAppearance.titleClass}`}
            >
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p
              className={`text-base sm:text-lg leading-relaxed font-normal font-sans ${sectionAppearance.subtitleClass}`}
            >
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Grilla de las 8 REPs (sin modal ni 9.ª tarjeta; cada tarjeta abre /reps/[slug] en pestaña nueva) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {publishedReps.map((item, index) => {
            const rawImg = getMediaUrl(item.coverImage, item.coverImageUrl || '');
            const imageUrl = rawImg && !brokenUrls[rawImg] ? rawImg : '';
            const leftBadge = (item.serviceBadge || item.category || '').trim();
            const rightBadge = (item.tag || '').trim();
            const pinLocation = (item.country || '').trim();
            const repName = (item.brand || item.title || '').trim();
            const subUnderName = (
              item.locationSubtitle ||
              (item.title && item.title !== repName ? item.title : '')
            ).trim();
            const repSlug =
              (typeof item.slug === 'string' && item.slug.trim()) || normalizeSlug(repName);
            const repHref = `/reps/${encodeURIComponent(repSlug)}`;

            return (
              <a
                key={item.id || `com-rep-${index}`}
                href={repHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-3xl bg-[#4d4e4f] shadow-md hover:shadow-xl transition-shadow duration-300 min-h-[400px] sm:min-h-[420px] flex flex-col justify-between text-left no-underline focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
              >
                {/* Imagen de fondo Hero Banner desde Media */}
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${repName}${pinLocation ? ` - ${pinLocation}` : ''}`}
                    loading="lazy"
                    onError={() =>
                      setBrokenUrls((prev) =>
                        prev[imageUrl] ? prev : { ...prev, [imageUrl]: true }
                      )
                    }
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 brightness-90"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7]/80 to-[#4d4e4f]" />
                )}

                {/* Overlays corporativos */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2a2b2c] via-[#4d4e4f]/55 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-transparent" />

                {/* Etiquetas superiores */}
                <div className="relative z-10 p-5 flex items-start justify-between gap-2 w-full">
                  {leftBadge ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold shadow-xs font-sans leading-tight max-w-[54%]">
                      <Building2 className="w-3 h-3 text-[#4d4e4f] shrink-0" />
                      <span className="line-clamp-2">{leftBadge}</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  {rightBadge ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#1b87c7] text-white text-[11px] font-bold shadow-sm font-sans leading-tight text-right max-w-[44%]">
                      <span className="line-clamp-2">{rightBadge}</span>
                    </span>
                  ) : null}
                </div>

                {/* Contenido inferior */}
                <div className="relative z-10 p-6 sm:p-7 w-full">
                  {pinLocation ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-2.5 shadow-xs font-sans">
                      <MapPin className="w-3.5 h-3.5 text-[#4d4e4f] shrink-0" />
                      <span>{pinLocation}</span>
                    </div>
                  ) : null}

                  <h3 className="text-2xl sm:text-[1.7rem] font-black text-white mb-1 leading-tight drop-shadow-sm font-heading">
                    {repName}
                  </h3>

                  {subUnderName ? (
                    <p className="text-xs font-semibold text-white/90 mb-2.5 drop-shadow-xs font-sans">
                      {subUnderName}
                    </p>
                  ) : null}

                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-3 mb-4 font-sans">
                    {item.tagline || item.description}
                  </p>

                  <span className="inline-flex items-center gap-2 text-xs font-bold text-white drop-shadow-xs font-sans">
                    <span>{ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                </div>
              </a>
            );
          })}

          {/* Última tarjeta gancho: Próximas Representaciones y Novedades */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#113d5b] p-6 sm:p-7 shadow-md hover:shadow-xl transition-shadow duration-300 min-h-[400px] sm:min-h-[420px] flex flex-col justify-between text-white">
            <div className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-white/10 blur-2xl" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider shadow-xs font-sans">
                Próximas Incorporaciones
              </span>
            </div>

            <div className="relative z-10 my-auto py-5 space-y-3">
              <h3 className="font-heading text-2xl sm:text-3xl font-black text-white leading-tight">
                Nuevas representaciones en camino
              </h3>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-sans">
                Sumamos continuamente destinos, cadenas hoteleras y DMCs estratégicos a nuestro
                portafolio LATAM. Suscribite a nuestras novedades o registrate en Comunidad para
                enterarte primero de cada lanzamiento.
              </p>
            </div>

            <div className="relative z-10 flex flex-col gap-2">
              <a
                href="#novedades"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold shadow-md transition-colors no-underline font-sans"
              >
                <span>Ver novedades y lanzamientos</span>
                <ArrowUpRight className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
