'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import { pressContent } from '@/data/content';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';
import { trackEvent } from '@/lib/analytics';

export interface CommunityTradeBannerProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    primaryCtaLabel?: string | null;
    primaryCtaHref?: string | null;
    secondaryCtaLabel?: string | null;
    secondaryCtaHref?: string | null;
  };
}

export default function CommunityTradeBannerSection({ data }: CommunityTradeBannerProps) {
  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
    overlayColor: 'antracita',
    overlayIntensity: 0,
  });

  const badge = data?.badge ?? 'Comunidad Trade B2B';
  const title = data?.title || pressContent.communityBannerTitle;
  const subtitle = data?.subtitle || pressContent.communityBannerSubtitle;
  const primaryCtaLabel = data?.primaryCtaLabel || pressContent.communityCtaLabel;
  const primaryCtaHref = data?.primaryCtaHref || pressContent.communityCtaHref;
  const secondaryCtaLabel =
    data?.secondaryCtaLabel !== undefined ? data.secondaryCtaLabel : 'Iniciar Sesión';
  const secondaryCtaHref = data?.secondaryCtaHref || '/comunidad/login';

  return (
    <section
      id="banner-comunidad"
      className={`py-8 md:py-12 relative overflow-hidden font-sans ${sectionAppearance.bgClass}`}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] p-5 sm:p-8 lg:p-10 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          {/* Fondo opcional (foto o SVG del repositorio) + overlay del bloque */}
          {sectionAppearance.backgroundImageUrl ? (
            <div className="absolute inset-0 z-0">
              <Image
                src={sectionAppearance.backgroundImageUrl}
                alt={title || 'Comunidad Promovêre'}
                fill
                className="object-cover object-center"
                sizes="(max-width: 1280px) 100vw, 1280px"
              />
              {sectionAppearance.hasOverlay ? (
                <div
                  className={`absolute inset-0 ${sectionAppearance.overlayClass}`}
                  style={sectionAppearance.overlayStyle}
                />
              ) : null}
            </div>
          ) : sectionAppearance.hasOverlay ? (
            <div
              className={`absolute inset-0 z-0 ${sectionAppearance.overlayClass}`}
              style={sectionAppearance.overlayStyle}
            />
          ) : null}

          <div className="relative z-10 max-w-2xl">
            {badge ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#f9f9f9]" />
                <span>{badge}</span>
              </div>
            ) : null}

            {title ? (
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-tight mb-2">
                {title}
              </h3>
            ) : null}

            {subtitle ? (
              <p className="text-sm sm:text-base text-[#f9f9f9]/90 leading-relaxed font-sans">
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="relative z-10 shrink-0 flex flex-col sm:flex-row gap-3">
            {primaryCtaLabel && primaryCtaHref ? (
              <Link
                href={primaryCtaHref}
                onClick={() =>
                  trackEvent({
                    eventType: 'click',
                    label: 'cta:comunidad',
                    section: 'banner-comunidad',
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] font-bold text-sm shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4 text-[#1b87c7]" />
              </Link>
            ) : null}

            {secondaryCtaLabel && secondaryCtaHref ? (
              <Link
                href={secondaryCtaHref}
                target={
                  secondaryCtaHref.startsWith('http') || secondaryCtaHref.includes('/login')
                    ? '_blank'
                    : undefined
                }
                rel={
                  secondaryCtaHref.startsWith('http') || secondaryCtaHref.includes('/login')
                    ? 'noopener noreferrer'
                    : undefined
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-sm transition-all"
              >
                <span>{secondaryCtaLabel}</span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
