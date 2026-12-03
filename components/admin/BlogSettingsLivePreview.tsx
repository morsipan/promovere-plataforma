'use client';

import React, { useEffect, useState } from 'react';
import { useFormFields } from '@payloadcms/ui';
import { renderSafeBrandTitle } from '@/lib/safeTitleSpan';

function useResolvedMediaUrl(rawValue: unknown): string {
  const [url, setUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    if (!rawValue) {
      setUrl('');
      return;
    }

    if (typeof rawValue === 'object' && rawValue !== null) {
      const obj = rawValue as any;
      const direct =
        (typeof obj.url === 'string' && obj.url) ||
        (typeof obj.filename === 'string' && `/api/media/file/${encodeURIComponent(obj.filename)}`) ||
        '';
      if (direct) {
        setUrl(direct);
        return;
      }
    }

    const id =
      typeof rawValue === 'number' || typeof rawValue === 'string'
        ? String(rawValue)
        : typeof rawValue === 'object' && rawValue !== null && 'id' in rawValue
          ? String((rawValue as any).id)
          : '';

    if (!id) {
      setUrl('');
      return;
    }

    fetch(`/api/media/${encodeURIComponent(id)}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        if (!active || !doc) return;
        const resolved =
          (typeof doc.url === 'string' && doc.url) ||
          (typeof doc.filename === 'string' && `/api/media/file/${encodeURIComponent(doc.filename)}`) ||
          '';
        setUrl(resolved);
      })
      .catch(() => {
        if (active) setUrl('');
      });

    return () => {
      active = false;
    };
  }, [rawValue]);

  return url;
}

const BRAND_HEX: Record<string, string> = {
  azul: '#1b87c7',
  verde: '#3cac59',
  grisOscuro: '#4d4e4f',
};

function PreviewHeaderFrame({
  label,
  eyebrow,
  title,
  subtitle,
  align,
  theme,
  bgColor,
  bgImageUrl,
  overlayOpacity,
  overlayColor,
  children,
}: {
  label: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  align: string;
  theme: string;
  bgColor: string;
  bgImageUrl: string;
  overlayOpacity: number;
  overlayColor: string;
  children?: React.ReactNode;
}) {
  const isDark = theme === 'dark' || Boolean(bgImageUrl);
  const isCenter = align === 'center';
  const clampedOpacity = Math.max(0, Math.min(95, Number(overlayOpacity) || 0));

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
        backgroundColor: '#ffffff',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      }}
    >
      <div
        style={{
          padding: '8px 14px',
          backgroundColor: '#4d4e4f',
          color: '#ffffff',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>Vista Previa en Vivo — {label}</span>
        <span style={{ opacity: 0.85, fontWeight: 500 }}>
          {isDark ? 'Tema Oscuro' : 'Tema Claro'} · {isCenter ? 'Centrado' : 'Izquierda'} · Overlay{' '}
          {clampedOpacity}%
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          padding: '32px 28px',
          backgroundColor: bgColor || '#f9f9f9',
          color: isDark ? '#ffffff' : '#4d4e4f',
          textAlign: isCenter ? 'center' : 'left',
          overflow: 'hidden',
        }}
      >
        {bgImageUrl && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url("${bgImageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              pointerEvents: 'none',
            }}
          />
        )}
        {bgImageUrl && clampedOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: overlayColor || '#4d4e4f',
              opacity: clampedOpacity / 100,
              pointerEvents: 'none',
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 720,
            margin: isCenter ? '0 auto' : '0',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              backgroundColor: isDark ? 'rgba(255,255,255,0.16)' : '#ffffff',
              color: isDark ? '#ffffff' : '#4d4e4f',
              border: isDark ? '1px solid rgba(255,255,255,0.28)' : '1px solid #e2e8f0',
              marginBottom: 10,
            }}
          >
            {eyebrow || 'VOLANTA'}
          </span>

          <h2
            style={{
              margin: '0 0 8px 0',
              fontSize: 28,
              fontWeight: 800,
              lineHeight: 1.15,
              color: isDark ? '#ffffff' : '#4d4e4f',
            }}
          >
            {renderSafeBrandTitle(title || 'Título principal')}
          </h2>

          {subtitle && (
            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.5,
                color: isDark ? 'rgba(249,249,249,0.88)' : 'rgba(77,78,79,0.82)',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children && (
        <div style={{ padding: 16, backgroundColor: '#f9f9f9', borderTop: '1px solid #e4e4e7' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export const BlogHeaderPreview: React.FC = () => {
  const values = useFormFields(([fields]) => ({
    eyebrow: String(fields.blogEyebrow?.value ?? 'PROMO NEWS • ACTUALIDAD DEL TRADE'),
    title: String(fields.blogTitle?.value ?? 'Novedades y Guías del Sector Turístico'),
    subtitle: String(fields.blogSubtitle?.value ?? ''),
    align: String(fields.blogHeaderAlign?.value ?? 'left'),
    theme: String(fields.blogHeaderTheme?.value ?? 'light'),
    bgColor: String(fields.blogHeaderBgColor?.value ?? '#f9f9f9'),
    bgImage: fields.blogHeaderBgImage?.value,
    overlayOpacity: Number(fields.blogHeaderOverlayOpacity?.value ?? 50),
    overlayColor: String(fields.blogHeaderOverlayColor?.value ?? '#4d4e4f'),
    categoryColor: String(fields.categoryColor?.value ?? 'azul'),
    tagColor: String(fields.tagColor?.value ?? 'verde'),
    showDate: fields.showDate?.value !== false,
    showReadingTime: fields.showReadingTime?.value !== false,
    showBrandFilter: fields.showBrandFilter?.value !== false,
    showSearch: fields.showSearch?.value !== false,
    banner1Active: fields['promoNewsBanner1.enabled']?.value === true,
    banner2Active: fields['promoNewsBanner2.enabled']?.value === true,
  }));

  const bgImageUrl = useResolvedMediaUrl(values.bgImage);
  const catHex = BRAND_HEX[values.categoryColor] || '#1b87c7';
  const tagHex = BRAND_HEX[values.tagColor] || '#3cac59';

  return (
    <PreviewHeaderFrame
      label="Configuración Blog List (Promo News + Banners)"
      eyebrow={values.eyebrow}
      title={values.title}
      subtitle={values.subtitle}
      align={values.align}
      theme={values.theme}
      bgColor={values.bgColor}
      bgImageUrl={bgImageUrl}
      overlayOpacity={values.overlayOpacity}
      overlayColor={values.overlayColor}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        {values.showSearch && (
          <div
            style={{
              flex: '1 1 220px',
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #d4d4d8',
              backgroundColor: '#ffffff',
              fontSize: 12,
              color: '#71717a',
            }}
          >
            🔍 Buscador de Promo News (activo)
          </div>
        )}
        {values.showBrandFilter && (
          <div
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #d4d4d8',
              backgroundColor: '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              color: '#4d4e4f',
            }}
          >
            Todas las marcas ▾
          </div>
        )}
      </div>

      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e4e4e7',
          borderRadius: 14,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              backgroundColor: catHex,
              color: '#ffffff',
            }}
          >
            Categoría ejemplo
          </span>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              border: `1px solid ${tagHex}`,
              color: tagHex,
              backgroundColor: '#ffffff',
            }}
          >
            Caribe Mexicano
          </span>
          {values.showDate && (
            <span style={{ fontSize: 11, color: '#71717a' }}>01 dic 2026</span>
          )}
          {values.showReadingTime && (
            <span style={{ fontSize: 11, color: '#71717a' }}>· 3 min de lectura</span>
          )}
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#4d4e4f' }}>
          Ejemplo de tarjeta de artículo con estilos globales aplicados
        </div>
      </div>
    </PreviewHeaderFrame>
  );
};

export const PressHeaderPreview: React.FC = () => {
  const values = useFormFields(([fields]) => ({
    eyebrow: String(fields.pressEyebrow?.value ?? 'PRENSA Y APARICIONES EN MEDIOS'),
    title: String(fields.pressTitle?.value ?? 'Promovêre en los Medios Especializados'),
    subtitle: String(fields.pressSubtitle?.value ?? ''),
    align: String(fields.pressHeaderAlign?.value ?? 'left'),
    theme: String(fields.pressHeaderTheme?.value ?? 'dark'),
    bgColor: String(fields.pressHeaderBgColor?.value ?? '#4d4e4f'),
    bgImage: fields.pressHeaderBgImage?.value,
    overlayOpacity: Number(fields.pressHeaderOverlayOpacity?.value ?? 50),
    overlayColor: String(fields.pressHeaderOverlayColor?.value ?? '#4d4e4f'),
    showSearch: fields.pressShowSearch?.value !== false,
    showMediaFilter: fields.pressShowMediaFilter?.value !== false,
    showDates: fields.pressShowDates?.value !== false,
    badgeColor: String(fields.pressBadgeColor?.value ?? '#1b87c7'),
    ctaLabel: String(fields.pressExternalCtaLabel?.value ?? 'Leer nota en el medio'),
    prensaBannersCount: Number(fields.prensaBanners?.value ?? 0) || 0,
  }));

  const bgImageUrl = useResolvedMediaUrl(values.bgImage);

  return (
    <PreviewHeaderFrame
      label={`Configuración Prensa List (${values.prensaBannersCount} banners)`}
      eyebrow={values.eyebrow}
      title={values.title}
      subtitle={values.subtitle}
      align={values.align}
      theme={values.theme}
      bgColor={values.bgColor}
      bgImageUrl={bgImageUrl}
      overlayOpacity={values.overlayOpacity}
      overlayColor={values.overlayColor}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        {values.showSearch && (
          <div
            style={{
              flex: '1 1 220px',
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #d4d4d8',
              backgroundColor: '#ffffff',
              fontSize: 12,
              color: '#71717a',
            }}
          >
            🔍 Buscar notas por título o medio (activo)
          </div>
        )}
        {values.showMediaFilter && (
          <div
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #d4d4d8',
              backgroundColor: '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              color: '#4d4e4f',
            }}
          >
            Todos los medios ▾
          </div>
        )}
      </div>

      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e4e4e7',
          borderRadius: 14,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              textTransform: 'uppercase',
              color: values.badgeColor,
            }}
          >
            LADEVI MEDIOS
          </span>
          {values.showDates && (
            <span style={{ fontSize: 11, color: '#71717a' }}>01 dic 2026</span>
          )}
        </div>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#4d4e4f' }}>
          Ejemplo de aparición en prensa especializada
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#1b87c7', marginTop: 4 }}>
          {values.ctaLabel || 'Leer nota en el medio'} ↗
        </div>
      </div>
    </PreviewHeaderFrame>
  );
};

export const ContentsHeaderPreview: React.FC = () => {
  const values = useFormFields(([fields]) => ({
    eyebrow: String(fields.contentsEyebrow?.value ?? 'ENTREVISTAS Y COBERTURAS'),
    title: String(fields.contentsTitle?.value ?? 'Entrevistas, Ferias y Coberturas Audiovisuales'),
    subtitle: String(fields.contentsSubtitle?.value ?? ''),
    align: String(fields.contentsHeaderAlign?.value ?? 'left'),
    theme: String(fields.contentsHeaderTheme?.value ?? 'light'),
    bgColor: String(fields.contentsHeaderBgColor?.value ?? '#f9f9f9'),
    bgImage: fields.contentsHeaderBgImage?.value,
    overlayOpacity: Number(fields.contentsHeaderOverlayOpacity?.value ?? 50),
    overlayColor: String(fields.contentsHeaderOverlayColor?.value ?? '#4d4e4f'),
    contenidosBannersCount: Number(fields.contenidosBanners?.value ?? 0) || 0,
  }));

  const bgImageUrl = useResolvedMediaUrl(values.bgImage);

  return (
    <PreviewHeaderFrame
      label={`Configuración Contenidos List (${values.contenidosBannersCount} banners)`}
      eyebrow={values.eyebrow}
      title={values.title}
      subtitle={values.subtitle}
      align={values.align}
      theme={values.theme}
      bgColor={values.bgColor}
      bgImageUrl={bgImageUrl}
      overlayOpacity={values.overlayOpacity}
      overlayColor={values.overlayColor}
    />
  );
};

function SingleBannerPreviewCard({
  label,
  enabled,
  title,
  desktopVal,
  desktopUrlFallback,
  mobileVal,
  mobileUrlFallback,
  href,
}: {
  label: string;
  enabled: boolean;
  title: string;
  desktopVal: unknown;
  desktopUrlFallback: string;
  mobileVal: unknown;
  mobileUrlFallback: string;
  href: string;
}) {
  const resolvedDesktop = useResolvedMediaUrl(desktopVal) || desktopUrlFallback;
  const resolvedMobile = useResolvedMediaUrl(mobileVal) || mobileUrlFallback || resolvedDesktop;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e4e4e7',
        borderRadius: 12,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <strong style={{ fontSize: 12, color: '#4d4e4f' }}>
          {label} {title ? `— ${title}` : ''}
        </strong>
        <span
          style={{
            padding: '2px 8px',
            borderRadius: 999,
            fontSize: 10,
            fontWeight: 700,
            backgroundColor: enabled ? '#3cac59' : '#e4e4e7',
            color: enabled ? '#ffffff' : '#52525b',
          }}
        >
          {enabled ? 'ACTIVO' : 'INACTIVO'}
        </span>
      </div>

      {resolvedDesktop ? (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10, color: '#71717a', marginBottom: 4 }}>Desktop</div>
            <img
              src={resolvedDesktop}
              alt={title || label}
              style={{
                width: '100%',
                maxHeight: 90,
                objectFit: 'cover',
                borderRadius: 8,
                border: '1px solid #e4e4e7',
              }}
            />
          </div>
          <div>
            <div style={{ fontSize: 10, color: '#71717a', marginBottom: 4 }}>Mobile</div>
            <img
              src={resolvedMobile}
              alt={`${title || label} mobile`}
              style={{
                width: '100%',
                maxHeight: 90,
                objectFit: 'cover',
                borderRadius: 8,
                border: '1px solid #e4e4e7',
              }}
            />
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 11, color: '#a1a1aa', fontStyle: 'italic' }}>
          Sin imagen cargada todavía.
        </div>
      )}

      {href && (
        <div style={{ fontSize: 11, color: '#1b87c7', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Enlace: {href}
        </div>
      )}
    </div>
  );
}

export const BannersLivePreview: React.FC = () => {
  const state = useFormFields(([fields]) => {
    const b1 = {
      enabled: Boolean(fields['promoNewsBanner1.enabled']?.value),
      title: String(fields['promoNewsBanner1.title']?.value ?? ''),
      image: fields['promoNewsBanner1.image']?.value,
      imageUrl: String(fields['promoNewsBanner1.imageUrl']?.value ?? ''),
      mobileImage: fields['promoNewsBanner1.mobileImage']?.value,
      mobileImageUrl: String(fields['promoNewsBanner1.mobileImageUrl']?.value ?? ''),
      href: String(fields['promoNewsBanner1.href']?.value ?? ''),
    };
    const b2 = {
      enabled: Boolean(fields['promoNewsBanner2.enabled']?.value),
      title: String(fields['promoNewsBanner2.title']?.value ?? ''),
      image: fields['promoNewsBanner2.image']?.value,
      imageUrl: String(fields['promoNewsBanner2.imageUrl']?.value ?? ''),
      mobileImage: fields['promoNewsBanner2.mobileImage']?.value,
      mobileImageUrl: String(fields['promoNewsBanner2.mobileImageUrl']?.value ?? ''),
      href: String(fields['promoNewsBanner2.href']?.value ?? ''),
    };

    const arrayCount = Number(fields.banners?.value ?? 0);
    const listBanners: Array<{
      index: number;
      enabled: boolean;
      title: string;
      placement: string;
      image: unknown;
      imageUrl: string;
      mobileImage: unknown;
      mobileImageUrl: string;
      href: string;
    }> = [];

    for (let i = 0; i < arrayCount; i++) {
      listBanners.push({
        index: i,
        enabled: fields[`banners.${i}.enabled`]?.value !== false,
        title: String(fields[`banners.${i}.title`]?.value ?? ''),
        placement: String(fields[`banners.${i}.placement`]?.value ?? 'ambos'),
        image: fields[`banners.${i}.image`]?.value,
        imageUrl: String(fields[`banners.${i}.imageUrl`]?.value ?? ''),
        mobileImage: fields[`banners.${i}.mobileImage`]?.value,
        mobileImageUrl: String(fields[`banners.${i}.mobileImageUrl`]?.value ?? ''),
        href: String(fields[`banners.${i}.href`]?.value ?? ''),
      });
    }

    return { b1, b2, listBanners };
  });

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
        backgroundColor: '#f9f9f9',
      }}
    >
      <div
        style={{
          padding: '8px 14px',
          backgroundColor: '#4d4e4f',
          color: '#ffffff',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        Vista Previa en Vivo — Banners Publicitarios (Desktop & Mobile)
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <SingleBannerPreviewCard
          label="Promo News — Banner 1"
          enabled={state.b1.enabled}
          title={state.b1.title}
          desktopVal={state.b1.image}
          desktopUrlFallback={state.b1.imageUrl}
          mobileVal={state.b1.mobileImage}
          mobileUrlFallback={state.b1.mobileImageUrl}
          href={state.b1.href}
        />
        <SingleBannerPreviewCard
          label="Promo News — Banner 2"
          enabled={state.b2.enabled}
          title={state.b2.title}
          desktopVal={state.b2.image}
          desktopUrlFallback={state.b2.imageUrl}
          mobileVal={state.b2.mobileImage}
          mobileUrlFallback={state.b2.mobileImageUrl}
          href={state.b2.href}
        />
        {state.listBanners.map((b) => (
          <SingleBannerPreviewCard
            key={`bnr-${b.index}`}
            label={`Banner News #${b.index + 1} (${b.placement})`}
            enabled={b.enabled}
            title={b.title}
            desktopVal={b.image}
            desktopUrlFallback={b.imageUrl}
            mobileVal={b.mobileImage}
            mobileUrlFallback={b.mobileImageUrl}
            href={b.href}
          />
        ))}
      </div>
    </div>
  );
};
