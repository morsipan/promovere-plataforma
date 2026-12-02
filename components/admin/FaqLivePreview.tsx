'use client';

import React, { useState } from 'react';
import { useFormFields } from '@payloadcms/ui';

const BG_MAP: Record<string, string> = {
  blancoHumo: '#f9f9f9',
  blanco: '#ffffff',
  grisOscuro: '#4d4e4f',
  azul: '#1b87c7',
  verde: '#3cac59',
};

export const FaqLivePreview: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useFormFields(([fields]) => {
    const enabled = fields.enabled?.value !== false;
    const title = String(fields.title?.value ?? 'Preguntas Frecuentes');
    const subtitle = String(fields.subtitle?.value ?? '');
    const bgKey = String(fields['appearance.backgroundColor']?.value ?? 'blancoHumo');
    const theme = String(fields['appearance.theme']?.value ?? 'light');
    const overlayIntensity = Number(fields['appearance.overlayIntensity']?.value ?? 0);

    const count = Number(fields.items?.value ?? 0);
    const items: Array<{ question: string; answer: string }> = [];
    for (let i = 0; i < count; i++) {
      items.push({
        question: String(fields[`items.${i}.question`]?.value ?? `Pregunta ${i + 1}`),
        answer: String(fields[`items.${i}.answer`]?.value ?? ''),
      });
    }

    return { enabled, title, subtitle, bgKey, theme, overlayIntensity, items };
  });

  const isDark = data.theme === 'dark' || ['grisOscuro', 'azul', 'verde'].includes(data.bgKey);
  const bgHex = BG_MAP[data.bgKey] || '#f9f9f9';

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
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
        }}
      >
        <span>Vista Previa en Vivo — FAQs (Layout 1/3 + 2/3)</span>
        <span style={{ opacity: 0.85 }}>
          {data.enabled ? 'Visible' : 'Oculta'} · {data.items.length} preguntas · Overlay{' '}
          {data.overlayIntensity}%
        </span>
      </div>

      <div
        style={{
          backgroundColor: bgHex,
          color: isDark ? '#ffffff' : '#4d4e4f',
          padding: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 20,
          opacity: data.enabled ? 1 : 0.45,
        }}
      >
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: 22, fontWeight: 800 }}>{data.title}</h3>
          {data.subtitle && (
            <p style={{ margin: 0, fontSize: 13, opacity: 0.82, lineHeight: 1.5 }}>
              {data.subtitle}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {data.items.length === 0 ? (
            <div style={{ fontSize: 12, opacity: 0.7 }}>Agregá preguntas para ver el acordeón.</div>
          ) : (
            data.items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={`faq-prev-${idx}`}
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#4d4e4f',
                    borderRadius: 12,
                    border: '1px solid #e4e4e7',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 14px',
                      background: 'transparent',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: 13,
                      color: '#4d4e4f',
                      display: 'flex',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{item.question}</span>
                    <span>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && item.answer && (
                    <div
                      style={{
                        padding: '0 14px 12px 14px',
                        fontSize: 12,
                        color: '#52525b',
                        lineHeight: 1.5,
                      }}
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
