import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'
import { createAppearanceField } from '../fields/appearance'

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  labels: {
    singular: 'Testimonios & Casos de Éxito',
    plural: 'Testimonios & Casos de Éxito',
  },
  fields: [
    createModuleHelpField('testimonials'),
    createAppearanceField({
      defaultBackgroundColor: 'blanco',
      defaultTheme: 'light',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta Superior',
      defaultValue: 'Testimonios & Casos de Éxito',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      required: true,
      defaultValue: 'La confianza de los líderes del turismo en LATAM',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo descriptivo',
      defaultValue:
        'Lo que dicen directivos hoteleros, ejecutivos de aerolíneas y turoperadores mayoristas sobre trabajar junto a Promovêre.',
    },
    {
      name: 'items',
      type: 'array',
      label: 'Listado de Testimonios',
      minRows: 1,
      fields: [
        {
          name: 'quote',
          type: 'textarea',
          label: 'Testimonio / Cita textual',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'author',
              type: 'text',
              label: 'Nombre y Apellido',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'role',
              type: 'text',
              label: 'Cargo / Puesto',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'company',
              type: 'text',
              label: 'Empresa / Destino / Cadena',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'rating',
              type: 'number',
              label: 'Puntuación (1 a 5 estrellas — Opcional)',
              min: 0,
              max: 5,
              admin: {
                width: '50%',
                description: 'Opcional. Si queda vacío o en 0, no se mostrarán estrellas.',
              },
            },
          ],
        },
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          label: 'Foto del Referente o Logo (Biblioteca Multimedia — Opcional)',
          admin: {
            description:
              'Subí o seleccioná una fotografía cuadrada o logo desde Media. Si no se carga, se mostrará la inicial del autor.',
          },
        },
        {
          name: 'avatar',
          type: 'text',
          label: 'URL de Foto (Legacy)',
          admin: {
            hidden: true,
          },
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}
