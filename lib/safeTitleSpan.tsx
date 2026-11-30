import React from 'react';

// ==============================================================================
// Parser seguro de etiquetas <span> para titulares del Hero Banner.
// Convierte <span style="color:#1b87c7">...</span> o <span class="text-[#3cac59]">...</span>
// en nodos React seguros sin usar dangerouslySetInnerHTML, restringido a la
// paleta corporativa de Promovêre y respetando la tipografía Baloo Da 2.
// ==============================================================================

const ALLOWED_BRAND_COLORS: Record<string, string> = {
  '#1b87c7': '#1b87c7', // Azul Brillante
  '#3cac59': '#3cac59', // Verde Corporativo
  '#4d4e4f': '#4d4e4f', // Gris Antracita
  '#f9f9f9': '#f9f9f9', // Blanco Humo
  '#ffffff': '#f9f9f9', // Alias seguro a Blanco Humo
  '#fff': '#f9f9f9',
};

function extractAllowedBrandColor(attrs: string): string | undefined {
  if (!attrs) return undefined;

  // 1. Buscar color en atributo style="...color: #xxxxxx..."
  const styleMatch = /style\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
  const styleVal = styleMatch ? styleMatch[1] ?? styleMatch[2] ?? '' : '';
  if (styleVal) {
    const colorMatch = /(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,6})\b/i.exec(styleVal);
    if (colorMatch) {
      const normalized = colorMatch[1].toLowerCase();
      if (ALLOWED_BRAND_COLORS[normalized]) {
        return ALLOWED_BRAND_COLORS[normalized];
      }
    }
  }

  // 2. Buscar clase Tailwind text-[#xxxxxx] en class="..." o className="..."
  const classMatch = /class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
  const classVal = classMatch ? classMatch[1] ?? classMatch[2] ?? '' : '';
  if (classVal) {
    const twColorMatch = /\btext-\[(#[0-9a-f]{3,6})\]/i.exec(classVal);
    if (twColorMatch) {
      const normalized = twColorMatch[1].toLowerCase();
      if (ALLOWED_BRAND_COLORS[normalized]) {
        return ALLOWED_BRAND_COLORS[normalized];
      }
    }
  }

  return undefined;
}

function stripUnsafeTags(raw: string): string {
  // Elimina cualquier bloque <script> o <style> con su contenido
  const withoutDangerousBlocks = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // Elimina cualquier etiqueta HTML residual que no haya sido parseada como <span>
  return withoutDangerousBlocks.replace(/<[^>]*>/g, '');
}

/**
 * Parsea de forma segura un texto de título que puede contener etiquetas <span>
 * con colores de la paleta corporativa, devolviendo nodos React seguros.
 * Si el texto es plano o las etiquetas están incompletas, renderiza texto limpio.
 */
export function renderSafeBrandTitle(text?: string | null): React.ReactNode {
  if (!text || typeof text !== 'string') return null;

  // Ruta rápida para texto plano sin etiquetas
  if (!text.includes('<')) {
    return text;
  }

  // Primero eliminar bloques peligrosos completos (<script>, <style>)
  const sanitizedInput = text
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  const spanRegex = /<span\b([^>]*)>([\s\S]*?)<\/span>/gi;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = spanRegex.exec(sanitizedInput)) !== null) {
    const [fullMatch, attrs = '', innerRaw = ''] = match;
    const startIdx = match.index;

    if (startIdx > lastIndex) {
      const plainBefore = stripUnsafeTags(sanitizedInput.slice(lastIndex, startIdx));
      if (plainBefore) {
        nodes.push(<React.Fragment key={`txt-${keyIdx++}`}>{plainBefore}</React.Fragment>);
      }
    }

    const safeInner = stripUnsafeTags(innerRaw);
    if (safeInner) {
      const brandColor = extractAllowedBrandColor(attrs);
      nodes.push(
        <span
          key={`span-${keyIdx++}`}
          className="font-heading"
          style={brandColor ? { color: brandColor } : undefined}
        >
          {safeInner}
        </span>,
      );
    }

    lastIndex = startIdx + fullMatch.length;
  }

  if (lastIndex < sanitizedInput.length) {
    const plainAfter = stripUnsafeTags(sanitizedInput.slice(lastIndex));
    if (plainAfter) {
      nodes.push(<React.Fragment key={`txt-${keyIdx++}`}>{plainAfter}</React.Fragment>);
    }
  }

  return nodes.length > 0 ? nodes : stripUnsafeTags(sanitizedInput);
}
