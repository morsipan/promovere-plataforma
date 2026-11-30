import type { CollectionConfig } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const EmailTemplates: CollectionConfig = {
  slug: 'email-templates',
  labels: {
    singular: 'Plantilla de Correo',
    plural: 'Plantillas de Correo',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['code', 'name', 'subject', 'updatedAt'],
    group: 'CRM - Agentes y Gestión',
    description:
      'Plantillas de correo HTML para envíos puntuales vía Gmail API con variables dinámicas ({{nombre}}, {{agencia}}).',
  },
  access: {
    read: ({ req: { user } }) => isStaff(user),
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'code',
          type: 'text',
          label: 'Código / Número de plantilla',
          required: true,
          unique: true,
          admin: {
            width: '30%',
            placeholder: 'Ej: #6',
          },
        },
        {
          name: 'name',
          type: 'text',
          label: 'Nombre de la plantilla',
          required: true,
          admin: {
            width: '70%',
            placeholder: 'Ej: Bienvenida Comunidad Promovêre',
          },
        },
      ],
    },
    {
      name: 'subject',
      type: 'text',
      label: 'Asunto del correo',
      required: true,
      admin: {
        placeholder: 'Ej: ¡Bienvenido {{nombre}} a la Comunidad Promovêre!',
        description: 'Variables disponibles: {{nombre}}, {{apellido}}, {{nombre_completo}}, {{agencia}}, {{email}}, {{pais}}.',
      },
    },
    {
      name: 'htmlBody',
      type: 'textarea',
      label: 'Cuerpo HTML limpio',
      required: true,
      admin: {
        rows: 12,
        placeholder:
          '<p>Hola {{nombre}},</p><p>Gracias por sumarte desde {{agencia}} a Promovêre...</p>',
        description:
          'HTML limpio listo para Gmail API. Usá {{nombre}}, {{agencia}}, {{email}} o {{pais}} para personalizar cada envío.',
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
