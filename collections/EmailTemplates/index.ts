import type { CollectionConfig } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const EmailTemplates: CollectionConfig = {
  slug: 'email-templates',
  labels: {
    singular: 'Plantilla de Correo',
    plural: 'Plantillas de Email',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['code', 'name', 'category', 'subject', 'updatedAt'],
    group: 'CRM - Agentes y Gestión',
    description:
      'Plantillas de correo HTML responsive con variables combinables inteligentes y vista previa en vivo para Gmail API.',
  },
  access: {
    read: ({ req: { user } }) => isStaff(user),
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'variablesGuide',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/EmailVariablesGuideField#EmailVariablesGuideField',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'code',
          type: 'text',
          label: 'Código de Plantilla (ej. #1, #2, #3, #4, #6)',
          required: true,
          unique: true,
          admin: {
            width: '25%',
            placeholder: '#1',
          },
        },
        {
          name: 'name',
          type: 'text',
          label: 'Nombre interno de la plantilla',
          required: true,
          admin: {
            width: '45%',
            placeholder: 'Ej: Invitación Base Notion (Generar Contraseña)',
          },
        },
        {
          name: 'category',
          type: 'select',
          enumName: 'enum_email_tpl_cat',
          label: 'Categoría',
          defaultValue: 'onboarding',
          options: [
            { label: 'Activación / Bienvenida (onboarding)', value: 'onboarding' },
            { label: 'Promos / Eventos / Difusión (comercial)', value: 'comercial' },
            { label: 'VIP / Contratos (seguimiento)', value: 'seguimiento' },
          ],
          admin: { width: '30%' },
        },
      ],
    },
    {
      name: 'subject',
      type: 'text',
      label: 'Asunto del correo (admite variables {{...}})',
      required: true,
      admin: {
        placeholder: 'Ej: Hola {{nombre}}, activá tu acceso a Comunidad Promovêre',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'preheader',
          type: 'text',
          label: 'Preheader (vista previa en bandeja de entrada)',
          admin: { width: '50%' },
        },
        {
          name: 'eyebrow',
          type: 'text',
          label: 'Volanta / Eyebrow superior',
          defaultValue: 'COMUNIDAD PROMOVÊRE • ACCESO EXCLUSIVO TRADE',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Titular principal dentro del correo',
      admin: {
        placeholder: 'Ej: ¡Hola {{nombre}}! Renovamos nuestra Comunidad para {{agencia}}',
      },
    },
    {
      name: 'bodyContent',
      type: 'textarea',
      label: 'Cuerpo principal del mensaje (soporta {{variables}} y saltos de línea)',
      required: true,
      admin: {
        rows: 8,
      },
    },
    {
      name: 'highlightBox',
      type: 'textarea',
      label: 'Recuadro destacado (Opcional — viñetas con "•" para beneficios/detalles)',
      admin: {
        rows: 5,
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Texto del Botón CTA',
          required: true,
          defaultValue: 'Ingresar a Comunidad Promovêre',
          admin: { width: '40%' },
        },
        {
          name: 'ctaDefaultUrl',
          type: 'text',
          label: 'URL por defecto del Botón CTA',
          defaultValue: '/comunidad/dashboard',
          admin: { width: '35%' },
        },
        {
          name: 'ctaColor',
          type: 'select',
          enumName: 'enum_email_tpl_cta_color',
          label: 'Color del Botón CTA',
          defaultValue: 'verde',
          options: [
            { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
            { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      name: 'footerNote',
      type: 'textarea',
      label: 'Firma comercial de cierre',
      defaultValue: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
      admin: {
        rows: 2,
      },
    },
    {
      name: 'htmlBody',
      type: 'textarea',
      label: 'HTML Personalizado Avanzado (Opcional — solo si se desea anular el diseño estándar)',
      admin: {
        rows: 4,
        condition: (_, siblingData) => Boolean(siblingData?.htmlBody && !siblingData?.bodyContent),
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notas internas de uso',
      admin: {
        rows: 2,
      },
    },
    {
      name: 'livePreview',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/EmailTemplateLivePreviewField#EmailTemplateLivePreviewField',
        },
      },
    },
    {
      name: 'sendTemplateAction',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/EmailTemplateSenderField#EmailTemplateSenderField',
        },
      },
    },
  ],
}
