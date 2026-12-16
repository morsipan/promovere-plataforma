import type { Access, CollectionConfig, Where } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

const canReadPromoSelectLinks: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isStaff(user) || user.role === 'gestor') return true

  const query: Where = {
    or: [
      { status: { equals: 'approved' } },
      { mayoristaUser: { equals: user.id } },
    ],
  }
  return query
}

export const PromoSelectLinks: CollectionConfig = {
  slug: 'promo-select-links',
  labels: {
    singular: 'Enlace Promo Select',
    plural: 'Vidriera Promo Select',
  },
  admin: {
    useAsTitle: 'campaignTitle',
    defaultColumns: ['campaignTitle', 'mayoristaUser', 'brandOrRep', 'status', 'updatedAt'],
    group: 'Comunidad',
    description:
      'Vidriera "Dónde Comprar — Operadores Oficiales Promo Select". Los mayoristas con insignia Promo Select pueden proponer enlaces (pendientes de aprobación comercial).',
  },
  access: {
    read: canReadPromoSelectLinks,
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'campaignTitle',
      type: 'text',
      label: 'Título de la Campaña / Producto',
      required: true,
      admin: {
        placeholder: 'Ej: Especial Promo Week — Atelier Playa Mujeres',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'mayoristaUser',
          type: 'relationship',
          relationTo: 'users',
          label: 'Operador Mayorista Oficial',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'status',
          type: 'select',
          enumName: 'enum_promo_select_links_status',
          label: 'Estado de Publicación',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Pendiente de aprobación', value: 'pending' },
            { label: 'Aprobado (Visible en Vidriera)', value: 'approved' },
            { label: 'Vencido / Oculto', value: 'expired' },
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
          name: 'brandOrRep',
          type: 'relationship',
          relationTo: 'representations',
          label: 'Marca / Representación vinculada',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'brandName',
          type: 'text',
          label: 'Nombre de Marca (si no figura en Representaciones)',
          admin: {
            width: '50%',
            placeholder: 'Ej: Atelier de Hoteles, Hoteles Solaris, Caribe Mexicano...',
          },
        },
      ],
    },
    {
      name: 'externalPromoUrl',
      type: 'text',
      label: 'URL Directa en la web del Mayorista',
      required: true,
      admin: {
        placeholder: 'https://www.operador.com/promo-week-atelier',
        description:
          'URL directa a la landing o paquete cargado en el sitio del operador mayorista oficial.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'targetAudience',
          type: 'select',
          enumName: 'enum_psl_audience',
          label: 'Audiencia / Alcance',
          defaultValue: 'ambos',
          options: [
            { label: 'Para Ambos (Minoristas y Mayoristas)', value: 'ambos' },
            { label: 'Para Minoristas', value: 'minorista' },
            { label: 'Para Mayoristas', value: 'mayorista' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen / Logo del Operador (Media, Opcional)',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
