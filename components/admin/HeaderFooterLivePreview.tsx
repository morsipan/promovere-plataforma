'use client';

import React from 'react';
import { useFormFields } from '@payloadcms/ui';

export const HeaderLivePreview: React.FC = () => {
  const data = useFormFields(([fields]) => {
    const logoText = String(fields.logoText?.value ?? 'Promovêre');
    const tagline = String(fields.tagline?.value ?? 'Marketing Turístico');
    const ctaLabel = String(fields.ctaLabel?.value ?? 'Comunidad');

    const navCount = Number(fields.navItems?.value ?? 0);
    const navItems: string[] = [];
    for (let i = 0; i < navCount; i++) {
      const label = fields[`navItems.${i}.label`]?.value;
      if (label) navItems.push(String(label));
    }

    const commCount = Number(fields['communityNav.communityLinks']?.value ?? 0);
    const commItems: string[] = [];
    for (let i = 0; i < commCount; i++) {
      const label = fields[`communityNav.communityLinks.${i}.label`]?.value;
      if (label) commItems.push(String(label));
    }

    return { logoText, tagline, ctaLabel, navItems, commItems };
  });

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
        backgroundColor: '#ffffff',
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
        Vista Previa en Vivo — Header Principal y Menú Comunidad
      </div>
      <div
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          borderBottom: '1px solid #e4e4e7',
        }}
      >
        <div>
          <strong style={{ fontSize: 16, color: '#4d4e4f' }}>{data.logoText}</strong>
          <div style={{ fontSize: 11, color: '#71717a' }}>{data.tagline}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          {data.navItems.map((item, idx) => (
            <span key={`nav-prev-${idx}`} style={{ fontSize: 12, fontWeight: 600, color: '#4d4e4f' }}>
              {item}
            </span>
          ))}
          <span
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              backgroundColor: '#3cac59',
              color: '#ffffff',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {data.ctaLabel}
          </span>
        </div>
      </div>

      {data.commItems.length > 0 && (
        <div
          style={{
            padding: '10px 18px',
            backgroundColor: '#f9f9f9',
            fontSize: 11,
            color: '#4d4e4f',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <strong>Menú /comunidad:</strong>
          {data.commItems.map((c, idx) => (
            <span
              key={`comm-prev-${idx}`}
              style={{
                padding: '2px 8px',
                borderRadius: 999,
                backgroundColor: '#ffffff',
                border: '1px solid #e4e4e7',
                fontWeight: 600,
              }}
            >
              {c}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const FooterLivePreview: React.FC = () => {
  const data = useFormFields(([fields]) => {
    const brandDescription = String(fields.brandDescription?.value ?? '');
    const copyrightText = String(fields.copyrightText?.value ?? '');
    const colsCount = Number(fields.columns?.value ?? 0);
    const columns: string[] = [];
    for (let i = 0; i < colsCount; i++) {
      const title = fields[`columns.${i}.title`]?.value;
      if (title) columns.push(String(title));
    }
    return { brandDescription, copyrightText, columns };
  });

  return (
    <div
      style={{
        border: '1px solid #d4d4d8',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
      }}
    >
      <div
        style={{
          padding: '8px 14px',
          backgroundColor: '#1b87c7',
          color: '#ffffff',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        Vista Previa en Vivo — Footer Institucional
      </div>
      <div
        style={{
          padding: 20,
          backgroundColor: '#4d4e4f',
          color: '#ffffff',
          display: 'grid',
          gridTemplateColumns: '2fr 3fr',
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>Promovêre</div>
          <p style={{ margin: 0, fontSize: 12, opacity: 0.85, lineHeight: 1.5 }}>
            {data.brandDescription || 'Descripción institucional del footer.'}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {data.columns.map((col, idx) => (
            <div key={`fcol-${idx}`} style={{ minWidth: 110 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#3cac59' }}>{col}</div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>Enlaces configurados</div>
            </div>
          ))}
        </div>
      </div>
      {data.copyrightText && (
        <div
          style={{
            padding: '8px 20px',
            backgroundColor: '#3a3b3c',
            color: 'rgba(255,255,255,0.75)',
            fontSize: 11,
          }}
        >
          {data.copyrightText}
        </div>
      )}
    </div>
  );
};
