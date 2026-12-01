import type { Block } from 'payload'
import { createAppearanceField } from '../fields/appearance'

export const PressCtaBannerBlock: Block = {
  slug: 'pressCtaBanner',
  labels: {
    singular: 'Banner Compacto de Prensa (CTA)',
    plural: 'Banners Compactos de Prensa',
  },
  fields: [
    createAppearanceField({
      defaultBackgroundColor: 'blancoHumo',
      defaultTheme: 'light',
      defaultOverlayColor: 'antracita',
      defaultOverlayIntensity: 0,
    }),
    {
      type: 'row',
      fields: [
        {
          name: 'isActive',
          type: 'checkbox',
          label: 'Banner activo / visible',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'openInNewTab',
          type: 'checkbox',
          label: 'Abrir enlace en pestaña nueva',
          defaultValue: false,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta Superior',
      defaultValue: 'Prensa y Apariciones',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título Principal',
      required: true,
      defaultValue:
        'Notas en medios especializados, entrevistas y coberturas audiovisuales',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Bajada / Subtítulo (Opcional)',
      admin: {
        rows: 2,
        description:
          'Si queda vacío, puede mostrar automáticamente el titular de la última nota de prensa publicada.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaText',
          type: 'text',
          label: 'Texto del Botón CTA',
          defaultValue: 'Ver Prensa y Apariciones',
          admin: { width: '50%' },
        },
        {
          name: 'ctaUrl',
          type: 'text',
          label: 'URL de Destino',
          defaultValue: '/prensa',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      label: 'Miniatura / Imagen Multimedia (Media — Opcional)',
      admin: {
        description:
          'Si no se carga una imagen manual, usará automáticamente la portada de la última nota de Prensa publicada.',
      },
    },
  ],
}
