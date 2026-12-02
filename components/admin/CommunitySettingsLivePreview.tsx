'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAllFormFields } from '@payloadcms/ui';

const WELCOME_THEME_BG: Record<string, string> = {
  'azul-oscuro': 'linear-gradient(135deg, #113d5b, #1b87c7)',
  'gradiente-marca': 'linear-gradient(135deg, #1b87c7, #3cac59)',
  azul: '#1b87c7',
  verde: '#3cac59',
  grisOscuro: '#4d4e4f',
};

const ALERT_THEME_BG: Record<string, string> = {
  gradiente: 'linear-gradient(90deg, #3cac59, #1b87c7)',
  azul: '#1b87c7',
  verde: '#3cac59',
  grisOscuro: '#4d4e4f',
};

const WA_THEME_BG: Record<string, string> = {
  'verde-gradiente': 'linear-gradient(135deg, #266f39, #3cac59 55%, #1b87c7)',
  verde: '#3cac59',
  azul: '#1b87c7',
  grisOscuro: '#4d4e4f',
};

const TEXT_HEX: Record<string, string> = {
  blanco: '#ffffff',
  blancoHumo: '#f9f9f9',
  grisOscuro: '#4d4e4f',
  azul: '#1b87c7',
  verde: '#3cac59',
};

function readStr(fields: Record<string, any>, key: string, fallback = ''): string {
  const val = fields?.[key]?.value;
  return typeof val === 'string' ? val : fallback;
}

function readBool(fields: Record<string, any>, key: string, fallback = false): boolean {
  const val = fields?.[key]?.value;
  return typeof val === 'boolean' ? val : fallback;
}

function extractBlockSummary(
  fields: Record<string, any>,
  slotKey: 'adBannerTop' | 'adBannerMiddle' | 'adBannerBottom',
  slotLabel: string,
) {
  const count = Number(fields?.[slotKey]?.value ?? 0);
  if (!count || count <= 0) return null;

  const blockType = readStr(fields, `${slotKey}.0.blockType`, 'banner');
  const title =
    readStr(fields, `${slotKey}.0.title`) ||
    readStr(fields, `${slotKey}.0.headline`) ||
    readStr(fields, `${slotKey}.0.alt`) ||
    (blockType === 'impactBanner' ? 'Banner de Impacto' : 'Banner Full-Width');
  const rawImg =
    fields?.[`${slotKey}.0.image`]?.value ??
    fields?.[`${slotKey}.0.backgroundImage`]?.value ??
    fields?.[`${slotKey}.0.desktopImage`]?.value ??
    null;
  const mediaId =
    typeof rawImg === 'number' || (typeof rawImg === 'string' && rawImg.trim())
      ? String(rawImg).trim()
      : rawImg && typeof rawImg === 'object' && rawImg.id
        ? String(rawImg.id)
        : null;
  const directUrl =
    rawImg && typeof rawImg === 'object' && typeof rawImg.url === 'string'
      ? rawImg.url
      : readStr(fields, `${slotKey}.0.imageUrl`);

  return { slotKey, slotLabel, blockType, title, mediaId, directUrl };
}

export const CommunitySettingsLivePreview: React.FC = () => {
  const [fields] = useAllFormFields();
  const [resolvedMedia, setResolvedMedia] = useState<Record<string, string>>({});
  const inFlightRef = useRef<Set<string>>(new Set());

  const snapshot = useMemo(() => {
    const f = (fields || {}) as Record<string, any>;

    // Tab 1: Aviso, Bienvenida y WhatsApp
    const alertEnabled = readBool(f, 'alertBanner.enabled', false);
    const alertMessage = readStr(f, 'alertBanner.message');
    const alertCtaLabel = readStr(f, 'alertBanner.ctaLabel', 'Ver más');

    const welcomeBadge = readStr(
      f,
      'welcomeBanner.badge',
      'Portal Exclusivo para Profesionales de Turismo',
    );
    const welcomeSubtitle = readStr(f, 'welcomeBanner.subtitle');

    const waEnabled = readBool(f, 'whatsappChannel.enabled', true);
    const waTitle = readStr(
      f,
      'whatsappChannel.title',
      'Sumate al Canal Oficial de WhatsApp Trade',
    );
    const waDescription = readStr(f, 'whatsappChannel.description');
    const waButtonLabel = readStr(f, 'whatsappChannel.buttonLabel', 'Unirme por WhatsApp');
    const waUrl = readStr(f, 'whatsappChannel.whatsappUrl');

    // Tab 2: Estilos de Diseño
    const welcomeTheme = readStr(f, 'designStyles.welcomeTheme', 'azul-oscuro');
    const welcomeTitleColor = readStr(f, 'designStyles.welcomeTitleColor', 'blanco');
    const welcomeTextColor = readStr(f, 'designStyles.welcomeTextColor', 'blanco');
    const alertStyle = readStr(f, 'designStyles.alertStyle', 'gradiente');
    const alertTextColor = readStr(f, 'designStyles.alertTextColor', 'blanco');
    const whatsappStyle = readStr(f, 'designStyles.whatsappStyle', 'verde-gradiente');
    const whatsappTextColor = readStr(f, 'designStyles.whatsappTextColor', 'blanco');
    const cardStyle = readStr(f, 'designStyles.cardStyle', 'elevated');
    const accentColor = readStr(f, 'designStyles.accentColor', 'azul');
    const headingTextColor = readStr(f, 'designStyles.headingTextColor', 'grisOscuro');

    // Tab 3: 3 Espacios de Banners Publicitarios
    const banners = [
      extractBlockSummary(f, 'adBannerTop', 'Banner 1 (Superior)'),
      extractBlockSummary(f, 'adBannerMiddle', 'Banner 2 (Intermedio)'),
      extractBlockSummary(f, 'adBannerBottom', 'Banner 3 (Inferior)'),
    ].filter((b): b is NonNullable<typeof b> => Boolean(b));

    // Tab 4: Cajas de Herramientas
    const toolsCount = Number(f.dashboardToolsCards?.value ?? 0);
    const tools: Array<{
      title: string;
      badge: string;
      description: string;
      ctaLabel: string;
      isActive: boolean;
    }> = [];
    for (let i = 0; i < toolsCount; i++) {
      tools.push({
        title: readStr(f, `dashboardToolsCards.${i}.title`, `Herramienta ${i + 1}`),
        badge: readStr(f, `dashboardToolsCards.${i}.badge`),
        description: readStr(f, `dashboardToolsCards.${i}.description`),
        ctaLabel: readStr(f, `dashboardToolsCards.${i}.ctaLabel`, 'Abrir herramienta'),
        isActive: f[`dashboardToolsCards.${i}.isActive`]?.value !== false,
      });
    }

    return {
      alertEnabled,
      alertMessage,
      alertCtaLabel,
      welcomeBadge,
      welcomeSubtitle,
      waEnabled,
      waTitle,
      waDescription,
      waButtonLabel,
      waUrl,
      welcomeTheme,
      welcomeTitleColor,
      welcomeTextColor,
      alertStyle,
      alertTextColor,
      whatsappStyle,
      whatsappTextColor,
      cardStyle,
      accentColor,
      headingTextColor,
      banners,
      tools,
    };
  }, [fields]);

  // Resolver imágenes de banners desde Media cuando el editor selecciona un ID
  useEffect(() => {
    const idsToFetch = snapshot.banners
      .map((b) => b.mediaId)
      .filter(
        (id): id is string =>
          Boolean(id) && !resolvedMedia[id!] && !inFlightRef.current.has(id!),
      );
    if (idsToFetch.length === 0) return;

    let cancelled = false;
    idsToFetch.forEach((id) => inFlightRef.current.add(id));

    Promise.all(
      idsToFetch.map(async (id) => {
        try {
          const res = await fetch(`/api/media/${encodeURIComponent(id)}?depth=0`, {
            credentials: 'include',
          });
          if (!res.ok) return null;
          const m = await res.json();
          const url = m?.url || (m?.filename ? `/api/media/file/${m.filename}` : '');
          return url ? ([id, url] as const) : null;
        } catch {
          return null;
        } finally {
          inFlightRef.current.delete(id);
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, string> = {};
      for (const e of entries) {
        if (e) next[e[0]] = e[1];
      }
      if (Object.keys(next).length > 0) {
        setResolvedMedia((prev) => ({ ...prev, ...next }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [snapshot.banners, resolvedMedia]);

  const activeTools = snapshot.tools.filter((t) => t.isActive);
  const accentHex = snapshot.accentColor === 'verde' ? '#3cac59' : '#1b87c7';
  const headingHex = TEXT_HEX[snapshot.headingTextColor] || '#4d4e4f';
  const cardBg = snapshot.cardStyle === 'soft' ? '#f9f9f9' : '#ffffff';
  const cardBorder =
    snapshot.cardStyle === 'bordered' ? '2px solid #cbd5e1' : '1px solid #e2e8f0';

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
        backgroundColor: '#f9f9f9',
        fontFamily: 'Roboto, sans-serif',
      }}
    >
      {/* Barra superior */}
      <div
        style={{
          padding: '9px 14px',
          backgroundColor: '#4d4e4f',
          color: '#ffffff',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span>Vista Previa en Tiempo Real — Portal Privado Comunidad</span>
        <span style={{ opacity: 0.9 }}>
          {activeTools.length} herramientas · {snapshot.banners.length}/3 banners · Aviso{' '}
          {snapshot.alertEnabled ? 'ON' : 'OFF'} · WhatsApp {snapshot.waEnabled ? 'ON' : 'OFF'}
        </span>
      </div>

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* 1. Cintillo de Aviso Superior */}
        {snapshot.alertEnabled && snapshot.alertMessage ? (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: ALERT_THEME_BG[snapshot.alertStyle] || ALERT_THEME_BG.gradiente,
              color: TEXT_HEX[snapshot.alertTextColor] || '#ffffff',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span>📣 {snapshot.alertMessage}</span>
            {snapshot.alertCtaLabel ? (
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: 8,
                  backgroundColor: '#ffffff',
                  color: '#1b87c7',
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                {snapshot.alertCtaLabel}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* 2. Cabecera / Banner de Bienvenida */}
        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background:
              WELCOME_THEME_BG[snapshot.welcomeTheme] || WELCOME_THEME_BG['azul-oscuro'],
          }}
        >
          {snapshot.welcomeBadge ? (
            <span
              style={{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: TEXT_HEX[snapshot.welcomeTextColor] || '#ffffff',
                marginBottom: 6,
              }}
            >
              {snapshot.welcomeBadge}
            </span>
          ) : null}
          <div
            style={{
              fontFamily: '"Baloo Da 2", sans-serif',
              fontSize: 22,
              fontWeight: 800,
              color: TEXT_HEX[snapshot.welcomeTitleColor] || '#ffffff',
              lineHeight: 1.2,
            }}
          >
            Hola, Agente
          </div>
          {snapshot.welcomeSubtitle ? (
            <div
              style={{
                fontSize: 12,
                color: TEXT_HEX[snapshot.welcomeTextColor] || '#ffffff',
                opacity: 0.92,
                marginTop: 4,
                lineHeight: 1.45,
              }}
            >
              {snapshot.welcomeSubtitle}
            </div>
          ) : null}
        </div>

        {/* 3. Cajas de Herramientas */}
        <div>
          <div
            style={{
              fontFamily: '"Baloo Da 2", sans-serif',
              fontSize: 15,
              fontWeight: 800,
              color: headingHex,
              marginBottom: 8,
            }}
          >
            Cajas de Herramientas ({activeTools.length} activas)
          </div>
          {activeTools.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: 10,
              }}
            >
              {activeTools.map((tool, i) => (
                <div
                  key={`tool-prev-${i}`}
                  style={{
                    borderRadius: 12,
                    padding: 12,
                    backgroundColor: cardBg,
                    border: cardBorder,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    {tool.badge ? (
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 999,
                          backgroundColor: '#f9f9f9',
                          border: '1px solid #e2e8f0',
                          color: '#4d4e4f',
                          fontSize: 10,
                          fontWeight: 700,
                          marginBottom: 5,
                        }}
                      >
                        {tool.badge}
                      </span>
                    ) : null}
                    <div
                      style={{
                        fontFamily: '"Baloo Da 2", sans-serif',
                        fontSize: 13.5,
                        fontWeight: 800,
                        color: '#4d4e4f',
                        lineHeight: 1.25,
                      }}
                    >
                      {tool.title}
                    </div>
                    {tool.description ? (
                      <div
                        style={{
                          fontSize: 11,
                          color: '#4d4e4f',
                          opacity: 0.78,
                          marginTop: 4,
                          lineHeight: 1.4,
                        }}
                      >
                        {tool.description.slice(0, 90)}
                        {tool.description.length > 90 ? '…' : ''}
                      </div>
                    ) : null}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: accentHex }}>
                    {tool.ctaLabel} →
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                padding: 10,
                borderRadius: 10,
                backgroundColor: '#ffffff',
                border: '1px dashed #cbd5e1',
                fontSize: 11.5,
                color: '#4d4e4f',
              }}
            >
              No hay cajas de herramientas activas (se mostrarán las herramientas IA por defecto).
            </div>
          )}
        </div>

        {/* 4. Banners Publicitarios activos */}
        {snapshot.banners.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: 14,
                fontWeight: 800,
                color: headingHex,
              }}
            >
              Banners Publicitarios Configurados ({snapshot.banners.length}/3)
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 8,
              }}
            >
              {snapshot.banners.map((b) => {
                const imgUrl = b.directUrl || (b.mediaId ? resolvedMedia[b.mediaId] : '');
                return (
                  <div
                    key={b.slotKey}
                    style={{
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden',
                    }}
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={b.title}
                        style={{ width: '100%', height: 64, objectFit: 'cover', display: 'block' }}
                      />
                    ) : null}
                    <div style={{ padding: '8px 10px' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: accentHex }}>
                        {b.slotLabel}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#4d4e4f' }}>
                        {b.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 5. Canal de WhatsApp Trade */}
        {snapshot.waEnabled ? (
          <div
            style={{
              padding: 14,
              borderRadius: 14,
              background: WA_THEME_BG[snapshot.whatsappStyle] || WA_THEME_BG['verde-gradiente'],
              color: TEXT_HEX[snapshot.whatsappTextColor] || '#ffffff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ maxWidth: 480 }}>
              <div
                style={{
                  fontFamily: '"Baloo Da 2", sans-serif',
                  fontSize: 15,
                  fontWeight: 800,
                  lineHeight: 1.2,
                }}
              >
                {snapshot.waTitle}
              </div>
              {snapshot.waDescription ? (
                <div style={{ fontSize: 11.5, opacity: 0.9, marginTop: 3 }}>
                  {snapshot.waDescription.slice(0, 120)}
                  {snapshot.waDescription.length > 120 ? '…' : ''}
                </div>
              ) : null}
            </div>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                backgroundColor: '#ffffff',
                color: '#235831',
                fontSize: 11.5,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {snapshot.waButtonLabel}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
