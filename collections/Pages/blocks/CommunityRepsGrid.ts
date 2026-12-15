import type { Block } from 'payload'
import { createAppearanceField } from '../fields/appearance'

export const CommunityRepsGridBlock: Block = {
  slug: 'communityRepsGrid',
  labels: {
    singular: 'Comunidad — Grilla de Representaciones (REPs)',
    plural: 'Comunidad — Grilla de Representaciones (REPs)',
  },
  fields: [
    createAppearanceField({
      defaultBackgroundColor: 'blancoHumo',
      defaultTheme: 'light',
      defaultAccentColor: 'azul',
      defaultButtonColor: 'azul',
      defaultBadgeColor: 'azul',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Etiqueta Superior (Badge)',
      defaultValue: 'MARCAS Y REPRESENTACIONES OFICIALES',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      required: true,
      defaultValue: 'Conocé las marcas y destinos que representamos',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo / Bajada',
      defaultValue:
        'Explorá nuestras representaciones oficiales en América Latina. Iniciá sesión en Comunidad para descargar material comercial, fotos, videos y acceder a beneficios exclusivos.',
    },
    {
      name: 'ctaLabel',
      type: 'text',
      label: 'Texto del Enlace en cada Tarjeta',
      defaultValue: 'Ver ficha completa',
    },
  ],
}
