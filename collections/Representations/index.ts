import type { Block, CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import {
  LIVE_PREVIEW_BREAKPOINTS,
  buildCollectionLivePreviewUrl,
} from '../../lib/livePreviewUrl'
import {
  lexicalEditor,
  BoldFeature,
  ItalicFeature,
  UnderlineFeature,
  LinkFeature,
  UnorderedListFeature,
  OrderedListFeature,
  HeadingFeature,
  ParagraphFeature,
} from '@payloadcms/richtext-lexical'

// ============================================================================
// Bloques Modulares para la Landing de cada REP (/reps/[slug])
// 100% editables, reordenables (drag & drop) y sin contenido hardcodeado
// ============================================================================

const PhotoGalleryRepBlock: Block = {
  slug: 'photoGallery',
  labels: {
    singular: 'Galería de Imágenes',
    plural: 'Galerías de Imágenes',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Galería',
      admin: { placeholder: 'Ej: Royal Solaris Cancún' },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Descripción (Opcional)',
      admin: { rows: 2 },
    },
    {
      name: 'images',
      type: 'array',
      label: 'Imágenes de la Galería',
      labels: { singular: 'Imagen', plural: 'Imágenes' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen (Media)',
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'URL Externa de Respaldo (Opcional)',
        },
        {
          name: 'caption',
          type: 'text',
          label: 'Epígrafe / Pie de Foto (Opcional)',
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}

const VisualHighlightsRepBlock: Block = {
  slug: 'visualHighlights',
  labels: {
    singular: 'Elementos Visuales Destacados (Grilla 3 Tarjetas)',
    plural: 'Elementos Visuales Destacados',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección (Opcional)',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Tarjetas Visuales',
      labels: { singular: 'Tarjeta Visual', plural: 'Tarjetas Visuales' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen (Media)',
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'URL de Respaldo (Opcional)',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Título de la Tarjeta',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Descripción',
          admin: { rows: 2 },
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}

const PropertiesCarouselRepBlock: Block = {
  slug: 'propertiesCarousel',
  labels: {
    singular: 'Carrete / Slider de Hoteles, Propiedades o Subdestinos',
    plural: 'Carretes / Sliders de Propiedades',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título del Carrete',
      admin: { placeholder: 'Ej: Nuestros Hoteles Solaris / 12 Paraísos en un Mismo Destino' },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Introducción (Opcional)',
      admin: { rows: 2 },
    },
    {
      name: 'slides',
      type: 'array',
      label: 'Ítems del Carrete',
      labels: { singular: 'Propiedad / Subdestino', plural: 'Propiedades / Subdestinos' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen (Media)',
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'URL de Respaldo (Opcional)',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Nombre (Hotel / Subdestino)',
              required: true,
              admin: { width: '60%', placeholder: 'Ej: GR Solaris Cancún' },
            },
            {
              name: 'locationTag',
              type: 'text',
              label: 'Etiqueta de Ubicación (Opcional)',
              admin: { width: '40%', placeholder: 'Ej: Cancún, Zona Hotelera' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Descripción',
          admin: { rows: 2 },
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}

const DifferentialsGridRepBlock: Block = {
  slug: 'differentialsGrid',
  labels: {
    singular: 'Diferenciales, Habitaciones o Conectividad',
    plural: 'Grillas de Diferenciales / Conectividad',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'badge',
          type: 'text',
          label: 'Etiqueta Superior (Opcional)',
          admin: { width: '40%', placeholder: 'Ej: CONECTIVIDAD AÉREA, HABITACIONES, DIFERENCIALES' },
        },
        {
          name: 'title',
          type: 'text',
          label: 'Título de la Sección',
          required: true,
          admin: { width: '60%' },
        },
      ],
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Bajada (Opcional)',
      admin: { rows: 2 },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Ítems / Diferenciales',
      labels: { singular: 'Ítem', plural: 'Ítems' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen (Media, Opcional)',
        },
        {
          name: 'title',
          type: 'text',
          label: 'Título',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Descripción',
          admin: { rows: 2 },
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}

const VirtualTourVrRepBlock: Block = {
  slug: 'virtualTourVr',
  labels: {
    singular: 'Experiencia / Visita Virtual VR 360°',
    plural: 'Experiencias Virtuales VR 360°',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Experiencia VR',
      defaultValue: 'Recorrido Virtual 360°',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Descripción (Opcional)',
      admin: { rows: 2 },
    },
    {
      name: 'vrEmbedUrl',
      type: 'text',
      label: 'URL del Tour Virtual / Recorrido 360°',
      required: true,
      admin: { placeholder: 'https://...' },
    },
    {
      name: 'ctaLabel',
      type: 'text',
      label: 'Texto del Botón Pantalla Completa',
      defaultValue: 'Abrir experiencia VR en pantalla completa',
    },
  ],
}

const ClosingHighlightBannerRepBlock: Block = {
  slug: 'closingHighlightBanner',
  labels: {
    singular: 'Banner Destacado de Cierre de Marca',
    plural: 'Banners de Cierre',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título del Banner',
      required: true,
      admin: { placeholder: 'Ej: Hoteles disponibles a través de Omnirooms' },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Bajada / Descripción (Opcional)',
      admin: { rows: 2 },
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen de Fondo (Media, Opcional)',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Texto del Botón CTA (Opcional)',
          admin: { width: '50%' },
        },
        {
          name: 'ctaUrl',
          type: 'text',
          label: 'URL del Botón CTA (Opcional)',
          admin: { width: '50%', placeholder: 'https://...' },
        },
      ],
    },
  ],
}

export const Representations: CollectionConfig = {
  slug: 'representations',
  labels: {
    singular: 'Marca / Rep',
    plural: 'Marcas y reps',
  },
  defaultSort: 'order',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['coverImage', 'brand', 'slug', 'country', 'isPublished', 'status', 'order'],
    group: 'Comunidad',
    description:
      'Catálogo oficial 100% editable de Reps y marcas representadas por Promovêre. Controla su publicación en /reps/[slug] y en Comunidad.',
    livePreview: {
      url: ({ data, req }) => buildCollectionLivePreviewUrl('representations', data, req),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/comunidad')
          revalidatePath('/reps', 'layout')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/comunidad')
          revalidatePath('/reps', 'layout')
        } catch {}
        return doc
      },
    ],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
    update: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
    delete: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ====================================================================
        // PESTAÑA 1: IDENTIDAD Y HERO BANNER
        // ====================================================================
        {
          label: '1. Identidad y Hero',
          description: 'Identidad oficial de la marca, ubicación, etiquetas y Hero panorámico.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Destino o Título Principal',
                  required: true,
                  admin: {
                    width: '50%',
                    description: 'Ej: Caribe Mexicano, México, Grecia, Islas Caimán, Estados Unidos.',
                  },
                },
                {
                  name: 'brand',
                  type: 'text',
                  label: 'Marca / Cadena / Entidad',
                  required: true,
                  admin: {
                    width: '50%',
                    description: 'Ej: Atelier de Hoteles, Hoteles Solaris, Hellenic Travel Network.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'country',
                  type: 'text',
                  label: 'País / Región (Ubicación)',
                  required: true,
                  admin: { width: '33.3%' },
                },
                {
                  name: 'category',
                  type: 'select',
                  enumName: 'enum_rep_category',
                  label: 'Categoría',
                  required: true,
                  defaultValue: 'Destino & Hotelería',
                  options: [
                    { label: 'Destino & Hotelería', value: 'Destino & Hotelería' },
                    { label: 'DMC & Circuitos', value: 'DMC & Circuitos' },
                    { label: 'Destino de Ultra-Lujo', value: 'Destino de Ultra-Lujo' },
                    { label: 'Destino & Lujo All-Inclusive', value: 'Destino & Lujo All-Inclusive' },
                    { label: 'Receptivo & Circuitos', value: 'Receptivo & Circuitos' },
                    { label: 'Cadena Hotelera', value: 'Cadena Hotelera' },
                    { label: 'Cruceros & Navieras', value: 'Cruceros & Navieras' },
                    { label: 'Otro', value: 'Otro' },
                  ],
                  admin: { width: '33.3%' },
                },
                {
                  name: 'tag',
                  type: 'text',
                  label: 'Etiqueta Destacada (Badge)',
                  admin: {
                    width: '33.3%',
                    description: 'Ej: Todo Incluido, Lujo Descalzo, DMC.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'serviceBadge',
                  type: 'text',
                  label: 'Etiqueta Izquierda (Tipo de servicio)',
                  admin: {
                    width: '50%',
                    description: 'Ej: Destino, Cadena hotelera solo adultos, DMC - Receptivo.',
                  },
                },
                {
                  name: 'locationSubtitle',
                  type: 'text',
                  label: 'Subtítulo bajo el nombre (Ubicación / Característica)',
                  admin: {
                    width: '50%',
                    description: 'Ej: Cancún y Los Cabos, 12 destinos para explorar, Playa Mujeres.',
                  },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'text',
              label: 'Bajada Principal del Hero (Tagline)',
              admin: {
                placeholder: 'Ej: 12 destinos únicos en el corazón del Caribe Mexicano',
              },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Resumen Comercial (Grillas y Tarjetas)',
              required: true,
              admin: {
                description:
                  'Resumen de la propuesta de valor para tarjetas (sin tarifas ni precios públicos).',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'coverImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Imagen Panorámica del Hero (Media)',
                  admin: {
                    width: '50%',
                    description: 'Foto principal en alta resolución para el Hero y las tarjetas.',
                  },
                },
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logotipo Oficial de la Marca (Media)',
                  admin: {
                    width: '50%',
                    description: 'PNG o SVG con fondo transparente.',
                  },
                },
              ],
            },
            {
              name: 'coverImageUrl',
              type: 'text',
              label: 'URL de Imagen de Portada (Respaldo opcional)',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'backToCommunityLabel',
                  type: 'text',
                  label: 'Texto Botón Volver (Hero)',
                  defaultValue: 'Volver a Comunidad',
                  admin: { width: '50%' },
                },
                {
                  name: 'backToCommunityUrl',
                  type: 'text',
                  label: 'Ruta Botón Volver (siempre en Comunidad)',
                  defaultValue: '/comunidad#reps',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'collapsible',
              label: 'Textos del Pop-up en Home (No altera Comunidad)',
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'popupSummary',
                  type: 'textarea',
                  label: 'Detalle del Servicio (Pop-up en la Home)',
                },
                {
                  name: 'popupHighlights',
                  type: 'text',
                  label: 'Cifras / Contadores del Pop-up',
                  admin: { placeholder: 'Ej: 12 destinos · +25 centros de consumo' },
                },
              ],
            },
          ],
        },

        // ====================================================================
        // PESTAÑA 2: PRESENTACIÓN, ALIANZAS Y CIFRAS CLAVE
        // ====================================================================
        {
          label: '2. Presentación, Alianzas y Cifras',
          description: 'Introducción editorial, alianzas estratégicas, cifras clave, video destacado y perfiles.',
          fields: [
            {
              name: 'introTitle',
              type: 'text',
              label: 'Título de Presentación (Intro)',
              admin: {
                placeholder: 'Ej: Cancún y Los Cabos / 12 paraísos en un mismo destino',
              },
            },
            {
              name: 'fullDescription',
              type: 'textarea',
              label: 'Descripción Comercial Completa',
              admin: {
                rows: 6,
                description: 'Texto extendido editable de la marca/destino (sin precios públicos).',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Contenido Editorial Adicional (Opcional)',
              editor: lexicalEditor({
                features: () => [
                  ParagraphFeature(),
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  BoldFeature(),
                  ItalicFeature(),
                  UnderlineFeature(),
                  LinkFeature({ enabledCollections: ['media'] }),
                  UnorderedListFeature(),
                  OrderedListFeature(),
                ],
              }),
            },
            {
              name: 'strategicAlliance',
              type: 'group',
              label: 'Alianza Estratégica Oficial (Opcional)',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Mostrar bloque de Alianza Estratégica',
                  defaultValue: false,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'partnerName',
                      type: 'text',
                      label: 'Nombre del Partner / Alianza',
                      admin: {
                        width: '50%',
                        placeholder: 'Ej: Interlux Group',
                        condition: (_, siblingData) => Boolean(siblingData?.enabled),
                      },
                    },
                    {
                      name: 'partnerLogo',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Logo del Partner (Media, Opcional)',
                      admin: {
                        width: '50%',
                        condition: (_, siblingData) => Boolean(siblingData?.enabled),
                      },
                    },
                  ],
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Descripción de la Alianza',
                  admin: {
                    rows: 3,
                    placeholder:
                      'Ej: Firma internacional en el marco de la alianza estratégica como representante oficial de Caribe Mexicano en Latinoamérica.',
                    condition: (_, siblingData) => Boolean(siblingData?.enabled),
                  },
                },
              ],
            },
            {
              name: 'keyStats',
              type: 'array',
              label: 'Hitos y Cifras Clave (Franja Numérica)',
              labels: { singular: 'Hito / Cifra', plural: 'Hitos y Cifras' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'value',
                      type: 'text',
                      label: 'Valor / Cifra',
                      required: true,
                      admin: { width: '25%', placeholder: 'Ej: 12, +25, +7.000' },
                    },
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Etiqueta principal',
                      required: true,
                      admin: { width: '40%', placeholder: 'Ej: Destinos turísticos' },
                    },
                    {
                      name: 'sublabel',
                      type: 'text',
                      label: 'Detalle / Subetiqueta (Opcional)',
                      admin: { width: '35%', placeholder: 'Ej: En todo el Caribe Mexicano' },
                    },
                  ],
                },
              ],
              admin: { initCollapsed: true },
            },
            {
              name: 'featuredVideo',
              type: 'group',
              label: 'Video Destacado de la Marca (Opcional)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      type: 'text',
                      label: 'Título del Video',
                      admin: { width: '45%', placeholder: 'Ej: Descubrí la experiencia en video' },
                    },
                    {
                      name: 'youtubeOrEmbedUrl',
                      type: 'text',
                      label: 'URL de YouTube / Vimeo / Embed',
                      admin: { width: '55%', placeholder: 'https://www.youtube.com/watch?v=...' },
                    },
                  ],
                },
                {
                  name: 'fallbackNotice',
                  type: 'text',
                  label: 'Aviso de respaldo si el video no está disponible (Opcional)',
                  admin: {
                    placeholder: 'Ej: Video institucional temporalmente no disponible.',
                  },
                },
              ],
            },
            {
              name: 'highlights',
              type: 'array',
              label: 'Pilares y Diferenciales de Venta',
              labels: { singular: 'Pilar / Diferencial', plural: 'Pilares y Diferenciales' },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Título del Pilar',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Descripción Comercial',
                  required: true,
                  admin: { rows: 2 },
                },
              ],
              admin: { initCollapsed: true },
            },
            {
              name: 'targetSegments',
              type: 'array',
              label: 'Perfiles de Pasajero Ideales / Segmentos',
              labels: { singular: 'Perfil / Segmento', plural: 'Perfiles / Segmentos' },
              fields: [
                {
                  name: 'segment',
                  type: 'text',
                  label: 'Segmento / Perfil',
                  required: true,
                },
              ],
              admin: { initCollapsed: true },
            },
          ],
        },

        // ====================================================================
        // PESTAÑA 3: SECCIONES VISUALES, GALERÍAS, CARRETES Y TOUR VR
        // ====================================================================
        {
          label: '3. Secciones Visuales y VR',
          description:
            'Constructor modular con drag & drop: galerías de fotos, tarjetas visuales, carretes de hoteles/destinos, conectividad, tour VR 360° y banner de cierre.',
          fields: [
            {
              name: 'sections',
              type: 'blocks',
              label: 'Secciones Modulares de la Landing',
              labels: {
                singular: 'Sección Visual',
                plural: 'Secciones Visuales',
              },
              blocks: [
                PhotoGalleryRepBlock,
                VisualHighlightsRepBlock,
                PropertiesCarouselRepBlock,
                DifferentialsGridRepBlock,
                VirtualTourVrRepBlock,
                ClosingHighlightBannerRepBlock,
              ],
              admin: { initCollapsed: true },
            },
            {
              type: 'collapsible',
              label: 'Galería Simple Complementaria (Opcional)',
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'gallery',
                  type: 'array',
                  label: 'Galería de Imágenes Complementaria',
                  labels: { singular: 'Imagen', plural: 'Imágenes' },
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Imagen (Media)',
                      required: true,
                    },
                    {
                      name: 'caption',
                      type: 'text',
                      label: 'Epígrafe (Opcional)',
                    },
                  ],
                  admin: { initCollapsed: true },
                },
              ],
            },
          ],
        },

        // ====================================================================
        // PESTAÑA 4: BOTONES CTA PERSONALIZABLES Y RECURSOS
        // ====================================================================
        {
          label: '4. Botones CTA y Recursos',
          description:
            'Botones personalizables (Google Drive, brochures PDF en Media, conectividad, capacitaciones, contratos) y enlaces de contacto.',
          fields: [
            {
              name: 'customCtas',
              type: 'array',
              label: 'Botones CTA Personalizables (Sin límites, reordenables)',
              labels: { singular: 'Botón CTA', plural: 'Botones CTA' },
              admin: { initCollapsed: true,
                description:
                  'Configurá todos los botones comerciales de esta REP (descarga multimedia, brochure, conectividad, capacitación, contratos) con control de login y visibilidad por rol.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Texto del Botón',
                      required: true,
                      admin: {
                        width: '50%',
                        placeholder: 'Ej: Descargar material multimedia, Pedí tu capacitación',
                      },
                    },
                    {
                      name: 'ctaType',
                      type: 'select',
                      enumName: 'enum_rep_cta_type',
                      label: 'Tipo de Acción',
                      defaultValue: 'multimedia_drive',
                      options: [
                        { label: 'Descarga multimedia / Google Drive', value: 'multimedia_drive' },
                        { label: 'Documentación / Brochure', value: 'documentation' },
                        { label: 'Conectividad', value: 'connectivity' },
                        { label: 'Capacitación', value: 'training' },
                        { label: 'Contrato / Comercial', value: 'contract' },
                        { label: 'Enlace personalizado', value: 'custom' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'actionSource',
                      type: 'select',
                      enumName: 'enum_rep_cta_src',
                      label: 'Origen del Recurso',
                      defaultValue: 'external_url',
                      options: [
                        { label: 'Enlace externo / Google Drive', value: 'external_url' },
                        { label: 'Archivo subido en Media (PDF/Kit)', value: 'media_file' },
                      ],
                      admin: { width: '40%' },
                    },
                    {
                      name: 'visibleFor',
                      type: 'select',
                      enumName: 'enum_rep_cta_vis',
                      label: 'Visible para',
                      defaultValue: 'all',
                      options: [
                        { label: 'Todos los usuarios', value: 'all' },
                        { label: 'Solo Mayoristas', value: 'mayorista' },
                        { label: 'Solo Minoristas', value: 'minorista' },
                      ],
                      admin: { width: '35%' },
                    },
                    {
                      name: 'requiresLogin',
                      type: 'checkbox',
                      label: 'Requiere Login',
                      defaultValue: true,
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  name: 'url',
                  type: 'text',
                  label: 'URL Externa (Google Drive, formulario, video, etc.)',
                  admin: {
                    placeholder: 'https://...',
                    condition: (_, siblingData) => siblingData?.actionSource !== 'media_file',
                  },
                },
                {
                  name: 'mediaFile',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Archivo en Media (PDF / Brochure)',
                  admin: {
                    condition: (_, siblingData) => siblingData?.actionSource === 'media_file',
                  },
                },
              ],
            },
            {
              type: 'collapsible',
              label: 'Recursos Rápidos Estándar y Contacto Comercial',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'mediaKitUrl',
                      type: 'text',
                      label: 'Descargar Imágenes — Banco de Fotos / Media Kit (URL)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'videosKitUrl',
                      type: 'text',
                      label: 'Descargar Videos — Material Audiovisual (URL)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'brochureOrKit',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Descargar Factsheets / Brochure PDF (Media)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'factsheetsUrl',
                      type: 'text',
                      label: 'Factsheets / Brochure Externo (URL opcional)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'latestTrainingTitle',
                      type: 'text',
                      label: 'Título de la Última Capacitación (Opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'latestTrainingUrl',
                      type: 'text',
                      label: 'Ver Última Capacitación — Video / Enlace (URL)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'officialWebsiteUrl',
                      type: 'text',
                      label: 'Sitio Oficial / Portal B2B de la Marca',
                      admin: { width: '50%', placeholder: 'https://...' },
                    },
                    {
                      name: 'websiteUrl',
                      type: 'text',
                      label: 'Sitio Web Alternativo (Opcional)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'contactEmail',
                      type: 'email',
                      label: 'Email de Contacto Comercial',
                      defaultValue: 'marketing@promovere.com.ar',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'contactWhatsapp',
                      type: 'text',
                      label: 'Enlace WhatsApp Comercial (Opcional)',
                      admin: { width: '50%', placeholder: 'https://wa.me/54911...' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // ====================================================================
        // PESTAÑA 5: PROMO SELECT Y SEO / AEO
        // ====================================================================
        {
          label: '5. Promo Select y SEO / AEO',
          description: 'Operadores mayoristas oficiales vinculados directamente a esta REP y metadatos SEO/AEO.',
          fields: [
            {
              name: 'promoSelectCustom',
              type: 'array',
              label: 'Operadores Mayoristas Oficiales (Promo Select directo)',
              labels: { singular: 'Operador Mayorista', plural: 'Operadores Mayoristas' },
              admin: { initCollapsed: true,
                description:
                  'Además de los enlaces aprobados en la colección Promo Select, podés gestionar operadores directos aquí.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'operatorName',
                      type: 'text',
                      label: 'Nombre del Operador Mayorista',
                      required: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'tag',
                      type: 'text',
                      label: 'Etiqueta / Mercado (Opcional)',
                      admin: { width: '50%', placeholder: 'Ej: Operador Oficial Argentina' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'operatorLogo',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Logo del Operador (Media, Opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'promoUrl',
                      type: 'text',
                      label: 'URL de la Oferta / Portal del Operador',
                      required: true,
                      admin: { width: '50%', placeholder: 'https://...' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'seo',
              type: 'group',
              label: 'SEO y AEO de la Landing',
              fields: [
                {
                  name: 'metaTitle',
                  type: 'text',
                  label: 'Meta Título SEO',
                },
                {
                  name: 'metaDescription',
                  type: 'textarea',
                  label: 'Meta Descripción SEO',
                  admin: { rows: 2 },
                },
                {
                  name: 'aeoSummary',
                  type: 'textarea',
                  label: 'Resumen Directo AEO (Motores de Respuesta)',
                  admin: { rows: 3 },
                },
              ],
            },
          ],
        },
      ],
    },

    // Sidebar metadata
    {
      name: 'isPublished',
      type: 'checkbox',
      label: 'Publicado (visible en Comunidad y /reps/[slug])',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Si se desmarca, la Rep desaparece de Comunidad y su página /reps/[slug] devuelve 404.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug (URL pública /reps/[slug])',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Ej: caribe-mexicano, atelier-de-hoteles, hoteles-solaris.',
      },
    },
    {
      name: 'sourceUrl',
      type: 'text',
      label: 'URL de Origen (Referencia)',
      admin: {
        position: 'sidebar',
        description: 'URL de referencia de la web anterior para trazabilidad.',
      },
    },
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_rep_status',
      label: 'Estado',
      defaultValue: 'active',
      required: true,
      options: [
        { label: 'Activa (Visible en Portal)', value: 'active' },
        { label: 'Borrador / Pausada', value: 'draft' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Destacar en Dashboard',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden de Visualización',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Menor número aparece primero.',
      },
    },
  ],
}
