import type { CollectionConfig } from 'payload'

const isStaff = (user: any): boolean =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const CommunityPolls: CollectionConfig = {
  slug: 'community-polls',
  labels: {
    singular: 'Encuesta Rápida',
    plural: 'Encuestas Rápidas',
  },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'categoryTag', 'pointsReward', 'isActive', 'expiresAt'],
    group: 'Comunidad',
    description:
      'Encuestas rápidas del mes para el portal de Comunidad. Al votar, el agente suma puntos de scoring y enriquece sus etiquetas de interés.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => isStaff(user),
    delete: ({ req: { user } }) => Boolean((user as any)?.role === 'admin'),
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      label: 'Pregunta de la Encuesta',
      required: true,
      admin: {
        placeholder: 'Ej: ¿Qué destinos de lujo te están pidiendo más tus pasajeros para 2027?',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Descripción / Consigna Breve (opcional)',
      admin: {
        placeholder: 'Contexto breve para orientar al agente al responder la encuesta.',
      },
    },
    {
      name: 'targetAudience',
      type: 'select',
      enumName: 'enum_cp_audience',
      label: 'Audiencia Objetivo',
      defaultValue: 'ambos',
      options: [
        { label: 'Para Ambos (Minoristas y Mayoristas)', value: 'ambos' },
        { label: 'Solo Minoristas', value: 'minorista' },
        { label: 'Solo Mayoristas', value: 'mayorista' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'categoryTag',
          type: 'select',
          enumName: 'enum_community_polls_category_tag',
          label: 'Etiqueta de Interés Asociada',
          options: [
            { label: 'Turismo de Lujo / Tailor Made', value: 'lujo' },
            { label: 'Caribe / México', value: 'caribe' },
            { label: 'Brasil', value: 'brasil' },
            { label: 'Europa / Grecia y Turquía', value: 'europa' },
            { label: 'Estados Unidos', value: 'usa' },
            { label: 'All Inclusive', value: 'all_inclusive' },
            { label: 'Solo Adultos', value: 'solo_adultos' },
            { label: 'Familiar', value: 'familiar' },
            { label: 'Grupos, MICE y Bodas', value: 'grupos_bodas' },
            { label: 'Circuitos y Experiencias', value: 'cruceros_circuitos' },
          ],
          admin: {
            width: '50%',
            description:
              'Al votar, esta etiqueta se agrega automáticamente al campo Intereses del agente si aún no la tenía.',
          },
        },
        {
          name: 'pointsReward',
          type: 'number',
          label: 'Puntos de Scoring al Responder',
          defaultValue: 25,
          min: 0,
          max: 500,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'options',
      type: 'array',
      label: 'Opciones de Respuesta',
      minRows: 2,
      maxRows: 8,
      required: true,
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Texto de la opción',
          required: true,
        },
        {
          name: 'votesCount',
          type: 'number',
          label: 'Cantidad de votos',
          defaultValue: 0,
          min: 0,
          admin: {
            readOnly: true,
          },
        },
      ],
      admin: { initCollapsed: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'isActive',
          type: 'checkbox',
          label: 'Encuesta Activa',
          defaultValue: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'expiresAt',
          type: 'date',
          label: 'Fecha de cierre / vencimiento (opcional)',
          admin: {
            width: '50%',
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'dd/MM/yyyy HH:mm',
            },
          },
        },
      ],
    },
    {
      name: 'votedUsers',
      type: 'json',
      label: 'Registro interno de votos por usuario',
      access: {
        read: ({ req: { user } }) => isStaff(user),
      },
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
}
