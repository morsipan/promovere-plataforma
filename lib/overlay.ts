import type { CSSProperties } from 'react';

export type OverlayColorKey = 'antracita' | 'negro' | 'azul' | 'verde' | 'blancoHumo';

export interface OverlayColorDef {
  key: OverlayColorKey;
  label: string;
  hex: string;
  rgb: [number, number, number];
  border?: string;
}

export const OVERLAY_COLORS: OverlayColorDef[] = [
  {
    key: 'antracita',
    label: 'Gris Antracita',
    hex: '#4d4e4f',
    rgb: [77, 78, 79],
  },
  {
    key: 'negro',
    label: 'Negro Suave',
    hex: '#000000',
    rgb: [0, 0, 0],
  },
  {
    key: 'azul',
    label: 'Azul Institucional',
    hex: '#1b87c7',
    rgb: [27, 135, 199],
  },
  {
    key: 'verde',
    label: 'Verde Corporativo',
    hex: '#3cac59',
    rgb: [60, 172, 89],
  },
  {
    key: 'blancoHumo',
    label: 'Blanco Humo',
    hex: '#f9f9f9',
    rgb: [249, 249, 249],
    border: '#cbd5e1',
  },
];

const OVERLAY_COLOR_MAP: Record<string, OverlayColorDef> = Object.fromEntries(
  OVERLAY_COLORS.map((c) => [c.key, c]),
);

const LEGACY_OPACITY_TO_PERCENT: Record<string, number> = {
  ninguna: 0,
  none: 0,
  sutil: 25,
  subtle: 25,
  media: 50,
  medium: 50,
  intensa: 75,
  strong: 75,
};

export const MAX_OVERLAY_INTENSITY = 95;
export const MIN_OVERLAY_INTENSITY = 0;

/**
 * Normaliza y acota la intensidad del overlay al rango [0, 95] (nunca 100%).
 * Si no se define un número explícito, convierte valores legacy ('ninguna'|'sutil'|'media'|'intensa').
 */
export function clampOverlayIntensity(
  rawIntensity: unknown,
  legacyOpacity?: string | null,
  defaultIntensity: number = 50,
): number {
  if (typeof rawIntensity === 'number' && Number.isFinite(rawIntensity)) {
    return Math.min(MAX_OVERLAY_INTENSITY, Math.max(MIN_OVERLAY_INTENSITY, Math.round(rawIntensity)));
  }

  if (typeof rawIntensity === 'string' && rawIntensity.trim() !== '') {
    const parsed = Number(rawIntensity);
    if (Number.isFinite(parsed)) {
      return Math.min(MAX_OVERLAY_INTENSITY, Math.max(MIN_OVERLAY_INTENSITY, Math.round(parsed)));
    }
  }

  if (typeof legacyOpacity === 'string') {
    const key = legacyOpacity.trim().toLowerCase();
    if (key in LEGACY_OPACITY_TO_PERCENT) {
      return LEGACY_OPACITY_TO_PERCENT[key];
    }
  }

  return Math.min(
    MAX_OVERLAY_INTENSITY,
    Math.max(MIN_OVERLAY_INTENSITY, Math.round(defaultIntensity)),
  );
}

export function resolveOverlayColor(
  rawColor?: string | null,
  defaultColor: OverlayColorKey = 'antracita',
): OverlayColorDef {
  if (typeof rawColor === 'string' && OVERLAY_COLOR_MAP[rawColor]) {
    return OVERLAY_COLOR_MAP[rawColor];
  }
  return OVERLAY_COLOR_MAP[defaultColor] || OVERLAY_COLORS[0];
}

export interface OverlayPresentation {
  intensity: number;
  color: OverlayColorDef;
  hasOverlay: boolean;
  className: string;
  style?: CSSProperties;
}

/**
 * Helper compartido para calcular la capa de overlay de un bloque/módulo individual.
 * - En 0: no renderiza overlay (hasOverlay = false).
 * - Entre 1 y 95: combina el color elegido del módulo con la opacidad exacta y pointer-events-none.
 */
export function resolveOverlayPresentation(params: {
  overlayColor?: string | null;
  overlayIntensity?: unknown;
  legacyOpacity?: string | null;
  defaultColor?: OverlayColorKey;
  defaultIntensity?: number;
}): OverlayPresentation {
  const intensity = clampOverlayIntensity(
    params.overlayIntensity,
    params.legacyOpacity,
    params.defaultIntensity ?? 50,
  );
  const color = resolveOverlayColor(params.overlayColor, params.defaultColor ?? 'antracita');

  if (intensity <= 0) {
    return {
      intensity: 0,
      color,
      hasOverlay: false,
      className: '',
      style: undefined,
    };
  }

  const [r, g, b] = color.rgb;
  const alpha = Number((intensity / 100).toFixed(2));

  return {
    intensity,
    color,
    hasOverlay: true,
    className: 'pointer-events-none',
    style: {
      backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})`,
    },
  };
}
