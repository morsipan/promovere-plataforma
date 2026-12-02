'use client';

import React from 'react';
import { useFormFields } from '@payloadcms/ui';

const THEME_BG: Record<string, string> = {
  'azul-oscuro': 'linear-gradient(135deg, #2b3440, #1b87c7)',
  'gradiente-marca': 'linear-gradient(135deg, #1b87c7, #3cac59)',
  azul: '#1b87c7',
  verde: '#3cac59',
  grisOscuro: '#4d4e4f',
};

export const CommunitySettingsLivePreview: React.FC = () => {
  const data = useFormFields(([fields]) => {
    const alertEnabled = Boolean(fields['alertBanner.enabled']?.value);
    const alertMessage = String(fields['alertBanner.message']?.value ?? '');
    const welcomeBadge = String(
      fields['welcomeBanner.badge']?.value ?? 'Portal Exclusivo para Profesionales de Turismo',
    );
    const welcomeSubtitle = String(fields['welcomeBanner.subtitle']?.value ?? '');
    const welcomeTheme = String(fields['designStyles.welcomeTheme']?.value ?? 'azul-oscuro');

    const toolsCount = Number(fields.dashboardToolsCards?.value ?? 0);
    const tools: Array<{ title: string; badge: string; ctaLabel: string; isActive: boolean }> = [];
    for (let i = 0; i < toolsCount; i++) {
      tools.push({
        title: String(fields[`dashboardToolsCards.${i}.title`]?.value ?? `Herramienta ${i + 1}`),
        badge: String(fields[`dashboardToolsCards.${i}.badge`]?.value ?? ''),
        ctaLabel: String(fields[`dashboardToolsCards.${i}.ctaLabel`]?.value ?? 'Abrir'),
        isActive: fields[`dashboardToolsCards.${i}.isActive`]?.value !== false,
      });
    }

    return { alertEnabled, alertMessage, welcomeBadge, welcomeSubtitle, welcomeTheme, tools };
  });

  const activeTools = data.tools.filter((t) => t.isActive);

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
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>Vista Previa en Vivo — Portal Privado Comunidad</span>
        <span style={{ opacity: 0.85 }}>{activeTools.length} cajas de herramientas activas</span>
      </div>

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {data.alertEnabled && data.alertMessage && (
          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              background: 'linear-gradient(90deg, #3cac59, #1b87c7)',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            📣 {data.alertMessage}
          </div>
        )}

        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: THEME_BG[data.welcomeTheme] || THEME_BG['azul-oscuro'],
            color: '#ffffff',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 10,
              fontWeight: 700,
              backgroundColor: 'rgba(255,255,255,0.2)',
              marginBottom: 6,
            }}
          >
            {data.welcomeBadge}
          </span>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Bienvenido, Agente</div>
          {data.welcomeSubtitle && (
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>{data.welcomeSubtitle}</div>
          )}
        </div>

        {/* Cajas de herramientas editables */}
        {activeTools.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
            }}
          >
            {activeTools.map((tool, i) => (
              <div
                key={`tool-prev-${i}`}
                style={{
                  borderRadius: 12,
                  padding: 12,
                  background: 'linear-gradient(135deg, #4d4e4f, #1b87c7)',
                  color: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  {tool.badge && (
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 999,
                        backgroundColor: '#ffffff',
                        color: '#4d4e4f',
                        fontSize: 10,
                        fontWeight: 700,
                        marginBottom: 6,
                      }}
                    >
                      {tool.badge}
                    </span>
                  )}
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{tool.title}</div>
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    width: 'fit-content',
                    padding: '4px 10px',
                    borderRadius: 8,
                    backgroundColor: '#ffffff',
                    color: '#4d4e4f',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {tool.ctaLabel}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Muestra de tarjeta del Catálogo de Marcas (cero íconos/hovers verdes) */}
        <div
          style={{
            borderRadius: 12,
            padding: 12,
            backgroundColor: '#4d4e4f',
            color: '#ffffff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: 999,
                backgroundColor: '#ffffff',
                color: '#4d4e4f',
                fontSize: 10,
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              CATÁLOGO DE MARCAS · BADGE BLANCO
            </span>
            <div style={{ fontSize: 13, fontWeight: 800 }}>
              Íconos en blanco sobre foto y #4d4e4f en claro (sin verdes)
            </div>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#ffffff' }}>
            ✓ Representación Activa
          </span>
        </div>
      </div>
    </div>
  );
};
