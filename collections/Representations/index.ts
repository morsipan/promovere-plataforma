import type { CollectionConfig } from 'payload'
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
      'Catálogo oficial de Reps y marcas representadas por Promovêre. Controla su publicación en la Home (/reps/[slug]) y en Comunidad.',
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
          revalidatePath('/reps', 'layout')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/')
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
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Destino o Título Principal',
          required: true,
          admin: {
            width: '50%',
            description: 'Ej: Cuba, México, Grecia, Islas Caimán, Estados Unidos.',
          },
        },
        {
          name: 'brand',
          type: 'text',
          label: 'Marca / Cadena / Entidad',
          required: true,
          admin: {
            width: '50%',
            description: 'Ej: Gaviota Hoteles, Atelier de Hoteles, Hellenic Travel Network.',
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
          label: 'País / Región',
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
            description: 'Ej: Caribe Histórico, Mediterráneo & Islas.',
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
            description: 'Ej: 12 destinos para explorar, Playa Mujeres, Cancún y Los Cabos.',
          },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Resumen / Descripción Comercial',
      required: true,
      admin: {
        description:
          'Resumen de la propuesta de valor y diferencial para el trade turístico (sin tarifas ni precios públicos).',
      },
    },
    {
      name: 'popupSummary',
      type: 'textarea',
      label: 'Detalle del Servicio (Pop-up en la Home)',
      admin: {
        description:
          'Texto breve que se muestra al abrir el modal/pop-up de esta representación en la Home (sin tarifas ni CTA de suscripción).',
      },
    },
    {
      name: 'popupHighlights',
      type: 'text',
      label: 'Cifras / Contadores del Pop-up',
      admin: {
        placeholder: 'Ej: 12 destinos · +25 centros de consumo',
        description:
          'Separar múltiples cifras con "·". Ej: "+7.000 hoteles y servicios" o "+50 circuitos garantizados".',
      },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Contenido de la Página de la Rep (/reps/[slug])',
      admin: {
        description:
          'Contenido editorial de la página pública de la Rep (nunca incluir tarifas ni precios públicos).',
      },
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
      type: 'row',
      fields: [
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen de Portada (Upload)',
          admin: {
            width: '50%',
            description: 'Foto principal en alta resolución para la tarjeta del destino/marca.',
          },
        },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          label: 'Logotipo Oficial de la Marca (Opcional)',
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
      label: 'URL de Imagen de Portada Externa (Respaldo)',
      admin: {
        description: 'Se utiliza automáticamente si no se subió una imagen en el campo anterior.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'websiteUrl',
          type: 'text',
          label: 'Sitio Web Oficial (Opcional)',
          admin: { width: '50%' },
        },
        {
          name: 'mediaKitUrl',
          type: 'text',
          label: 'Descargar Imágenes — Banco de Fotos / Media Kit (URL)',
          admin: {
            width: '50%',
            description: 'Enlace al banco fotográfico / kit visual de la REP (protegido por login en /reps/[slug]).',
          },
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
          admin: {
            width: '50%',
            description: 'Ej: https://wa.me/5491112345678',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Landing Completa de Marca (Comunidad — /reps/[slug])',
      admin: {
        initCollapsed: false,
        description:
          'Campos editoriales y comerciales que alimentan la landing completa de la marca en /reps/[slug] (sin tarifas ni precios públicos).',
      },
      fields: [
        {
          name: 'tagline',
          type: 'text',
          label: 'Frase de Posicionamiento (Tagline)',
          admin: {
            placeholder: 'Ej: 12 destinos únicos en el corazón del Caribe Mexicano',
          },
        },
        {
          name: 'fullDescription',
          type: 'textarea',
          label: 'Descripción Completa de la Marca / Destino',
          admin: {
            rows: 6,
            description:
              'Texto extendido para el agente de viajes con el posicionamiento completo de la marca (sin precios públicos).',
          },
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
                  admin: { width: '35%', placeholder: 'Ej: 12, +25, +7.000' },
                },
                {
                  name: 'label',
                  type: 'text',
                  label: 'Etiqueta / Descripción corta',
                  required: true,
                  admin: { width: '65%', placeholder: 'Ej: Destinos turísticos' },
                },
              ],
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
              admin: { placeholder: 'Ej: Hotelería All Inclusive de Lujo' },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Descripción Comercial',
              required: true,
              admin: { rows: 2 },
            },
          ],
        },
        {
          name: 'targetSegments',
          type: 'array',
          label: 'Perfiles de Pasajero Ideales',
          labels: { singular: 'Perfil de Pasajero', plural: 'Perfiles de Pasajero' },
          fields: [
            {
              name: 'segment',
              type: 'text',
              label: 'Segmento / Perfil',
              required: true,
              admin: { placeholder: 'Ej: Parejas y Lunas de Miel, Familias, Solo Adultos...' },
            },
          ],
        },
        {
          name: 'gallery',
          type: 'array',
          label: 'Galería de Imágenes Complementaria (Opcional)',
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
        },
        {
          type: 'row',
          fields: [
            {
              name: 'officialWebsiteUrl',
              type: 'text',
              label: 'Sitio Oficial / Portal B2B de la Marca (Opcional)',
              admin: {
                width: '50%',
                placeholder: 'https://...',
                description: 'Abre en pestaña nueva desde la landing de marca.',
              },
            },
            {
              name: 'brochureOrKit',
              type: 'upload',
              relationTo: 'media',
              label: 'Descargar Factsheets / Brochure PDF (Media)',
              admin: {
                width: '50%',
                description: 'Ficha técnica o brochure en PDF servido desde Media (protegido por login).',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'videosKitUrl',
              type: 'text',
              label: 'Descargar Videos — Material Audiovisual (URL)',
              admin: {
                width: '50%',
                placeholder: 'https://...',
                description: 'Carpeta o enlace de videos comerciales de la REP (protegido por login).',
              },
            },
            {
              name: 'factsheetsUrl',
              type: 'text',
              label: 'Factsheets / Brochure Externo (URL opcional)',
              admin: {
                width: '50%',
                placeholder: 'https://...',
                description: 'Alternativa externa si no se sube un PDF directo en el campo anterior.',
              },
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
              admin: {
                width: '50%',
                placeholder: 'Ej: Webinar Novedades Temporada 2026',
              },
            },
            {
              name: 'latestTrainingUrl',
              type: 'text',
              label: 'Ver Última Capacitación — Video / Enlace (URL)',
              admin: {
                width: '50%',
                placeholder: 'https://...',
                description: 'Enlace a la última capacitación grabada de esta REP (protegido por login).',
              },
            },
          ],
        },
      ],
    },
    // Sidebar metadata
    {
      name: 'isPublished',
      type: 'checkbox',
      label: 'Publicado (visible en Home y /reps/[slug])',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Si se desmarca, la Rep desaparece automáticamente de la Home y su página /reps/[slug] devuelve 404.',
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
