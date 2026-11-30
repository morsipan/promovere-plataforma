import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getMediaUrl, getMediaAlt } from '@/lib/media';
import { getBgPresetUrl } from '@/lib/bgPresets';
import { resolveOverlayPresentation } from '@/lib/overlay';
import ResponsiveVideoBackground from '@/components/blocks/ResponsiveVideoBackground';

export interface FullWidthImageData {
  backgroundVideo?: any;
  useImageOnMobile?: boolean | null;
  backgroundPreset?: string | null;
  image?: any;
  mobileImage?: any;
  height?: 'natural' | 'auto' | 'small' | 'medium' | 'large' | 'screen';
  overlay?: 'none' | 'subtle' | 'medium' | 'strong' | 'gradient' | 'brand';
  overlayColor?: string | null;
  overlayIntensity?: number | null;
  fullBleed?: boolean;
  enableHoverEffect?: boolean;
  title?: string;
  subtitle?: string;
  linkType?: 'cta' | 'full';
  buttonLabel?: string;
  buttonHref?: string;
  newTab?: boolean;
  contentAlignment?: 'left' | 'center' | 'right';
  caption?: string;
}

export interface FullWidthImageSectionProps {
  data?: FullWidthImageData;
}

export default function FullWidthImageSection({ data }: FullWidthImageSectionProps) {
  const backgroundVideoUrl = getMediaUrl(data?.backgroundVideo, '');
  const useImageOnMobile = data?.useImageOnMobile !== false;
  const desktopImageUrl =
    getMediaUrl(data?.image, '') || getBgPresetUrl(data?.backgroundPreset);
  const mobileImageUrl = getMediaUrl(data?.mobileImage, '') || desktopImageUrl;
  const altText = getMediaAlt(data?.image, data?.title || 'Banner institucional Promovêre');

  const height = data?.height || 'medium';
  const isNaturalHeight = height === 'natural' && !backgroundVideoUrl;
  const overlay = data?.overlay || 'none';
  const fullBleed = data?.fullBleed !== false;
  const enableHover = data?.enableHoverEffect !== false;
  const alignment = data?.contentAlignment || 'center';
  const linkType = data?.linkType || 'cta';
  const hasHref = Boolean(data?.buttonHref && data?.buttonHref.trim().length > 0);
  const isFullElementLink = linkType === 'full' && hasHref;

  // Alturas predefinidas (cuando no es 'natural')
  const heightClasses = {
    natural: 'h-auto',
    auto: 'min-h-[240px] aspect-video sm:aspect-[21/9]',
    small: 'h-[160px] sm:h-[210px] md:h-[250px]',
    medium: 'h-[320px] sm:h-[420px]',
    large: 'h-[480px] sm:h-[620px]',
    screen: 'min-h-screen',
  }[height];

  // Capas de opacidad / degradado (compatibilidad legacy + overlay individual por bloque 0..95)
  const hasExplicitSlider =
    typeof data?.overlayIntensity === 'number' && Number.isFinite(data.overlayIntensity);
  const customOverlay = resolveOverlayPresentation({
    overlayColor: data?.overlayColor,
    overlayIntensity: hasExplicitSlider ? data.overlayIntensity : undefined,
    legacyOpacity: overlay === 'gradient' || overlay === 'brand' ? undefined : overlay,
    defaultColor: 'antracita',
    defaultIntensity: 0,
  });
  const isLegacyGradient =
    !hasExplicitSlider && (overlay === 'gradient' || overlay === 'brand');
  const legacyGradientClass =
    overlay === 'gradient'
      ? 'bg-gradient-to-t from-black/85 via-black/35 to-black/10'
      : overlay === 'brand'
      ? 'bg-gradient-to-r from-[#1b87c7]/80 via-[#1b87c7]/50 to-[#3cac59]/75 backdrop-blur-[1px]'
      : '';

  // Alineación de texto y contenedor
  const alignContainerClasses = {
    left: 'text-left items-start justify-center',
    center: 'text-center items-center justify-center mx-auto',
    right: 'text-right items-end justify-center ml-auto',
  }[alignment];

  const hasContent = Boolean(data?.title || data?.subtitle || data?.buttonLabel);

  if (!desktopImageUrl && !backgroundVideoUrl) {
    return (
      <section className={fullBleed ? 'w-full' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}>
        <div
          className={`relative w-full ${isNaturalHeight ? 'min-h-[160px]' : heightClasses} ${
            !fullBleed ? 'rounded-2xl' : ''
          } bg-gradient-to-tr from-[#1b87c7]/15 to-[#3cac59]/15 border-2 border-dashed border-[#1b87c7]/30 flex flex-col items-center justify-center p-6 text-center`}
        >
          <div className="w-12 h-12 rounded-xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center font-bold text-xl mb-3">
            🖼️
          </div>
          <p className="font-bold text-[#4d4e4f] text-base mb-1">
            Módulo de Banner / Imagen Full-Width
          </p>
          <p className="text-xs text-[#4d4e4f]/70 max-w-sm">
            Adjuntá una imagen desde el panel de administración para mostrarla aquí en ancho
            completo.
          </p>
        </div>
      </section>
    );
  }

  const hoverImageClass =
    isFullElementLink && enableHover
      ? 'transition-transform duration-700 ease-out group-hover:scale-105'
      : '';

  const hoverOverlayClass =
    isFullElementLink && enableHover ? 'transition-opacity duration-300 group-hover:opacity-90' : '';

  const ctaHoverClasses = enableHover
    ? 'hover:bg-[#34984e] hover:scale-105 active:scale-95 transition-all duration-200'
    : '';

  const fullCtaHoverClasses = enableHover
    ? 'group-hover:bg-[#34984e] group-hover:scale-105 transition-all duration-200'
    : '';

  const arrowHoverClasses = enableHover
    ? 'transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
    : '';

  // Contenido interno del banner
  const bannerInner = (
    <>
      {backgroundVideoUrl ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <ResponsiveVideoBackground
            videoUrl={backgroundVideoUrl}
            posterUrl={mobileImageUrl || desktopImageUrl}
            posterAlt={altText}
            useImageOnMobile={useImageOnMobile}
            priority={height === 'large' || height === 'screen'}
            imageClassName={`object-cover object-center ${hoverImageClass}`}
          />
        </div>
      ) : isNaturalHeight ? (
        /* Modo 100% Altura Real de la Imagen con tope proporcional para evitar desproporciones */
        <>
          <img
            src={desktopImageUrl}
            alt={altText}
            className={`hidden sm:block w-full h-auto max-h-[280px] max-w-full object-contain mx-auto ${hoverImageClass}`}
          />
          <img
            src={mobileImageUrl}
            alt={altText}
            className={`block sm:hidden w-full h-auto max-h-[220px] max-w-full object-contain mx-auto ${hoverImageClass}`}
          />
        </>
      ) : (
        /* Modos de altura fija / panorámica con next/image fill */
        <>
          <div className="hidden sm:block absolute inset-0 w-full h-full overflow-hidden">
            <Image
              src={desktopImageUrl}
              alt={altText}
              fill
              sizes="100vw"
              className={`object-cover object-center ${hoverImageClass}`}
              priority={height === 'large' || height === 'screen'}
            />
          </div>
          <div className="block sm:hidden absolute inset-0 w-full h-full overflow-hidden">
            <Image
              src={mobileImageUrl}
              alt={altText}
              fill
              sizes="100vw"
              className={`object-cover object-center ${hoverImageClass}`}
            />
          </div>
        </>
      )}

      {/* Capa de contraste / degradado si está activa (en 0% no renderiza) */}
      {isLegacyGradient ? (
        <div
          className={`absolute inset-0 w-full h-full pointer-events-none ${legacyGradientClass} ${hoverOverlayClass}`}
        />
      ) : customOverlay.hasOverlay ? (
        <div
          className={`absolute inset-0 w-full h-full ${customOverlay.className} ${hoverOverlayClass}`}
          style={customOverlay.style}
        />
      ) : null}

      {/* Contenido superpuesto opcional (Título, Subtítulo, Botón) */}
      {hasContent && (
        <div
          className={`${
            isNaturalHeight ? 'absolute inset-0' : 'relative'
          } z-10 w-full h-full flex flex-col justify-center max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 ${
            isNaturalHeight ? 'py-4' : 'py-12'
          } pointer-events-none`}
        >
          <div className={`flex flex-col max-w-2xl ${alignContainerClasses}`}>
            {data?.title && (
              <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight mb-2 drop-shadow-md">
                {data.title}
              </h2>
            )}

            {data?.subtitle && (
              <p className="text-xs sm:text-base text-white/90 font-medium leading-relaxed mb-4 drop-shadow-sm max-w-xl">
                {data.subtitle}
              </p>
            )}

            {/* Caso 1: Enlace en elemento completo con etiqueta de botón visible */}
            {isFullElementLink && data?.buttonLabel && (
              <div className="pointer-events-auto">
                <div
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#3cac59]/30 ${fullCtaHoverClasses}`}
                >
                  <span>{data.buttonLabel}</span>
                  <ArrowUpRight className={`w-4 h-4 ${arrowHoverClasses}`} />
                </div>
              </div>
            )}

            {/* Caso 2: Enlace tradicional solo en el botón CTA */}
            {!isFullElementLink && data?.buttonLabel && data?.buttonHref && (
              <div className="pointer-events-auto">
                <Link
                  href={data.buttonHref}
                  target={data.newTab ? '_blank' : undefined}
                  rel={data.newTab ? 'noopener noreferrer' : undefined}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#3cac59]/30 ${ctaHoverClasses}`}
                >
                  <span>{data.buttonLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pie de foto / Crédito discreto en la esquina inferior */}
      {data?.caption && (
        <div className="absolute bottom-2.5 right-3.5 z-10 text-[11px] font-medium text-white/75 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-md pointer-events-none select-none">
          {data.caption}
        </div>
      )}
    </>
  );

  const containerClasses = `relative w-full ${heightClasses} ${
    !fullBleed ? 'rounded-2xl sm:rounded-3xl shadow-xl' : ''
  } overflow-hidden`;

  return (
    <section
      suppressHydrationWarning
      className={`relative w-full overflow-hidden ${
        fullBleed ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'
      }`}
    >
      {isFullElementLink ? (
        <Link
          href={data!.buttonHref!}
          target={data?.newTab ? '_blank' : undefined}
          rel={data?.newTab ? 'noopener noreferrer' : undefined}
          aria-label={data?.title || data?.buttonLabel || altText}
          className={`${containerClasses} block ${enableHover ? 'group' : ''} cursor-pointer`}
        >
          {bannerInner}
        </Link>
      ) : (
        <div className={containerClasses}>{bannerInner}</div>
      )}
    </section>
  );
}
