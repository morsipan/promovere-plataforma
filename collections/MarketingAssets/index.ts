import type { Access, CollectionConfig, Where } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

const canReadMarketingAssets: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isStaff(user)) return true
  const role = (user as any).role
  if (role === 'mayorista' || role === 'minorista') {
    const query: Where = {
      visibleFor: {
        contains: role,
      },
    }
    return query
  }
  return false
}

export const MarketingAssets: CollectionConfig = {
  slug: 'marketing-assets',
  labels: {
    singular: 'Pieza / Video de Marketing',
    plural: 'Banco de Piezas y Videos',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['file', 'title', 'assetType', 'destinationOrBrand', 'updatedAt'],
    group: 'Comunidad',
    description:
      'Repositorio descargable de reels, placas 1:1, stories 9:16 y kits comerciales por destino/marca para los agentes de la Comunidad.',
  },
  access: {
    read: canReadMarketingAssets,
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Pieza / Video',
      required: true,
      admin: {
        placeholder: 'Ej: Reel Caribe Mexicano — Playas y Gastronomía',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'assetType',
          type: 'select',
          enumName: 'enum_mkt_asset_type',
          label: 'Formato / Tipo de Pieza',
          required: true,
          defaultValue: 'image_post',
          options: [
            { label: 'Video vertical / Reel', value: 'video_reel' },
            { label: 'Placa Post 1:1', value: 'image_post' },
            { label: 'Placa Story 9:16', value: 'image_story' },
            { label: 'Kit / Presentación PDF', value: 'kit_pdf' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'destinationOrBrand',
          type: 'select',
          enumName: 'enum_mkt_asset_brand',
          label: 'Destino / Marca',
          required: true,
          defaultValue: 'General',
          options: [
            { label: 'Caribe Mexicano', value: 'Caribe Mexicano' },
            { label: 'Atelier de Hoteles', value: 'Atelier de Hoteles' },
            { label: 'Hoteles Solaris', value: 'Hoteles Solaris' },
            { label: 'Enjoy Travel Group', value: 'Enjoy Travel Group' },
            { label: 'Islas Caimán', value: 'Islas Caimán' },
            { label: 'Xplorer USA', value: 'Xplorer USA' },
            { label: 'Mais Brasil', value: 'Mais Brasil' },
            { label: 'Hellenic Travel Network', value: 'Hellenic Travel Network' },
            { label: 'General', value: 'General' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media',
          label: 'Archivo Descargable (Media)',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'thumbnail',
          type: 'upload',
          relationTo: 'media',
          label: 'Miniatura / Portada (Opcional, ideal para videos)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'suggestedCaption',
      type: 'textarea',
      label: 'Texto sugerido para redes (Caption listo para copiar)',
      admin: {
        rows: 4,
        description:
          'Texto comercial listo para que el agente copie en 1 clic junto con la pieza (nunca incluir tarifas ni precios públicos).',
      },
    },
    {
      name: 'visibleFor',
      type: 'select',
      enumName: 'enum_mkt_asset_vis',
      hasMany: true,
      label: 'Visible para perfiles',
      defaultValue: ['mayorista', 'minorista'],
      options: [
        { label: 'Operadores Mayoristas', value: 'mayorista' },
        { label: 'Agencias Minoristas', value: 'minorista' },
      ],
    },
  ],
}
