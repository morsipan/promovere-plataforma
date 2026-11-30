// ==============================================================================
// Promovêre — Repositorio de Fondos Gráficos SVG (Secciones, Banners y Heroes)
// Archivos servidos desde /public/assets/SVG/bg/
// ==============================================================================

export type BgPresetCategory =
  | 'Líneas Curvas'
  | 'Ondas'
  | 'Brillos'
  | 'Partículas'
  | 'Mapa Mundial';

export interface BgPresetItem {
  id: string;
  label: string;
  category: BgPresetCategory;
  src: string;
  originalFile: string;
}

export const BG_PRESET_CATEGORIES: BgPresetCategory[] = [
  'Líneas Curvas',
  'Ondas',
  'Brillos',
  'Partículas',
  'Mapa Mundial',
];

export const BG_PRESETS: BgPresetItem[] = [
  {
    id: 'curve-line-2',
    label: 'Curve Line 2',
    category: 'Líneas Curvas',
    src: '/assets/SVG/bg/curve-line-2.svg',
    originalFile: 'Curve Line (2).svg',
  },
  {
    id: 'curve-line-3',
    label: 'Curve Line 3',
    category: 'Líneas Curvas',
    src: '/assets/SVG/bg/curve-line-3.svg',
    originalFile: 'Curve Line (3).svg',
  },
  {
    id: 'curve-line-5',
    label: 'Curve Line 5',
    category: 'Líneas Curvas',
    src: '/assets/SVG/bg/curve-line-5.svg',
    originalFile: 'Curve Line (5).svg',
  },
  {
    id: 'curve-line-6',
    label: 'Curve Line 6',
    category: 'Líneas Curvas',
    src: '/assets/SVG/bg/curve-line-6.svg',
    originalFile: 'Curve Line (6).svg',
  },
  {
    id: 'dash-wave',
    label: 'Dash Wave',
    category: 'Ondas',
    src: '/assets/SVG/bg/dash-wave.svg',
    originalFile: 'Dash Wave.svg',
  },
  {
    id: 'shiny-overlay-1',
    label: 'Shiny Overlay 1',
    category: 'Brillos',
    src: '/assets/SVG/bg/shiny-overlay-1.svg',
    originalFile: 'Shiny Overlay (1).svg',
  },
  {
    id: 'shiny-overlay-2',
    label: 'Shiny Overlay 2',
    category: 'Brillos',
    src: '/assets/SVG/bg/shiny-overlay-2.svg',
    originalFile: 'Shiny Overlay (2).svg',
  },
  {
    id: 'simple-shiny-2',
    label: 'Simple Shiny 2',
    category: 'Brillos',
    src: '/assets/SVG/bg/simple-shiny-2.svg',
    originalFile: 'Simple Shiny (2).svg',
  },
  {
    id: 'simple-shiny-3',
    label: 'Simple Shiny 3',
    category: 'Brillos',
    src: '/assets/SVG/bg/simple-shiny-3.svg',
    originalFile: 'Simple Shiny (3).svg',
  },
  {
    id: 'simple-shiny-5',
    label: 'Simple Shiny 5',
    category: 'Brillos',
    src: '/assets/SVG/bg/simple-shiny-5.svg',
    originalFile: 'Simple Shiny (5).svg',
  },
  {
    id: 'sprinkle',
    label: 'Sprinkle',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle.svg',
    originalFile: 'Sprinkle.svg',
  },
  {
    id: 'sprinkle-1',
    label: 'Sprinkle 1',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle-1.svg',
    originalFile: 'Sprinkle (1).svg',
  },
  {
    id: 'sprinkle-2',
    label: 'Sprinkle 2',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle-2.svg',
    originalFile: 'Sprinkle (2).svg',
  },
  {
    id: 'sprinkle-3',
    label: 'Sprinkle 3',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle-3.svg',
    originalFile: 'Sprinkle (3).svg',
  },
  {
    id: 'sprinkle-4',
    label: 'Sprinkle 4',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle-4.svg',
    originalFile: 'Sprinkle (4).svg',
  },
  {
    id: 'sprinkle-5',
    label: 'Sprinkle 5',
    category: 'Partículas',
    src: '/assets/SVG/bg/sprinkle-5.svg',
    originalFile: 'Sprinkle (5).svg',
  },
  {
    id: 'world-map',
    label: 'World Map',
    category: 'Mapa Mundial',
    src: '/assets/SVG/bg/world-map.svg',
    originalFile: 'World Map.svg',
  },
  {
    id: 'world-map-1',
    label: 'World Map 1',
    category: 'Mapa Mundial',
    src: '/assets/SVG/bg/world-map-1.svg',
    originalFile: 'World Map (1).svg',
  },
];

const BG_PRESET_MAP: Record<string, BgPresetItem> = Object.fromEntries(
  BG_PRESETS.map((preset) => [preset.id, preset]),
);

/**
 * Resuelve la URL pública del fondo SVG predefinido a partir de su ID (o ruta directa).
 */
export function getBgPresetUrl(presetId?: string | null): string {
  if (!presetId || typeof presetId !== 'string') return '';
  const trimmed = presetId.trim();
  if (!trimmed || trimmed === 'none') return '';
  if (BG_PRESET_MAP[trimmed]) return BG_PRESET_MAP[trimmed].src;
  if (trimmed.startsWith('/assets/SVG/bg/')) return trimmed;
  return '';
}

export function getBgPresetById(presetId?: string | null): BgPresetItem | null {
  if (!presetId || typeof presetId !== 'string') return null;
  return BG_PRESET_MAP[presetId.trim()] || null;
}
