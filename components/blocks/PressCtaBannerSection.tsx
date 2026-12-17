'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Newspaper, PlayCircle } from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';

export interface PressCtaBannerData {
  isActive?: boolean | null;
  badge?: string | null;
  title?: string | null;
  subtitle?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  openInNewTab?: boolean | null;
  thumbnail?: any;
  appearance?: AppearanceData;
}

interface PressCtaBannerSectionProps {
  data?: PressCtaBannerData;
  pressItems?: any[];
}

export default function PressCtaBannerSection({
  data,
  pressItems = [],
}: PressCtaBannerSectionProps = {}) {
  if (data?.isActive === false) {
    return null;
  }

  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blancoHumo',
    theme: 'light',
    overlayColor: 'antracita',
    overlayIntensity: 0,
  });

  const featuredPress =
    Array.isArray(pressItems) && pressItems.length > 0 ? pressItems[0] : null;

  const manualThumbUrl = getMediaUrl(data?.thumbnail, '');
  const fallbackPressThumbUrl = featuredPress
    ? getMediaUrl(
        featuredPress.coverImage,
        featuredPress.coverImageUrl || featuredPress.image || ''
      )
    : '';
  const thumbUrl = manualThumbUrl || fallbackPressThumbUrl;

  const badge = data?.badge || 'Prensa y Apariciones';
  const title =
    data?.title ||
    'Notas en medios especializados, entrevistas y coberturas audiovisuales';
  const subtitle =
    data?.subtitle?.trim() ||
    (featuredPress?.title ? `Destacado: ${featuredPress.title}` : '');
  const ctaText =
    data?.ctaText && data.ctaText !== 'Ver Prensa y Apariciones'
      ? data.ctaText
      : 'Ver cobertura de prensa';
  const ctaUrl = data?.ctaUrl || '/prensa';
  const openInNewTab = Boolean(data?.openInNewTab);

  const cardClasses = `group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 p-4 sm:p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 no-underline ${
    sectionAppearance.isDark
      ? 'bg-white/10 border-white/15 hover:bg-white/15 text-white backdrop-blur-sm'
      : 'bg-white border-gray-200/90 hover:border-[#1b87c7]/40 shadow-xs hover:shadow-md text-[#4d4e4f]'
  }`;

  const innerContent = (
    <>
      <div className="flex items-center gap-4 min-w-0">
        <div className="relative w-24 h-16 sm:w-28 sm:h-16 rounded-xl overflow-hidden bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] shrink-0 shadow-xs">
          {thumbUrl ? (
            <Image
              src={thumbUrl}
              alt={title}
              fill
              unoptimized
              className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <Newspaper className="w-6 h-6" />
            </div>
          )}
          <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center">
            <PlayCircle className="w-3.5 h-3.5 text-white" />
          </span>
        </div>

        <div className="min-w-0">
          {badge ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1b87c7] mb-0.5 font-sans">
              <Newspaper
                className={`w-3.5 h-3.5 ${
                  sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
                }`}
              />
              <span>{badge}</span>
            </span>
          ) : null}
          <h3
            className={`font-heading text-base sm:text-lg font-bold leading-snug ${
              sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
            }`}
          >
            {title}
          </h3>
          {subtitle ? (
            <p
              className={`text-xs sm:text-sm truncate mt-0.5 font-sans ${
                sectionAppearance.isDark ? 'text-white/75' : 'text-[#4d4e4f]/70'
              }`}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      <span className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#1b87c7] group-hover:bg-[#156d9f] text-white text-sm sm:text-base font-extrabold shrink-0 shadow-md transition-all font-sans">
        <span>{ctaText}</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
      </span>
    </>
  );

  return (
    <section
      className={`relative overflow-hidden py-8 sm:py-10 ${sectionAppearance.bgClass}`}
    >
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo decorativo banner de prensa"
            fill
            unoptimized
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
        {openInNewTab ? (
          <a
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cardClasses}
          >
            {innerContent}
          </a>
        ) : (
          <Link href={ctaUrl} className={cardClasses}>
            {innerContent}
          </Link>
        )}
      </div>
    </section>
  );
}
