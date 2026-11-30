'use client';

import React, { useState, useEffect } from 'react';
import { useField } from '@payloadcms/ui';
import { MAX_OVERLAY_INTENSITY, MIN_OVERLAY_INTENSITY } from '@/lib/overlay';

export const OverlayIntensitySlider: React.FC<{
  path?: string;
  field?: {
    name?: string;
    label?: string;
    defaultValue?: number;
    admin?: { description?: string };
    required?: boolean;
  };
}> = ({ path = '', field }) => {
  const { value, setValue, disabled } = useField<number>({ path });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fallbackDefault =
    typeof field?.defaultValue === 'number' && Number.isFinite(field.defaultValue)
      ? field.defaultValue
      : 50;

  const numericValue =
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(MAX_OVERLAY_INTENSITY, Math.max(MIN_OVERLAY_INTENSITY, Math.round(value)))
      : fallbackDefault;

  const labelText =
    typeof field?.label === 'string'
      ? field.label
      : 'Intensidad del Overlay (0% a 95%)';

  const handleChange = (nextRaw: number) => {
    const clamped = Math.min(
      MAX_OVERLAY_INTENSITY,
      Math.max(MIN_OVERLAY_INTENSITY, Math.round(nextRaw)),
    );
    setValue(clamped);
  };

  return (
    <div
      suppressHydrationWarning
      style={{
        marginBottom: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div
        suppressHydrationWarning
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <label
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            margin: 0,
          }}
        >
          <span>{labelText}</span>
          {field?.required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>

        {mounted && (
          <span
            suppressHydrationWarning
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 10px',
              borderRadius: '9999px',
              backgroundColor:
                numericValue === 0 ? 'rgba(100,116,139,0.12)' : 'rgba(27,135,199,0.12)',
              color: numericValue === 0 ? '#4d4e4f' : '#1b87c7',
            }}
          >
            {numericValue === 0 ? '0% (Sin overlay)' : `${numericValue}%`}
          </span>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '6px 10px',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#ffffff',
        }}
      >
        <input
          type="range"
          min={MIN_OVERLAY_INTENSITY}
          max={MAX_OVERLAY_INTENSITY}
          step={5}
          disabled={disabled}
          value={numericValue}
          onChange={(e) => handleChange(Number(e.target.value))}
          aria-label={labelText}
          style={{
            flex: 1,
            accentColor: '#1b87c7',
            cursor: disabled ? 'not-allowed' : 'pointer',
            height: '6px',
          }}
        />
        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#4d4e4f',
            minWidth: '38px',
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {numericValue}%
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '10px',
          fontWeight: 600,
          color: '#64748b',
          padding: '0 2px',
        }}
      >
        <span>0%</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>95% máx.</span>
      </div>

      {field?.admin?.description && (
        <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
          {field.admin.description}
        </p>
      )}
    </div>
  );
};

export default OverlayIntensitySlider;
