import type { Block } from 'payload'
import { createAppearanceField } from '../fields/appearance'

export const CommunityNewsBlogBlock: Block = {
  slug: 'communityNewsBlog',
  labels: {
    singular: 'Comunidad — Guías y Novedades (Blog)',
    plural: 'Comunidad — Guías y Novedades (Blog)',
  },
  fields: [
    createAppearanceField({
      defaultBackgroundColor: 'blancoHumo',
      defaultTheme: 'light',
      defaultAccentColor: 'azul',
      defaultButtonColor: 'azul',
      defaultBadgeColor: 'verde',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Etiqueta Superior (Badge)',
      defaultValue: 'GUÍAS PRÁCTICAS Y NOVEDADES',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      required: true,
      defaultValue: 'Actualidad y tendencias para potenciar tus ventas',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Bajada',
      defaultValue:
        'Recursos editoriales, lanzamientos de destinos y novedades de nuestras marcas representadas para profesionales del turismo.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'itemsLimit',
          type: 'number',
          label: 'Cantidad de Notas a Mostrar',
          defaultValue: 6,
          min: 1,
          max: 12,
          admin: { width: '30%' },
        },
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Texto del Botón (CTA)',
          defaultValue: 'Explorar todas las guías y novedades',
          admin: { width: '40%' },
        },
        {
          name: 'ctaUrl',
          type: 'text',
          label: 'Ruta del Botón (CTA)',
          defaultValue: '/blog',
          admin: { width: '30%' },
        },
      ],
    },
  ],
}
