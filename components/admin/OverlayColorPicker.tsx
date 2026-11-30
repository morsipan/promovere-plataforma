'use client';

import React, { useState, useEffect } from 'react';
import { useField } from '@payloadcms/ui';
import { OVERLAY_COLORS, resolveOverlayColor } from '@/lib/overlay';

export const OverlayColorPicker: React.FC<{
  path?: string;
  field?: {
    name?: string;
    label?: string;
    defaultValue?: string;
    admin?: { description?: string };
    required?: boolean;
  };
}> = ({ path = '', field }) => {
  const { value, setValue, disabled } = useField<string>({ path });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentValue =
    typeof value === 'string' && value.trim() !== ''
      ? value
      : field?.defaultValue || 'antracita';

  const activeDef = resolveOverlayColor(currentValue);
  const labelText =
    typeof field?.label === 'string' ? field.label : 'Color del Overlay';

  return (
    <div
      suppressHydrationWarning
      style={{
        marginBottom: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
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

        {mounted && activeDef && (
          <span
            suppressHydrationWarning
            style={{
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(0,0,0,0.06)',
              color: '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: activeDef.hex,
                border: activeDef.border ? `1px solid ${activeDef.border}` : 'none',
                display: 'inline-block',
              }}
            />
            {activeDef.label}
          </span>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 0',
        }}
      >
        {OVERLAY_COLORS.map((opt) => {
          const isSelected = activeDef.key === opt.key;
          const isLight = opt.key === 'blancoHumo';

          return (
            <button
              key={opt.key}
              type="button"
              disabled={disabled}
              onClick={() => setValue(opt.key)}
              title={`${opt.label} (${opt.hex})`}
              style={{
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: opt.hex,
                border: opt.border
                  ? `1px solid ${opt.border}`
                  : '1px solid rgba(0,0,0,0.12)',
                cursor: disabled ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isSelected
                  ? '0 0 0 2px #ffffff, 0 0 0 4px #1b87c7'
                  : '0 1px 2px rgba(0,0,0,0.06)',
                transform: isSelected ? 'scale(1.06)' : 'scale(1)',
                transition: 'all 0.15s ease-in-out',
              }}
            >
              {isSelected && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={isLight ? '#4d4e4f' : '#ffffff'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {field?.admin?.description && (
        <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
          {field.admin.description}
        </p>
      )}
    </div>
  );
};

export default OverlayColorPicker;
