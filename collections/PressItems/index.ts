import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import {
  LIVE_PREVIEW_BREAKPOINTS,
  buildCollectionLivePreviewUrl,
} from '../../lib/livePreviewUrl'
import { hasRoleCapability } from '../../lib/roleCapabilitiesServer'

const canManageNews = ({ req: { user } }: { req: { user?: any } }) =>
  hasRoleCapability(user?.role, 'manageNewsContent')

export const PressItems: CollectionConfig = {
  slug: 'press-items',
  labels: {
    singular: 'Cobertura de Prensa',
    plural: 'Prensa',
  },
  defaultSort: '-createdAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['coverImage', 'title', 'mediaOutlet', 'seoReady', 'aeoReady', 'format', 'status'],
    group: 'News',
    description:
      'Sección unificada de Prensa: gestioná notas en medios externos, entrevistas y coberturas en video.',
    livePreview: {
      url: ({ data, req }) => buildCollectionLivePreviewUrl('press-items', data, req),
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
          revalidatePath('/prensa')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/prensa')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titular de la Nota o Entrevista',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'mediaOutlet',
          type: 'text',
          label: 'Medio / Fuente',
          required: true,
          admin: {
            width: '55%',
            description: 'Ej: Ladevi Medios, Mensajero Turístico, Trade TV.',
          },
        },
        {
          name: 'format',
          type: 'select',
          enumName: 'enum_press_fmt',
          label: 'Tipo de Cobertura',
          required: true,
          defaultValue: 'nota',
          options: [
            { label: 'Nota en Medio Externo', value: 'nota' },
            { label: 'Entrevista / Cobertura en Video', value: 'video' },
          ],
          admin: { width: '45%' },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Resumen de la Cobertura',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'articleUrl',
          type: 'text',
          label: 'Enlace a Nota Externa (si es Nota)',
          admin: { width: '45%' },
        },
        {
          name: 'videoUrl',
          type: 'text',
          label: 'URL de Video YouTube / Vimeo (si es Video)',
          admin: { width: '40%' },
        },
        {
          name: 'duration',
          type: 'text',
          label: 'Duración (ej: 08:30)',
          admin: { width: '15%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen / Miniatura (Media)',
          admin: { width: '50%' },
        },
        {
          name: 'coverImageUrl',
          type: 'text',
          label: 'URL de Imagen / Miniatura (Respaldo opcional)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'mediaFile',
      type: 'upload',
      relationTo: 'media',
      label: 'Archivo / Media Adjunto (Opcional)',
      admin: {
        description: 'PDF de recorte de prensa, dossier o archivo multimedia descargable.',
      },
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
          'Metadatos y resumen estructurado para indexación y motores de respuesta. Las notas externas siguen abriendo en nueva pestaña (target="_blank").',
      },
      fields: [
        {
          name: 'seoAeoAuditSummary',
          type: 'ui',
          admin: {
            components: {
              Field: '/components/admin/SeoAeoAuditCells#PressSeoAeoBanner',
            },
          },
        },
        {
          name: 'seo',
          type: 'group',
          label: 'SEO (Metadatos de Cobertura)',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'Título SEO',
              admin: {
                description: 'Si se deja vacío, utiliza el titular de la nota o entrevista.',
              },
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'Meta Descripción (70–165 caracteres)',
              admin: {
                description: 'Descripción breve y precisa del impacto de la cobertura en prensa.',
              },
            },
          ],
        },
        {
          name: 'aeo',
          type: 'group',
          label: 'AEO (Resumen para Motores de Respuesta)',
          fields: [
            {
              name: 'summary',
              type: 'textarea',
              label: 'Resumen Estructurado AEO',
              admin: {
                description:
                  'Extracto concreto con qué medio publicó la cobertura y cuál es el mensaje clave.',
              },
            },
            {
              name: 'keyTakeaways',
              type: 'array',
              label: 'Claves de la Cobertura',
              labels: {
                singular: 'Clave',
                plural: 'Claves',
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
      name: 'status',
      type: 'select',
      enumName: 'enum_press_st',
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
      label: 'Fecha de Cobertura',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    },
  ],
}
