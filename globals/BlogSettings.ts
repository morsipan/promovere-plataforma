import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

const MOBILE_BANNER_UPLOAD_SPEC =
  'Recomendado: 768 × 320 px a 1080 × 450 px en WebP o JPG (≤ 200 KB). Evitá subir GIFs o piezas pensadas solo para escritorio sin adaptar (pierden legibilidad o se recortan en celular). Priorizá encuadre limpio y texto legible en pantalla chica. Si se deja vacío, el sistema usa la imagen principal como respaldo automático.'

const MOBILE_BANNER_URL_SPEC =
  'Respaldo opcional por URL (WebP/JPG liviano, evitar GIFs). Si se omite, se utiliza la imagen principal de escritorio.'

const isInternalTeam = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

const HEADER_BG_HEX_OPTIONS = [
  { label: 'Blanco Humo (#f9f9f9)', value: '#f9f9f9' },
  { label: 'Blanco Puro (#ffffff)', value: '#ffffff' },
  { label: 'Gris Antracita (#4d4e4f)', value: '#4d4e4f' },
  { label: 'Azul Brillante (#1b87c7)', value: '#1b87c7' },
  { label: 'Verde Corporativo (#3cac59)', value: '#3cac59' },
]

const OVERLAY_COLOR_HEX_OPTIONS = [
  { label: 'Gris Antracita (#4d4e4f)', value: '#4d4e4f' },
  { label: 'Azul Brillante (#1b87c7)', value: '#1b87c7' },
  { label: 'Negro (#000000)', value: '#000000' },
]

const ALIGN_OPTIONS = [
  { label: 'Alineado a la izquierda', value: 'left' },
  { label: 'Centrado', value: 'center' },
]

const THEME_OPTIONS = [
  { label: 'Claro (Fondo claro / textos oscuros)', value: 'light' },
  { label: 'Oscuro (Fondo oscuro o imagen / textos blancos)', value: 'dark' },
]

export const BlogSettings: GlobalConfig = {
  slug: 'blog-settings',
  dbName: 'blog_settings',
  label: 'Ajustes de blog',
  access: {
    read: () => true,
    update: isInternalTeam,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/blog', 'layout')
          revalidatePath('/prensa', 'layout')
          revalidatePath('/comunidad', 'layout')
        } catch {}
        return doc
      },
    ],
  },
  admin: {
    group: 'News',
    description:
      'Configuración visual y editorial completa para Blog (Promo News), Prensa, Contenidos y Banners Publicitarios.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // =====================================================================
        // PESTAÑA 1: Encabezado y Estilos de Blog (Promo News)
        // =====================================================================
        {
          label: 'Encabezado y Estilos de Blog (Promo News)',
          fields: [
            {
              name: 'blogHeaderLivePreview',
              type: 'ui',
              admin: {
                components: {
                  Field: '/components/admin/BlogSettingsLivePreview#BlogHeaderPreview',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'blogEyebrow',
                  type: 'text',
                  label: 'Volanta Superior (Eyebrow)',
                  defaultValue: 'PROMO NEWS • ACTUALIDAD DEL TRADE',
                  admin: { width: '40%' },
                },
                {
                  name: 'blogTitle',
                  type: 'text',
                  label: 'Título Principal del Blog (acepta <span> con colores de marca)',
                  required: true,
                  defaultValue: 'Novedades y Guías del Sector Turístico',
                  admin: {
                    width: '60%',
                    description:
                      'Podés resaltar palabras con <span style="color:#1b87c7">texto</span> o <span style="color:#3cac59">texto</span>.',
                  },
                },
              ],
            },
            {
              name: 'blogSubtitle',
              type: 'textarea',
              label: 'Bajada / Texto Introductorio',
              defaultValue:
                'Novedades oficiales de Promovêre, lanzamientos, destinos y cadenas hoteleras representadas en América Latina.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'blogHeaderAlign',
                  type: 'select',
                  enumName: 'enum_bs_blog_align',
                  label: 'Alineación del Encabezado',
                  defaultValue: 'left',
                  options: ALIGN_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'blogHeaderTheme',
                  type: 'select',
                  enumName: 'enum_bs_blog_theme',
                  label: 'Tema / Contraste',
                  defaultValue: 'light',
                  options: THEME_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'blogHeaderBgColor',
                  type: 'select',
                  enumName: 'enum_bs_blog_bg',
                  label: 'Color de Fondo del Encabezado',
                  defaultValue: '#f9f9f9',
                  options: HEADER_BG_HEX_OPTIONS,
                  admin: { width: '33.3%' },
                },
              ],
            },
            {
              name: 'blogHeaderBgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen Panorámica de Fondo del Encabezado (Opcional)',
              admin: {
                description:
                  'Si cargás una fotografía desde Media, se aplica como fondo panorámico con el overlay configurado abajo.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'blogHeaderOverlayOpacity',
                  type: 'number',
                  label: 'Opacidad del Overlay (0 a 95%)',
                  defaultValue: 50,
                  min: 0,
                  max: 95,
                  admin: {
                    width: '50%',
                    step: 5,
                    components: {
                      Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
                    },
                  },
                },
                {
                  name: 'blogHeaderOverlayColor',
                  type: 'select',
                  enumName: 'enum_bs_blog_ovl_clr',
                  label: 'Color del Overlay',
                  defaultValue: '#4d4e4f',
                  options: OVERLAY_COLOR_HEX_OPTIONS,
                  admin: { width: '50%' },
                },
              ],
            },
            // Campos legacy conservados para compatibilidad
            {
              name: 'headerBackground',
              type: 'select',
              enumName: 'enum_bs_hdr_bg',
              label: 'Fondo del Encabezado (Legacy)',
              defaultValue: 'grisOscuro',
              options: [
                { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
              ],
              admin: { hidden: true },
            },
            {
              name: 'headerTitleColor',
              type: 'select',
              enumName: 'enum_bs_hdr_ttl',
              label: 'Color del Título (Legacy)',
              defaultValue: 'blanco',
              options: [
                { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
              ],
              admin: { hidden: true },
            },
            // Estilos globales de tarjetas y posteos
            {
              type: 'row',
              fields: [
                {
                  name: 'categoryColor',
                  type: 'select',
                  enumName: 'enum_bs_cat_clr',
                  label: 'Color de Etiquetas / Categorías',
                  defaultValue: 'azul',
                  options: [
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                  ],
                  admin: {
                    width: '33.3%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
                {
                  name: 'tagColor',
                  type: 'select',
                  enumName: 'enum_bs_tag_clr',
                  label: 'Color de Tags / Marca',
                  defaultValue: 'verde',
                  options: [
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                  ],
                  admin: {
                    width: '33.3%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
                {
                  name: 'accentColor',
                  type: 'select',
                  enumName: 'enum_bs_acc_clr',
                  label: 'Color de Acento General',
                  defaultValue: 'azul',
                  options: [
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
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
            {
              type: 'row',
              fields: [
                {
                  name: 'badgeStyle',
                  type: 'select',
                  enumName: 'enum_bs_bdg_sty',
                  label: 'Estilo de Badges',
                  defaultValue: 'soft',
                  options: [
                    { label: 'Suave con borde (Default)', value: 'soft' },
                    { label: 'Sólido de marca', value: 'solid' },
                    { label: 'Contorno minimalista (Outline)', value: 'outline' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'cardBorderStyle',
                  type: 'select',
                  enumName: 'enum_bs_crd_brd',
                  label: 'Estilo de Borde de Tarjetas',
                  defaultValue: 'subtle',
                  options: [
                    { label: 'Borde sutil (Default)', value: 'subtle' },
                    { label: 'Borde con acento de marca', value: 'accent' },
                    { label: 'Elevado con sombra', value: 'elevated' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showDate',
                  type: 'checkbox',
                  label: 'Mostrar fecha de publicación',
                  defaultValue: true,
                  admin: { width: '25%' },
                },
                {
                  name: 'showReadingTime',
                  type: 'checkbox',
                  label: 'Mostrar tiempo estimado de lectura',
                  defaultValue: true,
                  admin: { width: '25%' },
                },
                {
                  name: 'showBrandFilter',
                  type: 'checkbox',
                  label: 'Mostrar filtro por marcas',
                  defaultValue: true,
                  admin: { width: '25%' },
                },
                {
                  name: 'showSearch',
                  type: 'checkbox',
                  label: 'Mostrar buscador en listado',
                  defaultValue: true,
                  admin: { width: '25%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'showCategory',
                  type: 'checkbox',
                  label: 'Mostrar categoría en las tarjetas',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'showBrand',
                  type: 'checkbox',
                  label: 'Mostrar etiqueta de marca en las tarjetas',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },

        // =====================================================================
        // PESTAÑA 2: Configuración y Encabezado de Prensa
        // =====================================================================
        {
          label: 'Configuración y Encabezado de Prensa',
          fields: [
            {
              name: 'pressHeaderLivePreview',
              type: 'ui',
              admin: {
                components: {
                  Field: '/components/admin/BlogSettingsLivePreview#PressHeaderPreview',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pressEyebrow',
                  type: 'text',
                  label: 'Volanta Superior de Prensa (Eyebrow)',
                  defaultValue: 'PRENSA Y APARICIONES EN MEDIOS',
                  admin: { width: '40%' },
                },
                {
                  name: 'pressTitle',
                  type: 'text',
                  label: 'Título Principal de Prensa (acepta <span> con colores de marca)',
                  required: true,
                  defaultValue: 'Promovêre en los Medios Especializados',
                  admin: { width: '60%' },
                },
              ],
            },
            {
              name: 'pressSubtitle',
              type: 'textarea',
              label: 'Bajada Introductoria de Prensa',
              defaultValue:
                'Coberturas, lanzamientos y presencia de nuestras marcas representadas en los principales medios de turismo de Latinoamérica.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pressHeaderAlign',
                  type: 'select',
                  enumName: 'enum_bs_press_align',
                  label: 'Alineación del Encabezado',
                  defaultValue: 'left',
                  options: ALIGN_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'pressHeaderTheme',
                  type: 'select',
                  enumName: 'enum_bs_press_theme',
                  label: 'Tema / Contraste',
                  defaultValue: 'dark',
                  options: THEME_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'pressHeaderBgColor',
                  type: 'select',
                  enumName: 'enum_bs_press_bg',
                  label: 'Color de Fondo del Encabezado',
                  defaultValue: '#4d4e4f',
                  options: HEADER_BG_HEX_OPTIONS,
                  admin: { width: '33.3%' },
                },
              ],
            },
            {
              name: 'pressHeaderBgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen de Fondo del Encabezado de Prensa (Opcional)',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pressHeaderOverlayOpacity',
                  type: 'number',
                  label: 'Opacidad del Overlay (0 a 95%)',
                  defaultValue: 50,
                  min: 0,
                  max: 95,
                  admin: {
                    width: '50%',
                    step: 5,
                    components: {
                      Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
                    },
                  },
                },
                {
                  name: 'pressHeaderOverlayColor',
                  type: 'select',
                  enumName: 'enum_bs_press_ovl_clr',
                  label: 'Color del Overlay',
                  defaultValue: '#4d4e4f',
                  options: OVERLAY_COLOR_HEX_OPTIONS,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pressShowSearch',
                  type: 'checkbox',
                  label: 'Activar buscador por título/medio',
                  defaultValue: true,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'pressShowMediaFilter',
                  type: 'checkbox',
                  label: 'Activar filtro por medio de prensa',
                  defaultValue: true,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'pressShowDates',
                  type: 'checkbox',
                  label: 'Mostrar fecha en las tarjetas',
                  defaultValue: true,
                  admin: { width: '33.3%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pressBadgeColor',
                  type: 'select',
                  enumName: 'enum_bs_press_bdg_clr',
                  label: 'Color de la etiqueta del medio en cada card',
                  defaultValue: '#1b87c7',
                  options: [
                    { label: 'Azul Brillante (#1b87c7)', value: '#1b87c7' },
                    { label: 'Verde Corporativo (#3cac59)', value: '#3cac59' },
                    { label: 'Gris Antracita (#4d4e4f)', value: '#4d4e4f' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'pressExternalCtaLabel',
                  type: 'text',
                  label: 'Texto del enlace externo (abre en pestaña nueva)',
                  defaultValue: 'Leer nota en el medio',
                  admin: { width: '50%' },
                },
              ],
            },
            // Grupo legacy oculto para preservar datos anteriores sin pérdida
            {
              name: 'pressConfig',
              type: 'group',
              label: 'Configuración Legacy de Prensa',
              admin: { hidden: true },
              fields: [
                { name: 'badge', type: 'text' },
                { name: 'title', type: 'text' },
                { name: 'subtitle', type: 'textarea' },
                { name: 'showDate', type: 'checkbox', defaultValue: true },
                { name: 'showOutletBadge', type: 'checkbox', defaultValue: true },
              ],
            },
          ],
        },

        // =====================================================================
        // PESTAÑA 3: Configuración y Encabezado de Contenidos (Entrevistas)
        // =====================================================================
        {
          label: 'Configuración y Encabezado de Contenidos',
          fields: [
            {
              name: 'contentsHeaderLivePreview',
              type: 'ui',
              admin: {
                components: {
                  Field: '/components/admin/BlogSettingsLivePreview#ContentsHeaderPreview',
                },
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'contentsEyebrow',
                  type: 'text',
                  label: 'Volanta Superior de Contenidos (Eyebrow)',
                  defaultValue: 'ENTREVISTAS Y COBERTURAS',
                  admin: { width: '40%' },
                },
                {
                  name: 'contentsTitle',
                  type: 'text',
                  label: 'Título de Contenidos (acepta <span> con colores de marca)',
                  defaultValue: 'Entrevistas, Ferias y Coberturas Audiovisuales',
                  admin: { width: '60%' },
                },
              ],
            },
            {
              name: 'contentsSubtitle',
              type: 'textarea',
              label: 'Bajada Introductoria de Contenidos',
              defaultValue:
                'Reviví nuestras entrevistas en medios, programas especiales de destinos y coberturas audiovisuales de la industria turística.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'contentsHeaderAlign',
                  type: 'select',
                  enumName: 'enum_bs_cnt_align',
                  label: 'Alineación del Encabezado',
                  defaultValue: 'left',
                  options: ALIGN_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'contentsHeaderTheme',
                  type: 'select',
                  enumName: 'enum_bs_cnt_theme',
                  label: 'Tema / Contraste',
                  defaultValue: 'light',
                  options: THEME_OPTIONS,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'contentsHeaderBgColor',
                  type: 'select',
                  enumName: 'enum_bs_cnt_bg',
                  label: 'Color de Fondo del Encabezado',
                  defaultValue: '#f9f9f9',
                  options: HEADER_BG_HEX_OPTIONS,
                  admin: { width: '33.3%' },
                },
              ],
            },
            {
              name: 'contentsHeaderBgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen de Fondo del Encabezado de Contenidos (Opcional)',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'contentsHeaderOverlayOpacity',
                  type: 'number',
                  label: 'Opacidad del Overlay (0 a 95%)',
                  defaultValue: 50,
                  min: 0,
                  max: 95,
                  admin: {
                    width: '50%',
                    step: 5,
                    components: {
                      Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
                    },
                  },
                },
                {
                  name: 'contentsHeaderOverlayColor',
                  type: 'select',
                  enumName: 'enum_bs_cnt_ovl_clr',
                  label: 'Color del Overlay',
                  defaultValue: '#4d4e4f',
                  options: OVERLAY_COLOR_HEX_OPTIONS,
                  admin: { width: '50%' },
                },
              ],
            },
            // Grupo legacy oculto para preservar datos anteriores sin pérdida
            {
              name: 'contentsConfig',
              type: 'group',
              label: 'Configuración Legacy de Contenidos',
              admin: { hidden: true },
              fields: [
                { name: 'badge', type: 'text' },
                { name: 'title', type: 'text' },
                { name: 'subtitle', type: 'textarea' },
                { name: 'showDate', type: 'checkbox', defaultValue: true },
                { name: 'showOutletBadge', type: 'checkbox', defaultValue: true },
              ],
            },
          ],
        },

        // =====================================================================
        // PESTAÑA 4: Banners Publicitarios (Promo News y News)
        // =====================================================================
        {
          label: 'Banners Publicitarios (Promo News y News)',
          fields: [
            {
              name: 'bannersLivePreview',
              type: 'ui',
              admin: {
                components: {
                  Field: '/components/admin/BlogSettingsLivePreview#BannersLivePreview',
                },
              },
            },
            {
              name: 'promoNewsBanner1',
              type: 'group',
              label: 'Promo News — Banner 1 (Después del 1.er Posteo Destacado)',
              admin: {
                description:
                  'Se muestra en Promo News (/blog) inmediatamente después del primer posteo destacado.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Banner 1 activo',
                      defaultValue: false,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título / Alt (Opcional)',
                      admin: { width: '65%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Imagen Principal — Escritorio (Media)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Banner Responsive / Mobile (opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_UPLOAD_SPEC,
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'imageUrl',
                      type: 'text',
                      label: 'URL de Imagen Escritorio (Respaldo opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImageUrl',
                      type: 'text',
                      label: 'URL de Imagen Mobile (Respaldo opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_URL_SPEC,
                      },
                    },
                  ],
                },
                {
                  name: 'href',
                  type: 'text',
                  label: 'Enlace externo (Opcional)',
                },
              ],
            },
            {
              name: 'promoNewsBanner2',
              type: 'group',
              label: 'Promo News — Banner 2 (Después del 2.do Posteo Destacado)',
              admin: {
                description:
                  'Se muestra en Promo News (/blog) después del segundo posteo destacado y antes del resto del listado.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Banner 2 activo',
                      defaultValue: false,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título / Alt (Opcional)',
                      admin: { width: '65%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Imagen Principal — Escritorio (Media)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Banner Responsive / Mobile (opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_UPLOAD_SPEC,
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'imageUrl',
                      type: 'text',
                      label: 'URL de Imagen Escritorio (Respaldo opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImageUrl',
                      type: 'text',
                      label: 'URL de Imagen Mobile (Respaldo opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_URL_SPEC,
                      },
                    },
                  ],
                },
                {
                  name: 'href',
                  type: 'text',
                  label: 'Enlace externo (Opcional)',
                },
              ],
            },
            {
              name: 'showBannerBeforePagination',
              type: 'checkbox',
              label: 'News (Prensa y Contenidos) — Mostrar banner antes de la paginación',
              defaultValue: true,
            },
            {
              name: 'banners',
              type: 'array',
              label: 'Banners Publicitarios para Prensa y Contenidos (cada 4 elementos)',
              labels: {
                singular: 'Banner Publicitario',
                plural: 'Banners Publicitarios',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Banner activo',
                      defaultValue: true,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'placement',
                      type: 'select',
                      enumName: 'enum_bs_bnr_plc',
                      label: 'Ubicación',
                      defaultValue: 'ambos',
                      options: [
                        { label: 'Prensa y Contenidos (Ambos)', value: 'ambos' },
                        { label: 'Solo Prensa (Notas en Medios)', value: 'prensa' },
                        { label: 'Solo Contenidos (Entrevistas y Coberturas)', value: 'contenidos' },
                      ],
                      admin: { width: '35%' },
                    },
                    {
                      name: 'order',
                      type: 'number',
                      label: 'Orden',
                      defaultValue: 0,
                      admin: { width: '15%' },
                    },
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título / Alt (Opcional)',
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Imagen del Banner — Escritorio (Media)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Banner Responsive / Mobile (opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_UPLOAD_SPEC,
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'imageUrl',
                      type: 'text',
                      label: 'URL de Imagen Escritorio (Respaldo opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mobileImageUrl',
                      type: 'text',
                      label: 'URL de Imagen Mobile (Respaldo opcional)',
                      admin: {
                        width: '50%',
                        description: MOBILE_BANNER_URL_SPEC,
                      },
                    },
                  ],
                },
                {
                  name: 'href',
                  type: 'text',
                  label: 'Enlace de destino (Opcional)',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
