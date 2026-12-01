import type { CollectionConfig } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const FlyerTemplates: CollectionConfig = {
  slug: 'flyer-templates',
  labels: {
    singular: 'Base de Placa / Flyer',
    plural: 'Bases para Generador de Placas',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['backgroundImage', 'name', 'aspectRatio', 'accentColor', 'updatedAt'],
    group: 'Comunidad',
    description:
      'Imágenes base limpias (1080×1080 y 1080×1920) para que los agentes personalicen y descarguen sus placas en el navegador.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nombre de la Base',
      required: true,
      admin: {
        placeholder: 'Ej: Base Caribe — Formato Story 9:16',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'aspectRatio',
          type: 'select',
          enumName: 'enum_flyer_ratio',
          label: 'Formato / Relación de Aspecto',
          required: true,
          defaultValue: 'post_1_1',
          options: [
            { label: 'Post Cuadrado 1:1 (1080×1080)', value: 'post_1_1' },
            { label: 'Story Vertical 9:16 (1080×1920)', value: 'story_9_16' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'accentColor',
          type: 'select',
          enumName: 'enum_flyer_accent',
          label: 'Color de Acento',
          required: true,
          defaultValue: '#3cac59',
          options: [
            { label: 'Verde Corporativo (#3cac59)', value: '#3cac59' },
            { label: 'Azul Brillante (#1b87c7)', value: '#1b87c7' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'overlayOpacity',
          type: 'number',
          label: 'Oscurecimiento / Overlay (0 a 80%)',
          min: 0,
          max: 80,
          defaultValue: 35,
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen Base Limpia (Media)',
      admin: {
        description:
          'Fotografía de fondo con zona segura para textos y logo de agencia.',
      },
    },
    {
      name: 'defaultHeadline',
      type: 'text',
      label: 'Titular de Ejemplo Inicial (sin precios)',
      defaultValue: 'Descubrí experiencias únicas en el Caribe',
      admin: {
        description:
          'Texto orientativo precargado al seleccionar esta base (nunca incluir precios ni tarifas).',
      },
    },
  ],
}
