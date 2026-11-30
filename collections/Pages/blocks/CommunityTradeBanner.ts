import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'
import { createAppearanceField } from '../fields/appearance'

export const CommunityTradeBannerBlock: Block = {
  slug: 'communityTradeBanner',
  labels: {
    singular: 'Banner Comunidad Trade B2B',
    plural: 'Banners Comunidad Trade B2B',
  },
  fields: [
    createModuleHelpField('communityTradeBanner'),
    createAppearanceField({
      defaultBackgroundColor: 'blanco',
      defaultTheme: 'light',
      defaultOverlayColor: 'antracita',
      defaultOverlayIntensity: 0,
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta Superior',
      defaultValue: 'Comunidad Trade B2B',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título Principal',
      required: true,
      defaultValue: '¿Sos agencia de viajes u operador mayorista?',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Bajada / Descripción',
      defaultValue:
        'Accedé a nuestra Comunidad Promovêre para descargar kits comerciales, fichas técnicas, webinars grabados y novedades exclusivas del trade.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'primaryCtaLabel',
          type: 'text',
          label: 'Texto Botón Primario',
          defaultValue: 'Ir a Comunidad Promovêre',
          admin: { width: '50%' },
        },
        {
          name: 'primaryCtaHref',
          type: 'text',
          label: 'Enlace Botón Primario',
          defaultValue: '/comunidad',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'secondaryCtaLabel',
          type: 'text',
          label: 'Texto Botón Secundario (Opcional)',
          defaultValue: 'Iniciar Sesión',
          admin: { width: '50%' },
        },
        {
          name: 'secondaryCtaHref',
          type: 'text',
          label: 'Enlace Botón Secundario',
          defaultValue: '/comunidad/login',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
