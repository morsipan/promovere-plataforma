'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useField } from '@payloadcms/ui';
import {
  BG_PRESETS,
  BG_PRESET_CATEGORIES,
  getBgPresetById,
  type BgPresetCategory,
} from '@/lib/bgPresets';

export const BgPresetPicker: React.FC<{
  path?: string;
  field?: {
    name?: string;
    label?: string;
    admin?: { description?: string };
    required?: boolean;
  };
}> = ({ path = '', field }) => {
  const { value, setValue, disabled } = useField<string>({ path });
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'Todas' | BgPresetCategory>('Todas');

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentValue = typeof value === 'string' ? value : '';
  const activePreset = useMemo(() => getBgPresetById(currentValue), [currentValue]);
  const labelText =
    typeof field?.label === 'string'
      ? field.label
      : 'Repositorio de Fondos Gráficos SVG';

  const visiblePresets = useMemo(() => {
    if (activeCategory === 'Todas') return BG_PRESETS;
    return BG_PRESETS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div
      suppressHydrationWarning
      style={{
        marginBottom: '20px',
        padding: '14px 16px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        backgroundColor: '#f9f9f9',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* Cabecera: Etiqueta + Estado seleccionado */}
      <div
        suppressHydrationWarning
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <label
          style={{
            fontSize: '13px',
            fontWeight: 700,
            color: '#4d4e4f',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            margin: 0,
          }}
        >
          <span>{labelText}</span>
          {field?.required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>

        {mounted && activePreset ? (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(27, 135, 199, 0.12)',
                color: '#1b87c7',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: '#3cac59',
                  display: 'inline-block',
                }}
              />
              {activePreset.label}
            </span>
            {!disabled && (
              <button
                type="button"
                onClick={() => setValue('')}
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '3px 9px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#4d4e4f',
                  cursor: 'pointer',
                }}
              >
                Quitar
              </button>
            )}
          </div>
        ) : mounted ? (
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#64748b',
            }}
          >
            Sin fondo gráfico seleccionado
          </span>
        ) : null}
      </div>

      {/* Filtros rápidos por categoría */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        {(['Todas', ...BG_PRESET_CATEGORIES] as const).map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: '9999px',
                border: isActive ? '1px solid #1b87c7' : '1px solid #cbd5e1',
                backgroundColor: isActive ? '#1b87c7' : '#ffffff',
                color: isActive ? '#ffffff' : '#4d4e4f',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Grilla gráfica de miniaturas SVG */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(126px, 1fr))',
          gap: '10px',
          maxHeight: '290px',
          overflowY: 'auto',
          padding: '4px 2px',
        }}
      >
        {/* Tarjeta "Ninguno" para limpiar fácilmente */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setValue('')}
          title="Sin fondo gráfico (usa color sólido o foto subida)"
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '4px',
            borderRadius: '10px',
            border: !currentValue ? '2px solid #1b87c7' : '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            cursor: disabled ? 'not-allowed' : 'pointer',
            textAlign: 'left',
            boxShadow: !currentValue
              ? '0 0 0 2px rgba(27, 135, 199, 0.2)'
              : '0 1px 2px rgba(0,0,0,0.04)',
            transition: 'all 0.15s ease',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: '6px',
              backgroundImage:
                'repeating-conic-gradient(#e2e8f0 0% 25%, #ffffff 0% 50%)',
              backgroundSize: '12px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
              fontSize: '11px',
              fontWeight: 700,
              marginBottom: '5px',
            }}
          >
            Ninguno
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#4d4e4f',
              padding: '0 4px 2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '100%',
            }}
          >
            Sin fondo SVG
          </span>
        </button>

        {visiblePresets.map((preset) => {
          const isSelected = currentValue === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              onClick={() => setValue(preset.id)}
              title={`${preset.label} (${preset.category})`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: '4px',
                borderRadius: '10px',
                border: isSelected ? '2px solid #1b87c7' : '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                cursor: disabled ? 'not-allowed' : 'pointer',
                textAlign: 'left',
                boxShadow: isSelected
                  ? '0 0 0 2px rgba(27, 135, 199, 0.22)'
                  : '0 1px 2px rgba(0,0,0,0.04)',
                transition: 'all 0.15s ease',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  backgroundColor: '#4d4e4f',
                  marginBottom: '5px',
                }}
              >
                <img
                  src={preset.src}
                  alt={preset.label}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {isSelected && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '9999px',
                      backgroundColor: '#3cac59',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                    }}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: isSelected ? 700 : 600,
                  color: isSelected ? '#1b87c7' : '#4d4e4f',
                  padding: '0 4px 2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: '100%',
                }}
              >
                {preset.label}
              </span>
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

export default BgPresetPicker;
