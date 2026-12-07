import type { Access, CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'

/**
 * Control de visibilidad y acceso estricto al rol Project Manager (admin).
 * Ningún editor ni usuario de Comunidad (mayorista/minorista) puede ver ni operar esta colección.
 */
const isProjectManager = (user?: any): boolean => Boolean(user?.role === 'admin')

const onlyProjectManager: Access = ({ req: { user } }) => isProjectManager(user)

const validateOptionalUrl = (val: unknown): true | string => {
  if (val === null || val === undefined || String(val).trim() === '') return true
  const str = String(val).trim()
  if (!/^https?:\/\//i.test(str)) {
    return 'Ingresá una URL válida que comience con https:// o http://.'
  }
  try {
    new URL(str)
    return true
  } catch {
    return 'La URL ingresada no tiene un formato válido.'
  }
}

export const MagazineEditions: CollectionConfig = {
  slug: 'magazine-editions',
  labels: {
    singular: 'Edición Magazine Virtual',
    plural: 'Magazine Virtual',
  },
  defaultSort: '-updatedAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'editionNumber', 'periodLabel', 'status', 'updatedAt'],
    group: 'News',
    hidden: ({ user }) => !isProjectManager(user),
    description:
      'Módulo aislado de Magazine Virtual (exclusivo Project Manager). Permite curar notas del Blog, bloques destacados y espacios publicitarios con vista previa independiente en /magazine-preview.',
  },
  access: {
    read: onlyProjectManager,
    create: onlyProjectManager,
    update: onlyProjectManager,
    delete: onlyProjectManager,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/magazine-preview')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/magazine-preview')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Edición',
      required: true,
      admin: {
        placeholder: 'Ej: Promovêre Magazine — Temporada Caribe & Brasil',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Bajada / Editorial de Portada',
      admin: {
        rows: 2,
        description: 'Resumen breve que acompaña el título principal en la portada del Magazine.',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen de Portada (Media)',
      admin: {
        description:
          'Imagen principal de la tapa digital (formato vertical o panorámico desde la biblioteca Media).',
      },
    },
    {
      name: 'editorialNote',
      type: 'textarea',
      label: 'Nota Editorial / Introducción (Opcional)',
      admin: {
        rows: 3,
        description: 'Texto breve de bienvenida o curaduría editorial para abrir la edición.',
      },
    },
    {
      name: 'articles',
      type: 'array',
      label: 'Notas y Bloques Editoriales',
      labels: {
        singular: 'Nota / Bloque',
        plural: 'Notas y Bloques',
      },
      admin: {
        description:
          'Seleccioná notas existentes del Blog o agregá bloques destacados. Podés arrastrar para ordenar o definir un número de orden manual.',
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'itemType',
              type: 'select',
              enumName: 'enum_mag_item_type',
              label: 'Tipo de Contenido',
              required: true,
              defaultValue: 'blog_post',
              options: [
                { label: 'Nota existente del Blog', value: 'blog_post' },
                { label: 'Bloque Destacado / Editorial', value: 'highlight' },
              ],
              admin: { width: '50%' },
            },
            {
              name: 'sectionTag',
              type: 'text',
              label: 'Sección / Etiqueta (Opcional)',
              admin: {
                width: '30%',
                placeholder: 'Ej: Portada, Destinos, Hotelería',
              },
            },
            {
              name: 'order',
              type: 'number',
              label: 'Orden (Opcional)',
              min: 1,
              admin: {
                width: '20%',
                description: 'Menor número aparece primero.',
              },
            },
          ],
        },
        {
          name: 'blogPost',
          type: 'relationship',
          relationTo: 'blog-posts',
          label: 'Nota del Blog',
          admin: {
            condition: (_, siblingData) => siblingData?.itemType !== 'highlight',
            description: 'Seleccioná una nota existente de la colección Blog.',
          },
        },
        {
          name: 'featured',
          type: 'checkbox',
          label: 'Destacar como nota principal',
          defaultValue: false,
          admin: {
            description: 'Resalta esta nota con formato de tarjeta principal en el Magazine.',
          },
        },
        {
          name: 'customTitle',
          type: 'text',
          label: 'Título personalizado (Opcional)',
          admin: {
            description:
              'Obligatorio para bloques destacados. En notas del Blog, si queda vacío usa el título original.',
          },
        },
        {
          name: 'customExcerpt',
          type: 'textarea',
          label: 'Bajada / Texto destacado (Opcional)',
          admin: {
            rows: 2,
            description:
              'En notas del Blog, si queda vacío usa el resumen original del artículo.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'customImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen personalizada (Opcional)',
              admin: {
                width: '50%',
                description: 'Reemplaza la portada de la nota o ilustra un bloque destacado.',
              },
            },
            {
              name: 'externalUrl',
              type: 'text',
              label: 'Enlace externo (Opcional)',
              validate: validateOptionalUrl,
              admin: {
                width: '50%',
                condition: (_, siblingData) => siblingData?.itemType === 'highlight',
                placeholder: 'https://...',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'adSlots',
      type: 'array',
      label: 'Espacios Publicitarios',
      labels: {
        singular: 'Espacio Publicitario',
        plural: 'Espacios Publicitarios',
      },
      admin: {
        description:
          'Configurá piezas gráficas desde Media, enlace externo, ubicación/orden y estado (sin tarifas ni precios públicos).',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen / Creatividad (Media)',
          admin: {
            description: 'Pieza gráfica del anunciante subida en la biblioteca Media.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Título / Marca (Opcional)',
              admin: {
                width: '50%',
                placeholder: 'Ej: Destino Partner — Temporada 2026',
              },
            },
            {
              name: 'alt',
              type: 'text',
              label: 'Texto Alternativo / Alt (Opcional)',
              admin: {
                width: '50%',
                placeholder: 'Descripción breve de la creatividad para accesibilidad',
              },
            },
          ],
        },
        {
          name: 'linkUrl',
          type: 'text',
          label: 'Enlace Externo (Opcional)',
          validate: validateOptionalUrl,
          admin: {
            placeholder: 'https://...',
            description: 'Se abrirá siempre en nueva pestaña (target="_blank" rel="noopener noreferrer").',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'placement',
              type: 'select',
              enumName: 'enum_mag_ad_place',
              label: 'Ubicación',
              required: true,
              defaultValue: 'between_articles',
              options: [
                { label: 'Superior (Bajo Portada)', value: 'top' },
                { label: 'Intercalado entre Notas', value: 'between_articles' },
                { label: 'Cierre / Contratapa', value: 'bottom' },
              ],
              admin: { width: '40%' },
            },
            {
              name: 'position',
              type: 'number',
              label: 'Posición / Orden',
              required: true,
              defaultValue: 1,
              min: 1,
              admin: {
                width: '25%',
                description: 'En "Intercalado", indica después de qué nota se muestra (ej: 2).',
              },
            },
            {
              name: 'status',
              type: 'select',
              enumName: 'enum_mag_ad_st',
              label: 'Estado',
              required: true,
              defaultValue: 'active',
              options: [
                { label: 'Activo', value: 'active' },
                { label: 'Disponible', value: 'available' },
                { label: 'Pausado', value: 'paused' },
              ],
              admin: { width: '35%' },
            },
          ],
        },
      ],
    },
    // Campos en Sidebar
    {
      name: 'editionNumber',
      type: 'text',
      label: 'Número de Edición',
      admin: {
        position: 'sidebar',
        placeholder: 'Ej: Edición #01',
      },
    },
    {
      name: 'periodLabel',
      type: 'text',
      label: 'Período / Fecha',
      admin: {
        position: 'sidebar',
        placeholder: 'Ej: Mayo 2026',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug de Vista Previa',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        placeholder: 'ej-edicion-01',
        description:
          'Permite previsualizar esta edición directamente en /magazine-preview?edition=<slug>',
      },
    },
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_mag_ed_st',
      label: 'Estado de la Edición',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Borrador (Solo PM)', value: 'draft' },
        { label: 'En Revisión (Solo PM)', value: 'review' },
        { label: 'Aprobada (Aislada)', value: 'approved' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Este módulo permanece aislado de la navegación pública hasta su habilitación formal.',
      },
    },
  ],
}
