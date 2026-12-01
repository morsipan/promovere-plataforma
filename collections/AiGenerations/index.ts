import type { Access, CollectionConfig, Where } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

const canReadOwnOrStaff: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isStaff(user)) return true
  const query: Where = {
    user: { equals: user.id },
  }
  return query
}

export const AiGenerations: CollectionConfig = {
  slug: 'ai-generations',
  labels: {
    singular: 'Generación IA',
    plural: 'Generaciones IA (Itinerarios)',
  },
  admin: {
    useAsTitle: 'destination',
    defaultColumns: ['destination', 'travelMonth', 'travelProfile', 'user', 'createdAt'],
    group: 'CRM - Agentes y Gestión',
    description:
      'Historial de itinerarios inteligentes generados con IA por los agentes de Comunidad Promovêre.',
  },
  access: {
    read: canReadOwnOrStaff,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      label: 'Agente / Usuario',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tool',
          type: 'select',
          enumName: 'enum_ai_gen_tool',
          label: 'Herramienta',
          defaultValue: 'itinerary',
          options: [
            { label: 'Generador de Itinerarios IA', value: 'itinerary' },
            { label: 'Generador de Copies para Redes IA', value: 'social_copy' },
          ],
          admin: { width: '30%' },
        },
        {
          name: 'destination',
          type: 'text',
          label: 'Destino y Noches',
          required: true,
          admin: { width: '70%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'travelMonth',
          type: 'text',
          label: 'Mes de viaje',
          admin: { width: '33%' },
        },
        {
          name: 'travelProfile',
          type: 'text',
          label: 'Perfil del viaje',
          admin: { width: '33%' },
        },
        {
          name: 'hotelType',
          type: 'text',
          label: 'Hotelería / Propiedad',
          admin: { width: '34%' },
        },
      ],
    },
    {
      name: 'includedServices',
      type: 'textarea',
      label: 'Servicios incluidos',
      admin: { rows: 2 },
    },
    {
      name: 'interests',
      type: 'textarea',
      label: 'Intereses y notas adicionales',
      admin: { rows: 2 },
    },
    {
      name: 'resultJson',
      type: 'json',
      label: 'Resultado Estructurado (JSON)',
    },
    {
      name: 'resultText',
      type: 'textarea',
      label: 'Itinerario Completo (Texto listo para copiar)',
      admin: { rows: 10 },
    },
  ],
}
