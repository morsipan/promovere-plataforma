import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'
import { createAppearanceField } from '../fields/appearance'

export const ContactBlock: Block = {
  slug: 'contact',
  labels: {
    singular: 'Contacto Comercial y Formulario',
    plural: 'Contacto Comercial',
  },
  fields: [
    createModuleHelpField('contact'),
    createAppearanceField({
      defaultBackgroundColor: 'blanco',
      defaultTheme: 'light',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta',
      defaultValue: 'Conversemos',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      defaultValue: '¿Listo para expandir tu presencia turística en LATAM?',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo',
      defaultValue:
        'Nuestro equipo está a disposición para diseñar la estrategia de representación o coordinar acciones comerciales específicas para tu marca.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'email',
          type: 'text',
          label: 'Correo Electrónico',
          defaultValue: 'marketing@promovere.com.ar',
          admin: { width: '50%' },
        },
        {
          name: 'phone',
          type: 'text',
          label: 'Teléfono / WhatsApp',
          defaultValue: '+54 9 11 4587 6932',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'address',
          type: 'text',
          label: 'Dirección Comercial',
          defaultValue: 'Av. Roque Sáenz Peña 720',
          admin: { width: '50%' },
        },
        {
          name: 'addressDetail',
          type: 'text',
          label: 'Detalle de Dirección (Piso / Oficina)',
          defaultValue: 'Piso 6 - Of AB, Ciudad Autónoma de Buenos Aires, Argentina',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'schedule',
      type: 'text',
      label: 'Horario de Atención',
      defaultValue: 'Lunes a Viernes 09:00 - 18:00 (GMT-3)',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'officeTitle',
          type: 'text',
          label: 'Título de Tarjeta de Oficina',
          defaultValue: 'Oficinas Centrales en Buenos Aires',
          admin: { width: '50%' },
        },
        {
          name: 'submitButtonLabel',
          type: 'text',
          label: 'Texto del Botón de Envío del Formulario',
          defaultValue: 'Enviar Consulta Comercial',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'officeDescription',
      type: 'textarea',
      label: 'Descripción de Oficinas',
      defaultValue:
        'Representamos y conectamos destinos internacionales desde el corazón financiero y turístico de la región.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'successTitle',
          type: 'text',
          label: 'Título de Confirmación del Formulario',
          defaultValue: '¡Mensaje Enviado con Éxito!',
          admin: { width: '40%' },
        },
        {
          name: 'successMessage',
          type: 'text',
          label: 'Mensaje de Confirmación del Formulario',
          defaultValue:
            'Muchas gracias por comunicarte con Promovêre. Un asesor de nuestro equipo comercial te responderá a la brevedad.',
          admin: { width: '60%' },
        },
      ],
    },
  ],
}
