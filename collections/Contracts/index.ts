import type { Access, CollectionConfig, Where } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

const canReadContracts: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isStaff(user)) return true
  if ((user as any).role === 'mayorista') {
    const query: Where = {
      agent: {
        equals: user.id,
      },
    }
    return query
  }
  return false
}

export const Contracts: CollectionConfig = {
  slug: 'contracts',
  labels: {
    singular: 'Contrato / Acuerdo',
    plural: 'Contratos y Acuerdos',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'agent', 'brandName', 'status', 'startDate', 'endDate'],
    group: 'CRM - Agentes y Gestión',
    description:
      'Gestión privada de contratos y acuerdos comerciales vinculados a agencias/mayoristas. Nunca visible de forma pública.',
  },
  access: {
    read: canReadContracts,
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título del Contrato / Acuerdo',
      required: true,
      admin: {
        placeholder: 'Ej: Acuerdo Comercial Caribe Mexicano 2026',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'agent',
          type: 'relationship',
          relationTo: 'users',
          label: 'Agencia / Operador Mayorista',
          required: true,
          admin: {
            width: '50%',
            description: 'Solo este usuario (si es mayorista) podrá visualizar el acuerdo en el portal privado.',
          },
        },
        {
          name: 'status',
          type: 'select',
          label: 'Estado',
          required: true,
          defaultValue: 'activo',
          options: [
            { label: 'Activo', value: 'activo' },
            { label: 'En renovación', value: 'en_renovacion' },
            { label: 'Pendiente', value: 'pendiente' },
            { label: 'Vencido', value: 'vencido' },
          ],
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'representation',
          type: 'relationship',
          relationTo: 'representations',
          label: 'Marca / Representación (opcional)',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'brandName',
          type: 'text',
          label: 'Nombre de Marca / Destino',
          admin: {
            width: '50%',
            placeholder: 'Ej: Atelier de Hoteles, Caribe Mexicano...',
            description: 'Útil si la marca no figura en la colección de Representaciones.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          label: 'Fecha de alta',
          admin: {
            width: '50%',
            date: {
              pickerAppearance: 'dayOnly',
              displayFormat: 'dd/MM/yyyy',
            },
          },
        },
        {
          name: 'endDate',
          type: 'date',
          label: 'Fecha de vencimiento',
          admin: {
            width: '50%',
            date: {
              pickerAppearance: 'dayOnly',
              displayFormat: 'dd/MM/yyyy',
            },
          },
        },
      ],
    },
    {
      name: 'operationalConditions',
      type: 'textarea',
      label: 'Condiciones operativas y notas del acuerdo',
      admin: {
        rows: 4,
        description:
          'Resumen de condiciones operativas, alcance y notas visibles para la agencia mayorista en "Mis Contratos".',
      },
    },
    {
      name: 'attachment',
      type: 'upload',
      relationTo: 'media',
      label: 'Adjunto PDF del Contrato / Acuerdo (opcional)',
      admin: {
        description: 'Archivo PDF descargable para el mayorista vinculado a este acuerdo.',
      },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notas internas (solo equipo Promovêre)',
      access: {
        read: ({ req: { user } }) => isStaff(user),
      },
      admin: {
        rows: 4,
        description: 'Comentarios comerciales internos. Este campo nunca se expone al usuario mayorista.',
      },
    },
  ],
}
