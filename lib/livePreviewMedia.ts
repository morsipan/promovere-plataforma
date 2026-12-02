// ==============================================================================
// Utilidades de rehidratación de medios para Payload CMS Live Preview.
// Evita que al editar un bloque en /admin las relaciones upload (ej. logos del
// carrusel de marcas en Red de Distribución) lleguen como IDs numéricos sin
// poblar y desaparezcan temporalmente en la vista previa en vivo.
// ==============================================================================

const MEDIA_FIELD_KEYS = new Set([
  'logo',
  'image',
  'mobileImage',
  'desktopImage',
  'backgroundImage',
  'backgroundVideo',
  'coverImage',
  'customIcon',
  'secondaryGraphic',
  'mediaFile',
  'logoImage',
  'logoTypeImage',
  'logoImageTransparent',
  'logoTypeImageTransparent',
  'avatar',
  'photo',
  'ogImage',
  'brandLogo',
  'heroImage',
  'thumbnail',
  'brochureOrKit',
]);

export interface PopulatedMediaLike {
  id: string | number;
  url?: string | null;
  filename?: string | null;
  alt?: string | null;
}

function isPopulatedMediaObject(val: unknown): val is PopulatedMediaLike {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const obj = val as Record<string, unknown>;
  const hasId = typeof obj.id === 'string' || typeof obj.id === 'number';
  const hasMediaSource =
    (typeof obj.url === 'string' && obj.url.trim().length > 0) ||
    (typeof obj.filename === 'string' && obj.filename.trim().length > 0);
  return hasId && hasMediaSource;
}

function isRawMediaId(val: unknown): val is string | number {
  if (typeof val === 'number' && Number.isFinite(val)) return true;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return (
      /^\d+$/.test(trimmed) ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)
    );
  }
  return false;
}

/**
 * Recorre recursivamente un documento de Payload y recolecta todos los objetos
 * Media poblados indexados por su ID.
 */
export function collectPopulatedMedia(
  node: unknown,
  target: Map<string, PopulatedMediaLike> = new Map(),
): Map<string, PopulatedMediaLike> {
  if (!node || typeof node !== 'object') return target;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectPopulatedMedia(item, target);
    }
    return target;
  }

  if (isPopulatedMediaObject(node)) {
    target.set(String(node.id), node);
  }

  for (const val of Object.values(node as Record<string, unknown>)) {
    if (val && typeof val === 'object') {
      collectPopulatedMedia(val, target);
    }
  }

  return target;
}

/**
 * Rehidrata campos upload/Media que hayan llegado como IDs crudos durante
 * Live Preview usando el mapa de medios conocidos, y registra cualquier ID
 * nuevo faltante para resolverlo vía `/api/media/:id`.
 */
export function rehydrateLivePreviewDoc<T>(
  liveDoc: T,
  initialDoc: unknown,
  mediaMap: Map<string, PopulatedMediaLike>,
): { doc: T; missingMediaIds: string[] } {
  const missingSet = new Set<string>();

  const walk = (node: unknown, parentKey?: string): unknown => {
    if (node === null || node === undefined) return node;

    if (parentKey && MEDIA_FIELD_KEYS.has(parentKey) && isRawMediaId(node)) {
      const idStr = String(node).trim();
      const found = mediaMap.get(idStr);
      if (found) return found;
      missingSet.add(idStr);
      return node;
    }

    if (Array.isArray(node)) {
      return node.map((item) => walk(item));
    }

    if (typeof node === 'object') {
      const obj = node as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj)) {
        out[k] = walk(v, k);
      }
      return out;
    }

    return node;
  };

  let hydrated = walk(liveDoc) as any;

  // Respaldo específico: si en un paquete parcial de Live Preview un bloque
  // `distribution` llega sin `brandCarousel` (undefined), conservar el arreglo
  // del bloque equivalente en initialDoc para no perder el carrete de marcas.
  if (
    hydrated &&
    Array.isArray(hydrated.layout) &&
    initialDoc &&
    typeof initialDoc === 'object' &&
    Array.isArray((initialDoc as any).layout)
  ) {
    const initialLayout = (initialDoc as any).layout as any[];
    hydrated = {
      ...hydrated,
      layout: hydrated.layout.map((block: any) => {
        if (!block || block.blockType !== 'distribution') return block;
        if (Array.isArray(block.brandCarousel)) return block;
        const match =
          initialLayout.find(
            (b) => b?.blockType === 'distribution' && b?.id && b.id === block.id,
          ) || initialLayout.find((b) => b?.blockType === 'distribution');
        if (match && Array.isArray(match.brandCarousel)) {
          return {
            ...block,
            brandCarousel: match.brandCarousel,
          };
        }
        return block;
      }),
    };
  }

  return {
    doc: hydrated as T,
    missingMediaIds: Array.from(missingSet),
  };
}
