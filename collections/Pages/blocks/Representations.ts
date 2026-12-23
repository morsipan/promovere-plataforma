import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'
import { createAppearanceField } from '../fields/appearance'

export const RepresentationsBlock: Block = {
  slug: 'representations',
  labels: {
    singular: 'Representaciones Oficiales (Marcas y Destinos)',
    plural: 'Representaciones Oficiales',
  },
  fields: [
    createModuleHelpField('representations'),
    createAppearanceField({
      defaultBackgroundColor: 'blanco',
      defaultTheme: 'light',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta',
      defaultValue: 'Nuestras REPS',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      defaultValue: 'Marcas y Destinos de Excelencia',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo',
      defaultValue:
        'Conocé las cadenas hoteleras, operadores receptivos y marcas internacionales que confían en Promovêre para su comercialización y crecimiento en América Latina.',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Listado de Representaciones (8 REPs + 9.ª Tarjeta CTA Comercial)',
      labels: {
        singular: 'Tarjeta de Representación / CTA',
        plural: 'Tarjetas de Representaciones',
      },
      admin: { initCollapsed: true,
        description:
          'Administrá las 8 representaciones oficiales y la 9.ª tarjeta de cierre comercial ("Tu marca puede estar acá").',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'cardType',
              type: 'select',
              enumName: 'enum_reps_card_type',
              label: 'Tipo de Tarjeta',
              defaultValue: 'rep',
              options: [
                { label: 'Representación Oficial (REP)', value: 'rep' },
                { label: 'Tarjeta CTA Comercial ("Tu marca puede estar acá")', value: 'cta' },
              ],
              admin: { width: '60%' },
            },
            {
              name: 'isPublished',
              type: 'checkbox',
              label: 'Visible / Publicada',
              defaultValue: true,
              admin: { width: '40%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'brand',
              type: 'text',
              label: 'Título / Nombre de la Marca (o Titular CTA)',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'title',
              type: 'text',
              label: 'Título / Destino de Respaldo',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'locationSubtitle',
              type: 'text',
              label: 'Subtítulo bajo el Nombre',
              admin: {
                width: '50%',
                placeholder: 'Ej: Destino líder del Caribe · 12 destinos',
              },
            },
            {
              name: 'country',
              type: 'text',
              label: 'Ubicación / Pin (Badge blanco)',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'serviceBadge',
              type: 'text',
              label: 'Etiqueta Izquierda (Tipo de Servicio)',
              admin: {
                width: '34%',
                placeholder: 'Ej: Representación Comercial',
              },
            },
            {
              name: 'tag',
              type: 'text',
              label: 'Etiqueta Derecha (Valor Agregado / Badge)',
              admin: {
                width: '33%',
                placeholder: 'Ej: +12 destinos · Desde 2016',
              },
            },
            {
              name: 'category',
              type: 'text',
              label: 'Categoría (Respaldo)',
              admin: { width: '33%' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Descripción breve (Tarjeta)',
          required: true,
        },
        {
          name: 'popupSummary',
          type: 'textarea',
          label: 'Texto Comercial del Pop-up / Modal (Detalle del Servicio)',
          admin: {
            condition: (_, siblingData) => siblingData?.cardType !== 'cta',
            rows: 4,
            description:
              'Texto completo que se muestra al hacer clic en la tarjeta dentro del pop-up.',
          },
        },
        {
          name: 'popupHighlights',
          type: 'text',
          label: 'Cifras / Hitos adicionales del Pop-up (Opcional)',
          admin: {
            condition: (_, siblingData) => siblingData?.cardType !== 'cta',
            placeholder: 'Ej: +12 destinos · Desde 2016',
          },
        },
        {
          type: 'row',
          admin: {
            condition: (_, siblingData) => siblingData?.cardType === 'cta',
          },
          fields: [
            {
              name: 'ctaLabel',
              type: 'text',
              label: 'Texto del Botón CTA (9.ª Tarjeta)',
              defaultValue: 'Sumar mi marca a las representaciones',
              admin: { width: '50%' },
            },
            {
              name: 'ctaHref',
              type: 'text',
              label: 'Enlace de Destino CTA',
              defaultValue: '#contacto',
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Fotografía Hero Banner del Destino / Hotel (Media)',
          admin: {
            condition: (_, siblingData) => siblingData?.cardType !== 'cta',
            description:
              'Imagen vinculada a Media (/api/media/file/[filename]).',
          },
        },
        {
          name: 'imageUrl',
          type: 'text',
          label: 'URL de Imagen Local / Respaldo',
          admin: {
            condition: (_, siblingData) => siblingData?.cardType !== 'cta',
            description: 'Ruta local de respaldo (ej: /assets/reps/rep-hero-*.jpg).',
          },
        },
      ],
    },
  ],
}
