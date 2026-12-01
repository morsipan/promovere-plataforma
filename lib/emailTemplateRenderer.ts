/**
 * Promovêre CRM — Renderizador HTML Responsive de Plantillas de Correo (Gmail / Outlook)
 *
 * Módulo puro (compatible con Cliente para Vista Previa en /admin y Servidor para Gmail API).
 * Paleta institucional: #4d4e4f (Antracita), #3cac59 (Verde), #1b87c7 (Azul), #f9f9f9 (Blanco Humo), #ffffff.
 */

export interface EmailMergeVarDef {
  token: string
  key: string
  description: string
  sample: string
}

export const EMAIL_MERGE_VARIABLES: EmailMergeVarDef[] = [
  { token: '{{nombre}}', key: 'nombre', description: 'Nombre del agente', sample: 'Daniela' },
  { token: '{{apellido}}', key: 'apellido', description: 'Apellido del agente', sample: 'Gómez' },
  {
    token: '{{nombre_completo}}',
    key: 'nombre_completo',
    description: 'Nombre y apellido completo',
    sample: 'Daniela Gómez',
  },
  { token: '{{agencia}}', key: 'agencia', description: 'Empresa o agencia', sample: 'Viajes del Sur' },
  { token: '{{rol}}', key: 'rol', description: 'Perfil (Mayorista / Minorista)', sample: 'Agencia Minorista' },
  { token: '{{pais}}', key: 'pais', description: 'País de operación', sample: 'Argentina' },
  {
    token: '{{intereses}}',
    key: 'intereses',
    description: 'Intereses seleccionados',
    sample: 'Caribe / México, Turismo de Lujo',
  },
  {
    token: '{{cta_url}}',
    key: 'cta_url',
    description: 'URL dinámica del botón (ej. token activación)',
    sample: 'https://promovere.com.ar/activar-cuenta?token=ejemplo',
  },
  {
    token: '{{titulo_item}}',
    key: 'titulo_item',
    description: 'Título de promoción o evento (difusión)',
    sample: 'Semana Especial Caribe Mexicano para el Trade',
  },
  {
    token: '{{detalle_item}}',
    key: 'detalle_item',
    description: 'Detalle comercial del ítem promocionado',
    sample:
      'Accedé a los nuevos kits de redes sociales, capacitaciones en vivo y materiales exclusivos de nuestras marcas representadas.',
  },
]

export interface EmailTemplateVariables {
  nombre?: string | null
  apellido?: string | null
  nombreCompleto?: string | null
  agencia?: string | null
  email?: string | null
  rol?: string | null
  pais?: string | null
  intereses?: string | null
  ctaUrl?: string | null
  tituloItem?: string | null
  detalleItem?: string | null
}

export interface StructuredEmailTemplate {
  code?: string | null
  name?: string | null
  subject?: string | null
  preheader?: string | null
  eyebrow?: string | null
  heading?: string | null
  bodyContent?: string | null
  highlightBox?: string | null
  ctaLabel?: string | null
  ctaDefaultUrl?: string | null
  ctaColor?: 'verde' | 'azul' | string | null
  footerNote?: string | null
  htmlBody?: string | null
}

export const SAMPLE_EMAIL_VARS: EmailTemplateVariables = {
  nombre: 'Daniela',
  apellido: 'Gómez',
  nombreCompleto: 'Daniela Gómez',
  agencia: 'Viajes del Sur',
  email: 'daniela@viajesdelsur.com.ar',
  rol: 'Agencia Minorista',
  pais: 'Argentina',
  intereses: 'Caribe / México, Turismo de Lujo',
  ctaUrl: 'https://promovere.com.ar/comunidad/dashboard',
  tituloItem: 'Semana Especial Caribe Mexicano para el Trade',
  detalleItem:
    'Accedé a los nuevos kits de redes sociales, capacitaciones en vivo y materiales comerciales exclusivos de nuestras marcas representadas.',
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function interpolateEmailVars(
  template: string,
  vars: EmailTemplateVariables
): string {
  const firstName = (vars.nombre || '').trim()
  const lastName = (vars.apellido || '').trim()
  const fullName =
    (vars.nombreCompleto || [firstName, lastName].filter(Boolean).join(' ')).trim() ||
    'colega'

  const map: Record<string, string> = {
    nombre: firstName || fullName,
    apellido: lastName,
    nombre_completo: fullName,
    agencia: (vars.agencia || 'tu agencia').trim(),
    empresa: (vars.agencia || 'tu agencia').trim(),
    email: (vars.email || '').trim(),
    rol: (vars.rol || 'Profesional del Trade').trim(),
    pais: (vars.pais || 'Latinoamérica').trim(),
    intereses: (vars.intereses || 'Destinos internacionales').trim(),
    cta_url: (vars.ctaUrl || '').trim(),
    titulo_item: (vars.tituloItem || 'Novedades Comerciales Promovêre').trim(),
    detalle_item: (vars.detalleItem || '').trim(),
  }

  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, rawKey: string) => {
    const key = rawKey.toLowerCase()
    return key in map ? map[key] : ''
  })
}

function renderParagraphsHtml(text: string): string {
  if (!text.trim()) return ''
  return text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const safe = escapeHtml(block).replace(/\n/g, '<br/>')
      return `<p style="margin:0 0 14px 0;font-family:Roboto,Arial,sans-serif;font-size:15px;line-height:1.65;color:#4d4e4f;">${safe}</p>`
    })
    .join('\n')
}

function renderHighlightBoxHtml(text: string): string {
  if (!text.trim()) return ''
  const lines = text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length === 0) return ''

  const itemsHtml = lines
    .map((line) => {
      if (line.startsWith('•') || line.startsWith('-')) {
        const clean = escapeHtml(line.replace(/^[•-]\s*/, ''))
        return `<li style="margin:0 0 6px 0;font-size:14px;line-height:1.55;color:#4d4e4f;">${clean}</li>`
      }
      return `<p style="margin:0 0 8px 0;font-size:14px;font-weight:700;color:#4d4e4f;">${escapeHtml(line)}</p>`
    })
    .join('\n')

  const hasBullets = lines.some((l) => l.startsWith('•') || l.startsWith('-'))
  const content = hasBullets
    ? itemsHtml.replace(
        /(<li[\s\S]*<\/li>)/,
        '<ul style="margin:6px 0 0 0;padding-left:20px;">$1</ul>'
      )
    : itemsHtml

  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:18px 0;background-color:#f9f9f9;border-left:4px solid #1b87c7;border-radius:10px;">
      <tr>
        <td style="padding:16px 20px;font-family:Roboto,Arial,sans-serif;">
          ${content}
        </td>
      </tr>
    </table>
  `
}

function resolveAbsoluteUrl(rawUrl: string, baseSiteUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return baseSiteUrl
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) return trimmed
  const cleanBase = baseSiteUrl.replace(/\/$/, '')
  return `${cleanBase}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}

export function buildStructuredEmailHtml(
  template: StructuredEmailTemplate,
  vars: EmailTemplateVariables,
  baseSiteUrl = 'https://promovere.com.ar'
): string {
  // Si existe htmlBody personalizado y NO hay bodyContent estructurado, renderizar htmlBody legacy
  if (template.htmlBody?.trim() && !template.bodyContent?.trim()) {
    return interpolateEmailVars(template.htmlBody, vars)
  }

  const preheader = escapeHtml(
    interpolateEmailVars(template.preheader || template.heading || '', vars)
  )
  const eyebrow = escapeHtml(
    interpolateEmailVars(
      template.eyebrow || 'COMUNIDAD PROMOVÊRE • ACCESO EXCLUSIVO TRADE',
      vars
    )
  )
  const heading = escapeHtml(
    interpolateEmailVars(template.heading || template.subject || 'Comunidad Promovêre', vars)
  )
  const bodyHtml = renderParagraphsHtml(
    interpolateEmailVars(template.bodyContent || '', vars)
  )
  const highlightHtml = template.highlightBox
    ? renderHighlightBoxHtml(interpolateEmailVars(template.highlightBox, vars))
    : ''

  const ctaLabel = escapeHtml(
    interpolateEmailVars(template.ctaLabel || 'Ingresar a Comunidad Promovêre', vars)
  )
  const rawCtaUrl =
    (vars.ctaUrl && vars.ctaUrl.trim()) ||
    interpolateEmailVars(template.ctaDefaultUrl || '/comunidad/dashboard', vars)
  const ctaUrl = escapeHtml(resolveAbsoluteUrl(rawCtaUrl, baseSiteUrl))
  const ctaBg = template.ctaColor === 'azul' ? '#1b87c7' : '#3cac59'

  const footerNote = escapeHtml(
    interpolateEmailVars(
      template.footerNote ||
        'Equipo Promovêre — Representación Comercial & Marketing Turístico',
      vars
    )
  )

  const cleanBase = baseSiteUrl.replace(/\/$/, '')
  const legalUrl = `${cleanBase}/terminos-y-condiciones`

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${heading}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f9f9f9;font-family:Roboto,Arial,sans-serif;color:#4d4e4f;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f9f9f9;padding:28px 12px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
            <!-- Encabezado Institucional Promovêre -->
            <tr>
              <td style="background-color:#4d4e4f;background-image:linear-gradient(135deg,#4d4e4f 0%,#1b87c7 62%,#3cac59 100%);padding:26px 28px;color:#ffffff;">
                <div style="font-family:Roboto,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:#e5f5ec;margin-bottom:8px;">
                  ${eyebrow}
                </div>
                <h1 style="margin:0;font-family:'Baloo Da 2',Roboto,Arial,sans-serif;font-size:24px;line-height:1.25;font-weight:700;color:#ffffff;">
                  ${heading}
                </h1>
              </td>
            </tr>

            <!-- Cuerpo del Correo -->
            <tr>
              <td style="padding:28px 28px 20px 28px;">
                ${bodyHtml}
                ${highlightHtml}

                <!-- Botón CTA Principal -->
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:24px 0 8px 0;">
                  <tr>
                    <td align="center">
                      <a href="${ctaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:${ctaBg};color:#ffffff;font-family:Roboto,Arial,sans-serif;font-size:15px;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:12px;">
                        ${ctaLabel}
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:22px 0 0 0;padding-top:16px;border-top:1px solid #f0f0f0;font-family:Roboto,Arial,sans-serif;font-size:13.5px;font-weight:600;color:#4d4e4f;">
                  ${footerNote}
                </p>
              </td>
            </tr>

            <!-- Pie Legal con opción de baja -->
            <tr>
              <td style="background-color:#f9f9f9;border-top:1px solid #e5e7eb;padding:18px 28px;font-family:Roboto,Arial,sans-serif;font-size:11.5px;line-height:1.6;color:#6b7280;text-align:center;">
                <p style="margin:0 0 6px 0;">
                  Promovêre · Representación Comercial y Marketing Turístico B2B · Buenos Aires, Argentina
                </p>
                <p style="margin:0;">
                  <a href="${cleanBase}" style="color:#1b87c7;text-decoration:none;">promovere.com.ar</a>
                  &nbsp;·&nbsp;
                  <a href="${legalUrl}" style="color:#1b87c7;text-decoration:none;">Términos y Política de Privacidad</a>
                  &nbsp;·&nbsp;
                  <a href="mailto:marketing@promovere.com.ar?subject=Desuscribirse" style="color:#6b7280;text-decoration:underline;">Desuscribirse</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export function buildStructuredEmailPlainText(
  template: StructuredEmailTemplate,
  vars: EmailTemplateVariables,
  baseSiteUrl = 'https://promovere.com.ar'
): string {
  const heading = interpolateEmailVars(template.heading || template.subject || '', vars)
  const body = interpolateEmailVars(template.bodyContent || '', vars)
  const highlight = template.highlightBox
    ? `\n\n${interpolateEmailVars(template.highlightBox, vars)}`
    : ''
  const rawCtaUrl =
    (vars.ctaUrl && vars.ctaUrl.trim()) ||
    interpolateEmailVars(template.ctaDefaultUrl || '/comunidad/dashboard', vars)
  const ctaUrl = resolveAbsoluteUrl(rawCtaUrl, baseSiteUrl)
  const ctaLabel = interpolateEmailVars(template.ctaLabel || 'Ingresar', vars)
  const footerNote = interpolateEmailVars(
    template.footerNote || 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
    vars
  )

  return `${heading}\n\n${body}${highlight}\n\n${ctaLabel}: ${ctaUrl}\n\n${footerNote}\nDesuscribirse: marketing@promovere.com.ar`
}
