import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import {
  LIVE_PREVIEW_BREAKPOINTS,
  buildCollectionLivePreviewUrl,
} from '../../lib/livePreviewUrl'
import { hasRoleCapability } from '../../lib/roleCapabilitiesServer'
import { BLOG_CATEGORY_OPTIONS } from '../../lib/communityTaxonomies'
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

const canManageNews = ({ req: { user } }: { req: { user?: any } }) =>
  hasRoleCapability(user?.role, 'manageNewsContent')

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: {
    singular: 'Artículo de Blog',
    plural: 'Blog',
  },
  defaultSort: '-createdAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: [
      'coverImage',
      'title',
      'featuredInTradePortal',
      'seoReady',
      'aeoReady',
      'category',
      'publishedDate',
      'status',
    ],
    group: 'News',
    description:
      'Blog propio de Promovêre: novedades institucionales, lanzamientos y actualizaciones de las marcas representadas.',
    livePreview: {
      url: ({ data, req }) => buildCollectionLivePreviewUrl('blog-posts', data, req),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
  },
  access: {
    read: () => true,
    create: canManageNews,
    update: canManageNews,
    delete: canManageNews,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/blog')
          revalidatePath('/comunidad/dashboard')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/blog')
          revalidatePath('/comunidad/dashboard')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título del Artículo',
      required: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Resumen / Bajada',
      required: true,
      admin: {
        description: 'Bajada breve que se muestra en las tarjetas del Blog y en la Home.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Contenido Completo',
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
          label: 'Imagen de Portada (Media)',
          admin: { width: '50%' },
        },
        {
          name: 'coverImageUrl',
          type: 'text',
          label: 'URL de Imagen Externa (Respaldo opcional)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'externalUrl',
      type: 'text',
      label: 'Enlace Externo Relacionado (Opcional)',
    },
    {
      name: 'seoReady',
      type: 'ui',
      label: 'SEO Ready',
      admin: {
        components: {
          Cell: '/components/admin/SeoAeoServerCells#SeoReadyServerCell',
          Field: '/components/admin/SeoAeoAuditCells#SeoAeoHiddenField',
        },
      },
    },
    {
      name: 'aeoReady',
      type: 'ui',
      label: 'AEO Ready',
      admin: {
        components: {
          Cell: '/components/admin/SeoAeoServerCells#AeoReadyServerCell',
          Field: '/components/admin/SeoAeoAuditCells#SeoAeoHiddenField',
        },
      },
    },
    {
      type: 'collapsible',
      label: 'SEO y AEO (Diagnóstico y Metadatos)',
      admin: {
        initCollapsed: true,
        description:
          'Completá los metadatos de buscadores (SEO) y el resumen/puntos clave para motores de respuesta (AEO).',
      },
      fields: [
        {
          name: 'seoAeoAuditSummary',
          type: 'ui',
          admin: {
            components: {
              Field: '/components/admin/SeoAeoAuditCells#BlogSeoAeoBanner',
            },
          },
        },
        {
          name: 'seo',
          type: 'group',
          label: 'SEO (Buscadores y Redes)',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'Título SEO',
              admin: {
                description: 'Ideal entre 45 y 65 caracteres. Si se deja vacío, usa el título del artículo.',
              },
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'Meta Descripción (70–165 caracteres)',
              admin: {
                description: 'Resumen atractivo para resultados de Google y vistas previas en redes.',
              },
            },
            {
              name: 'ogImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen OG / Social (Opcional)',
              admin: {
                description: 'Si se deja vacía, se utiliza automáticamente la Imagen de Portada.',
              },
            },
          ],
        },
        {
          name: 'aeo',
          type: 'group',
          label: 'AEO (Answer Engine Optimization)',
          fields: [
            {
              name: 'summary',
              type: 'textarea',
              label: 'Resumen / Respuesta Directa (AEO)',
              admin: {
                description:
                  'Síntesis clara de la novedad o respuesta concreta para agentes de viaje y motores de respuesta.',
              },
            },
            {
              name: 'targetQuery',
              type: 'text',
              label: 'Consulta Turística / B2B que Responde',
              admin: {
                description: 'Ej: "¿Qué novedades presenta la marca para la temporada 2026 en LATAM?"',
              },
            },
            {
              name: 'keyTakeaways',
              type: 'array',
              label: 'Puntos Clave del Artículo',
              labels: {
                singular: 'Punto Clave',
                plural: 'Puntos Clave',
              },
              fields: [
                {
                  name: 'point',
                  type: 'text',
                  label: 'Punto Clave',
                  required: true,
                },
              ],
              admin: { initCollapsed: true },
            },
          ],
        },
      ],
    },
    // Campos en Sidebar
    {
      name: 'featuredInTradePortal',
      type: 'checkbox',
      label: 'Destacado Portal Trade',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Si está activado y el artículo está publicado, aparecerá en el bloque de notas destacadas del Portal Trade (/comunidad/dashboard).',
      },
    },
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_blog_st',
      label: 'Estado de Publicación',
      required: true,
      defaultValue: 'published',
      options: [
        { label: 'Publicado', value: 'published' },
        { label: 'Borrador', value: 'draft' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedDate',
      type: 'date',
      label: 'Fecha de Publicación',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'URL amigable (slug)',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Solo editar si necesitás cambiar la dirección web del artículo.',
      },
    },
    {
      name: 'category',
      type: 'select',
      enumName: 'enum_blog_cat',
      label: 'Etiqueta / Categoría Editorial',
      required: true,
      defaultValue: 'Novedades',
      options: BLOG_CATEGORY_OPTIONS.map((opt) => ({
        label: opt.label,
        value: opt.value,
      })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'brand',
      type: 'text',
      label: 'Marca / Destino Asociado',
      defaultValue: 'Promovêre',
      admin: { position: 'sidebar' },
    },
  ],
}
