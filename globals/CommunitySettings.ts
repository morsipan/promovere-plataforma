import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { FullWidthImageBlock } from '../collections/Pages/blocks/FullWidthImage'
import { ImpactBannerBlock } from '../collections/Pages/blocks/ImpactBanner'

export const CommunitySettings: GlobalConfig = {
  slug: 'community-settings',
  dbName: 'community_settings',
  label: 'Configuración Comunidad',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/comunidad', 'layout')
        } catch {}
        return doc
      },
    ],
  },
  admin: {
    group: 'Comunidad',
    description:
      'Configurá textos, estilos visuales de los elementos, aviso urgente, canal de WhatsApp y los 3 espacios de banners publicitarios del portal privado.',
    livePreview: {
      url: ({ req }) => {
        if (req?.headers) {
          const headers = req.headers as any
          const host =
            typeof headers.get === 'function'
              ? headers.get('x-forwarded-host') || headers.get('host')
              : headers['x-forwarded-host'] || headers['host']
          const proto =
            (typeof headers.get === 'function'
              ? headers.get('x-forwarded-proto')
              : headers['x-forwarded-proto']) || (host?.includes('localhost') ? 'http' : 'https')
          if (host) {
            return `${proto}://${host}/comunidad/dashboard`
          }
        }
        if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
          return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/comunidad/dashboard`
        }
        if (process.env.VERCEL_URL) {
          return `https://${process.env.VERCEL_URL}/comunidad/dashboard`
        }
        return '/comunidad/dashboard'
      },
      breakpoints: [
        { label: 'Mobile (375px)', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet (768px)', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop (1440px)', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // =====================================================================
        // TAB 1: Textos, Bienvenida y Canales
        // =====================================================================
        {
          label: 'Textos, Aviso y WhatsApp',
          fields: [
            {
              name: 'alertBanner',
              type: 'group',
              label: 'Aviso Urgente / Cintillo Superior',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Mostrar cintillo de aviso en la parte superior del Dashboard',
                  defaultValue: false,
                },
                {
                  name: 'message',
                  type: 'text',
                  label: 'Mensaje del Aviso',
                  admin: {
                    condition: (_, siblingData) => Boolean(siblingData?.enabled),
                    description: 'Ej: ¡Inscripciones abiertas para el Workshop Cono Sur 2026!',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'ctaLabel',
                      type: 'text',
                      label: 'Texto del Botón (Opcional)',
                      defaultValue: 'Ver más',
                      admin: {
                        width: '40%',
                        condition: (_, siblingData) => Boolean(siblingData?.enabled),
                      },
                    },
                    {
                      name: 'ctaUrl',
                      type: 'text',
                      label: 'Enlace del Botón (Opcional)',
                      admin: {
                        width: '60%',
                        condition: (_, siblingData) => Boolean(siblingData?.enabled),
                      },
                    },
                  ],
                },
              ],
            },
            {
              name: 'welcomeBanner',
              type: 'group',
              label: 'Banner de Bienvenida y Política B2B',
              fields: [
                {
                  name: 'badge',
                  type: 'text',
                  label: 'Etiqueta Superior (Badge)',
                  defaultValue: 'Portal Exclusivo para Profesionales de Turismo',
                },
                {
                  name: 'subtitle',
                  type: 'textarea',
                  label: 'Mensaje de Bienvenida',
                  defaultValue:
                    'Espacio exclusivo para Operadores Mayoristas y Agencias de Viajes. Aquí encontrarás el catálogo oficial de destinos representados, fichas técnicas, promociones vigentes y herramientas comerciales de apoyo.',
                },
                {
                  name: 'b2bPolicyTitle',
                  type: 'text',
                  label: 'Título de Política B2B',
                  defaultValue: 'Política de Seguridad B2B:',
                },
                {
                  name: 'b2bPolicyText',
                  type: 'textarea',
                  label: 'Texto de Política B2B / Confidencialidad',
                  defaultValue:
                    'Por normativas de confidencialidad del trade, este portal no publica tarifas ni precios confidenciales al público. Los materiales están destinados a soporte de ventas, formación y cotización directa con operadores habilitados.',
                },
                {
                  name: 'canvaGuideUrl',
                  type: 'text',
                  label: 'URL Opcional de Instructivo / Canva Externo',
                  admin: {
                    description:
                      'Opcional. Solo si se carga una URL aquí se mostrará un enlace complementario en el módulo de Banco de Piezas y Generador de Placas.',
                  },
                },
              ],
            },
            {
              name: 'whatsappChannel',
              type: 'group',
              label: 'Canal de WhatsApp Trade',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Mostrar banner del Canal de WhatsApp en el Dashboard',
                  defaultValue: true,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título del Banner',
                      defaultValue: 'Sumate al Canal Oficial de WhatsApp Trade',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'buttonLabel',
                      type: 'text',
                      label: 'Texto del Botón',
                      defaultValue: 'Unirme por WhatsApp',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Descripción del Canal',
                  defaultValue:
                    'Recibí alertas instantáneas de promociones, cupos de Fam Tours, lanzamientos hoteleros y novedades comerciales directo en tu teléfono.',
                },
                {
                  name: 'whatsappUrl',
                  type: 'text',
                  label: 'Enlace del Grupo / Canal / Chat de WhatsApp',
                  defaultValue: 'https://wa.me/5491100000000',
                  admin: {
                    description: 'Ej: https://whatsapp.com/channel/... o https://wa.me/54911...',
                  },
                },
              ],
            },
          ],
        },

        // =====================================================================
        // TAB 2: Estilos de Diseño del Portal
        // =====================================================================
        {
          label: 'Estilos de Diseño',
          fields: [
            {
              name: 'designStyles',
              type: 'group',
              label: 'Personalización Visual de los Elementos de Comunidad',
              admin: {
                description:
                  'Elegí los estilos oficiales para el Banner de Bienvenida, Aviso Superior, WhatsApp, Tarjetas y color de acento.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'welcomeTheme',
                      type: 'select',
                      enumName: 'enum_cs_welcome_theme',
                      label: 'Estilo del Banner de Bienvenida',
                      defaultValue: 'azul-oscuro',
                      options: [
                        { label: 'Azul Institucional Profundo (Default)', value: 'azul-oscuro' },
                        { label: 'Gradiente Marca (Azul a Verde)', value: 'gradiente-marca' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'alertStyle',
                      type: 'select',
                      enumName: 'enum_cs_alert_style',
                      label: 'Estilo del Cintillo de Aviso Superior',
                      defaultValue: 'gradiente',
                      options: [
                        { label: 'Gradiente Verde a Azul (Default)', value: 'gradiente' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'whatsappStyle',
                      type: 'select',
                      enumName: 'enum_cs_wa_style',
                      label: 'Estilo del Banner de WhatsApp',
                      defaultValue: 'verde-gradiente',
                      options: [
                        { label: 'Gradiente Verde a Azul (Default)', value: 'verde-gradiente' },
                        { label: 'Verde Corporativo Sólido (#3cac59)', value: 'verde' },
                        { label: 'Azul Brillante Sólido (#1b87c7)', value: 'azul' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                      ],
                      admin: { width: '33.3%' },
                    },
                    {
                      name: 'cardStyle',
                      type: 'select',
                      enumName: 'enum_cs_card_style',
                      label: 'Estilo de Tarjetas del Portal',
                      defaultValue: 'elevated',
                      options: [
                        { label: 'Elevadas con Sombra (Default)', value: 'elevated' },
                        { label: 'Borde Definido Minimalista', value: 'bordered' },
                        { label: 'Suave / Blanco Humo', value: 'soft' },
                      ],
                      admin: { width: '33.3%' },
                    },
                    {
                      name: 'accentColor',
                      type: 'select',
                      enumName: 'enum_cs_accent',
                      label: 'Color de Acento Principal (Botones y Tabs)',
                      defaultValue: 'azul',
                      options: [
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: { width: '33.3%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'welcomeTitleColor',
                      type: 'select',
                      enumName: 'enum_cs_wel_ttl',
                      label: 'Color del Título — Banner de Bienvenida',
                      defaultValue: 'blanco',
                      options: [
                        { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                        { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: {
                        width: '50%',
                        components: {
                          Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                        },
                      },
                    },
                    {
                      name: 'welcomeTextColor',
                      type: 'select',
                      enumName: 'enum_cs_wel_txt',
                      label: 'Color de Texto / Bajada — Banner de Bienvenida',
                      defaultValue: 'blanco',
                      options: [
                        { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                        { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: {
                        width: '50%',
                        components: {
                          Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                        },
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'alertTextColor',
                      type: 'select',
                      enumName: 'enum_cs_alr_txt',
                      label: 'Color de Texto — Cintillo de Aviso',
                      defaultValue: 'blanco',
                      options: [
                        { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                        { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: {
                        width: '33.3%',
                        components: {
                          Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                        },
                      },
                    },
                    {
                      name: 'whatsappTextColor',
                      type: 'select',
                      enumName: 'enum_cs_wa_txt',
                      label: 'Color de Título y Texto — Banner de WhatsApp',
                      defaultValue: 'blanco',
                      options: [
                        { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                        { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: {
                        width: '33.3%',
                        components: {
                          Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                        },
                      },
                    },
                    {
                      name: 'headingTextColor',
                      type: 'select',
                      enumName: 'enum_cs_hdg_txt',
                      label: 'Color de Títulos de Secciones del Portal',
                      defaultValue: 'grisOscuro',
                      options: [
                        { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                        { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                        { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                      ],
                      admin: {
                        width: '33.3%',
                        components: {
                          Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                        },
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // =====================================================================
        // TAB 3: Banners Publicitarios (Impacto Promovêre, Influencers y WhatsApp)
        // =====================================================================
        {
          label: 'Banners Publicitarios',
          fields: [
            {
              name: 'adBannerTop',
              type: 'blocks',
              label: 'Banner 1 (Superior — Banner de Impacto Promovêre / Distribuidores Oficiales)',
              maxRows: 1,
              blocks: [ImpactBannerBlock, FullWidthImageBlock],
              admin: { initCollapsed: true,
                description:
                  'Banner principal superior en formato Banner de Impacto (Promovêre — distribuidores oficiales).',
              },
            },
            {
              name: 'adBannerMiddle',
              type: 'blocks',
              label: 'Banner Intermedio (Influencers / Prensa)',
              maxRows: 1,
              blocks: [ImpactBannerBlock, FullWidthImageBlock],
              admin: { initCollapsed: true,
                description:
                  'Banner intermedio del dashboard (ej. postulación de influencers y prensa).',
              },
            },
            {
              name: 'adBannerBottom',
              type: 'blocks',
              label: 'Último Banner (Únicamente Banner de Impacto — Comunidad en WhatsApp)',
              maxRows: 1,
              blocks: [ImpactBannerBlock],
              admin: { initCollapsed: true,
                description:
                  'Banner final exclusivo en formato Banner de Impacto para sumarse a la Comunidad en WhatsApp (sin duplicados ni versión full-width).',
              },
            },
          ],
        },

        // =====================================================================
        // TAB 4: Herramientas Inteligentes y Herramientas Esenciales
        // =====================================================================
        {
          label: 'Herramientas del Panel',
          fields: [
            {
              name: 'dashboardToolsCards',
              type: 'array',
              label: 'Herramientas Inteligentes (Primer bloque del Dashboard)',
              labels: {
                singular: 'Herramienta Inteligente',
                plural: 'Herramientas Inteligentes',
              },
              admin: { initCollapsed: true,
                description:
                  'Tarjetas principales que aparecen en primer lugar junto al buscador en /comunidad/dashboard (Itinerarios IA, Copies para Redes, Banco de Piezas y Placas).',
              },
              defaultValue: [
                {
                  title: 'Generador de Itinerarios Inteligentes',
                  badge: 'Herramienta Inteligente IA',
                  description:
                    'Armá propuestas día por día con clima, datos técnicos, hotelería y tips de experto listas para enviar a tu pasajero.',
                  ctaLabel: 'Abrir Generador IA',
                  href: '/comunidad/dashboard/herramientas/itinerarios',
                  isActive: true,
                },
                {
                  title: 'Generador de Copies para Redes Sociales',
                  badge: 'Herramienta Inteligente IA',
                  description:
                    'Creá posteos creativos sin frases repetidas para Instagram, WhatsApp, LinkedIn o Facebook en un clic.',
                  ctaLabel: 'Abrir Copies para Redes',
                  href: '/comunidad/dashboard/herramientas/redes',
                  isActive: true,
                },
                {
                  title: 'Banco de Piezas y Generador de Placas',
                  badge: 'Estudio de Marketing B2B',
                  description:
                    'Descargá reels y placas oficiales listas en 1 clic o personalizá flyers con tu logo y colores propios sin salir del portal.',
                  ctaLabel: 'Abrir Piezas y Placas',
                  href: '/comunidad/dashboard/herramientas/piezas',
                  isActive: true,
                },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título de la Herramienta',
                      required: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'badge',
                      type: 'text',
                      label: 'Etiqueta Superior (Opcional — fondo blanco)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Descripción Breve',
                  admin: { rows: 2 },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'ctaLabel',
                      type: 'text',
                      label: 'Texto del Botón',
                      defaultValue: 'Abrir herramienta',
                      admin: { width: '35%' },
                    },
                    {
                      name: 'href',
                      type: 'text',
                      label: 'Ruta o Enlace (href)',
                      required: true,
                      admin: { width: '45%' },
                    },
                    {
                      name: 'isActive',
                      type: 'checkbox',
                      label: 'Activa / Visible',
                      defaultValue: true,
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'essentialToolsSection',
              type: 'group',
              label: 'Herramientas Esenciales (Accesos Externos — Segundo bloque)',
              admin: {
                description:
                  'Sección ubicada inmediatamente después de Herramientas Inteligentes con enlaces de consulta externa (abren en nueva pestaña).',
              },
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Mostrar sección "Herramientas Esenciales" en /comunidad/dashboard',
                  defaultValue: true,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título de la Sección',
                      defaultValue: 'Herramientas Esenciales',
                      admin: { width: '45%' },
                    },
                    {
                      name: 'subtitle',
                      type: 'text',
                      label: 'Subtítulo Breve',
                      defaultValue:
                        'Accesos directos a utilidades externas clave para tu operación diaria.',
                      admin: { width: '55%' },
                    },
                  ],
                },
                {
                  name: 'items',
                  dbName: 'cs_essential_tools',
                  type: 'array',
                  label: 'Listado de Herramientas Esenciales',
                  labels: {
                    singular: 'Herramienta Esencial',
                    plural: 'Herramientas Esenciales',
                  },
                  defaultValue: [
                    {
                      title: 'Información Migratoria y Pasaportes',
                      badge: 'Consulta Externa',
                      description:
                        'Consultá requisitos de visa, vigencia de pasaportes y documentación migratoria actualizada por nacionalidad y destino.',
                      ctaLabel: 'Abrir Passport Index',
                      url: 'https://www.passportindex.org/',
                      isActive: true,
                    },
                    {
                      title: 'Buscador y Seguimiento de Vuelos',
                      badge: 'Consulta Externa',
                      description:
                        'Verificá el estado de vuelos en tiempo real, horarios, demoras y rutas aéreas internacionales para asistir a tus pasajeros.',
                      ctaLabel: 'Abrir FlightAware',
                      url: 'https://es.flightaware.com/',
                      isActive: true,
                    },
                  ],
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'title',
                          type: 'text',
                          label: 'Título',
                          required: true,
                          admin: { width: '55%' },
                        },
                        {
                          name: 'badge',
                          type: 'text',
                          label: 'Etiqueta (Opcional)',
                          defaultValue: 'Consulta Externa',
                          admin: { width: '45%' },
                        },
                      ],
                    },
                    {
                      name: 'description',
                      type: 'textarea',
                      label: 'Descripción Breve',
                      admin: { rows: 2 },
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'ctaLabel',
                          type: 'text',
                          label: 'Texto del Botón',
                          defaultValue: 'Abrir enlace externo',
                          admin: { width: '35%' },
                        },
                        {
                          name: 'url',
                          type: 'text',
                          label: 'URL Externa (https://...)',
                          required: true,
                          admin: { width: '45%' },
                        },
                        {
                          name: 'isActive',
                          type: 'checkbox',
                          label: 'Activa / Visible',
                          defaultValue: true,
                          admin: { width: '20%' },
                        },
                      ],
                    },
                  ],
                  admin: { initCollapsed: true },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
