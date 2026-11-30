import type { CollectionConfig } from 'payload'
import { syncInquiryToNotion } from '../../lib/notionSync'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: {
    singular: 'Consulta / Solicitud',
    plural: 'Consultas y Solicitudes',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'agencyName', 'email', 'source', 'status', 'createdAt'],
    group: 'CRM - Agentes y Gestión',
    description: 'Bandeja centralizada de consultas comerciales, registros y solicitudes del trade.',
  },
  access: {
    read: ({ req: { user } }) => isStaff(user),
    create: () => true,
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        if (!doc || req.context?.skipNotionSync) return doc

        try {
          const result = await syncInquiryToNotion({
            id: doc.id,
            name: doc.name,
            email: doc.email,
            agencyName: doc.agencyName,
            reason: doc.reason,
            source: doc.source,
            status: doc.status,
            notes: doc.notes,
            notionPageId: doc.notionPageId,
          })

          if (
            result.status === 'created' &&
            result.notionPageId &&
            result.notionPageId !== doc.notionPageId &&
            req.payload
          ) {
            await req.payload.update({
              collection: 'inquiries',
              id: doc.id,
              data: { notionPageId: result.notionPageId },
              overrideAccess: true,
              context: { ...req.context, skipNotionSync: true },
            })
          }
        } catch (err) {
          console.error('[Inquiries afterChange] Error en Notion sync:', err)
        }

        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Nombre y Apellido',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'email',
          type: 'email',
          label: 'Email',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'agencyName',
          type: 'text',
          label: 'Agencia / Empresa',
          admin: { width: '50%' },
        },
        {
          name: 'source',
          type: 'select',
          label: 'Origen',
          defaultValue: 'web',
          options: [
            { label: 'Formulario Web', value: 'web' },
            { label: 'Comunidad B2B', value: 'comunidad' },
            { label: 'Evento / Capacitación', value: 'evento' },
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'Email directo', value: 'email' },
            { label: 'Referido / Trade', value: 'referido' },
          ],
          admin: { width: '25%' },
        },
        {
          name: 'status',
          type: 'select',
          label: 'Estado',
          required: true,
          defaultValue: 'pendiente',
          options: [
            { label: 'Pendiente', value: 'pendiente' },
            { label: 'En proceso', value: 'en_proceso' },
            { label: 'Respondida', value: 'respondida' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      name: 'reason',
      type: 'text',
      label: 'Motivo / Asunto',
      admin: {
        placeholder: 'Ej: Solicitud de información comercial / Alta en Comunidad',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notas y seguimiento',
      admin: {
        rows: 4,
      },
    },
    {
      name: 'notionPageId',
      type: 'text',
      label: 'Notion Page ID',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Identificador interno de sincronización con Notion.',
      },
    },
  ],
}
