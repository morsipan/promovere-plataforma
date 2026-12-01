import type { Block } from 'payload'
import { createAppearanceField } from '../fields/appearance'

export const CommunityPressMediaBlock: Block = {
  slug: 'communityPressMedia',
  labels: {
    singular: 'Comunidad — Prensa y Comunicaciones',
    plural: 'Comunidad — Prensa y Comunicaciones',
  },
  fields: [
    createAppearanceField({
      defaultBackgroundColor: 'blanco',
      defaultTheme: 'light',
      defaultAccentColor: 'azul',
      defaultButtonColor: 'azul',
      defaultBadgeColor: 'azul',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Etiqueta Superior (Badge)',
      defaultValue: 'PRENSA Y COMUNICACIONES',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      required: true,
      defaultValue: 'Promovêre en medios y coberturas del sector',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Bajada',
      defaultValue:
        'Notas en prensa especializada, entrevistas y cobertura de eventos junto a nuestros destinos y cadenas aliadas.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'pressLimit',
          type: 'number',
          label: 'Cantidad de Notas de Prensa',
          defaultValue: 3,
          min: 1,
          max: 9,
          admin: { width: '25%' },
        },
        {
          name: 'videosLimit',
          type: 'number',
          label: 'Cantidad de Entrevistas / Videos',
          defaultValue: 3,
          min: 1,
          max: 9,
          admin: { width: '25%' },
        },
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Texto del Botón (CTA)',
          defaultValue: 'Ver sección completa de Prensa y Coberturas',
          admin: { width: '30%' },
        },
        {
          name: 'ctaUrl',
          type: 'text',
          label: 'Ruta del Botón (CTA)',
          defaultValue: '/prensa',
          admin: { width: '20%' },
        },
      ],
    },
  ],
}
