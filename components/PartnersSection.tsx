'use client';

import Image from 'next/image';
import { Megaphone, ArrowRight } from 'lucide-react';
import { partnersContent } from '@/data/content';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, AppearanceData } from '@/lib/appearance';

interface PartnerItemCMS {
  name: string;
  logo?: unknown;
  logoUrl?: string;
  category?: string;
  description?: string;
  initials?: string;
  url?: string | null;
}

function sanitizePartnerLandingUrl(raw?: string | null): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (!trimmed) return '';
  // Blindaje: nunca redirigir desde Partners en Home al Portal Trade ni al login
  if (
    trimmed.includes('/comunidad/dashboard') ||
    trimmed.includes('/comunidad/login')
  ) {
    return '';
  }
  return trimmed;
}

interface PartnersSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string;
    title?: string;
    subtitle?: string;
    ctaLabel?: string;
    ctaHref?: string;
    partnersList?: PartnerItemCMS[];
  };
}

export default function PartnersSection({ data }: PartnersSectionProps = {}) {
  // Resolución dinámica de apariencia no-code
  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blancoHumo',
    theme: 'light',
    overlayOpacity: 'media',
  });

  const rawBadge = data?.badge || partnersContent.badge;
  const badge =
    /alianzas?\s+estratégicas|nuestros\s+aliados/i.test(rawBadge)
      ? 'Nuestras Campañas'
      : rawBadge;
  const rawTitle = data?.title || partnersContent.title;
  const title =
    /partners\s+y\s+aliados|alianzas?\s+estratégicas/i.test(rawTitle)
      ? 'Campañas de marketing y PR'
      : rawTitle;
  const subtitle = data?.subtitle || partnersContent.subtitle;
  const ctaLabel = data?.ctaLabel || 'Quiero mi campaña anual';
  const ctaHref = data?.ctaHref || '#contacto';
  const partners =
    data?.partnersList && data.partnersList.length > 0
      ? data.partnersList
      : partnersContent.partners;

  return (
    <section id="partners" className={`py-20 md:py-28 relative overflow-hidden border-t border-b ${sectionAppearance.bgClass} ${sectionAppearance.borderClass}`}>
      {/* Fondo de Imagen Opcional configurado en Apariencia */}
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo decorativo de aliados"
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
        {/* Header con contraste dinámico */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          {badge ? (
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 font-sans ${sectionAppearance.badgeClass}`}>
              <Megaphone className={`w-3.5 h-3.5 ${sectionAppearance.badgeIconClass}`} />
              {badge}
            </div>
          ) : null}
          {title ? (
            <h2 className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${sectionAppearance.titleClass}`}>
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className={`text-base sm:text-lg leading-relaxed font-normal ${sectionAppearance.subtitleClass}`}>
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Partners Grid (4 columnas, sin carrusel ni CTA individual por tarjeta) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {partners.map((partner, index) => {
            const candidateLogo = 'logo' in partner ? partner.logo : undefined;
            const fallbackLogoUrl = 'logoUrl' in partner ? (partner as any).logoUrl : undefined;
            const logoSrc = getMediaUrl(candidateLogo, fallbackLogoUrl || '');

            const fallbackInitials =
              partner.initials ||
              partner.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

            const candidateUrl = 'url' in partner ? partner.url : undefined;
            const rawUrl = sanitizePartnerLandingUrl(candidateUrl);
            const cardClass = `rounded-2xl p-5 sm:p-6 border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-start group no-underline ${sectionAppearance.cardClass} ${rawUrl ? 'cursor-pointer' : ''
              }`;

            const cardInner = (
              <>
                {/* 1. Logo a ancho completo (100% del ancho de la tarjeta, siempre a color) */}
                {logoSrc ? (
                  <div className="relative w-full h-28 sm:h-32 flex items-center justify-center px-5 py-4 mb-5 rounded-xl bg-white border border-gray-100 overflow-hidden shadow-2xs shrink-0">
                    <img
                      src={logoSrc}
                      alt={partner.name}
                      className="max-h-full max-w-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="w-full h-28 sm:h-32 mb-5 rounded-xl bg-gradient-to-tr from-[#1b87c7]/10 to-[#3cac59]/10 text-[#1b87c7] font-black text-2xl flex items-center justify-center border border-gray-100 group-hover:from-[#1b87c7] group-hover:to-[#3cac59] group-hover:text-white transition-all duration-300 font-heading shrink-0">
                    {fallbackInitials}
                  </div>
                )}

                {/* 2. Nombre de la marca o campaña (Baloo Da 2) */}
                <h3
                  className={`font-heading text-lg sm:text-xl font-bold leading-snug group-hover:text-[#1b87c7] transition-colors ${partner.category ? 'mb-1' : 'mb-2.5'
                    } ${sectionAppearance.cardTitleClass}`}
                >
                  {partner.name}
                </h3>

                {/* 3. Subtítulo de categoría / segmento (Roboto, reemplaza badge superior) */}
                {partner.category ? (
                  <p
                    className={`font-sans text-xs sm:text-[13px] font-semibold tracking-wide mb-3 ${sectionAppearance.isDark ? 'text-white/80' : 'text-[#1b87c7]'
                      }`}
                  >
                    {partner.category}
                  </p>
                ) : null}

                {/* 4. Texto descriptivo de la campaña */}
                {partner.description ? (
                  <p className={`text-xs sm:text-sm leading-relaxed font-sans ${sectionAppearance.cardSubtextClass}`}>
                    {partner.description}
                  </p>
                ) : null}
              </>
            );

            // Todas las tarjetas con landing propia abren en PESTAÑA NUEVA (igual que REPs)
            if (rawUrl) {
              return (
                <a
                  key={partner.name || `partner-${index}`}
                  href={rawUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={cardClass}
                >
                  {cardInner}
                </a>
              );
            }

            return (
              <div
                key={partner.name || `partner-${index}`}
                className={cardClass}
              >
                {cardInner}
              </div>
            );
          })}
        </div>

        {/* CTA: Quiero mi campaña anual */}
        {ctaLabel ? (
          <div className="mt-14 text-center">
            <a
              href={ctaHref}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold font-sans text-sm sm:text-base shadow-lg shadow-[#1b87c7]/25 hover:-translate-y-0.5 transition-all"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
