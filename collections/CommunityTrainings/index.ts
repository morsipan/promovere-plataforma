import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'

const isInternalTeam = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const CommunityTrainings: CollectionConfig = {
  slug: 'community-trainings',
  labels: {
    singular: 'Capacitación en Cápsulas',
    plural: 'Capacitaciones (Cápsulas)',
  },
  defaultSort: 'order',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['coverImage', 'title', 'brandOrDestination', 'badgeLabel', 'pointsReward', 'isActive'],
    group: 'Comunidad',
    description:
      'Capacitaciones on-demand organizadas en cápsulas cortas (~5 min c/u) con mini-test de cierre (~4 preguntas), puntos de scoring e insignia de experto.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: isInternalTeam,
    update: isInternalTeam,
    delete: isInternalTeam,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/comunidad/dashboard')
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/comunidad/dashboard')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Título de la Capacitación / Tema',
          required: true,
          admin: {
            width: '60%',
            placeholder: 'Ej: Dominá el Caribe Mexicano en 15 minutos',
          },
        },
        {
          name: 'brandOrDestination',
          type: 'text',
          label: 'Marca o Destino Asociado',
          required: true,
          admin: {
            width: '40%',
            placeholder: 'Ej: Caribe Mexicano, Atelier de Hoteles, Grecia...',
          },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Resumen y Objetivo Pedagógico',
      required: true,
      admin: {
        description:
          'Explicá brevemente qué aprenderá el agente en estas cápsulas cortas (sin tarifas ni precios públicos).',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'coverImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen de Portada (Media)',
          admin: { width: '50%' },
        },
        {
          name: 'targetAudience',
          type: 'select',
          enumName: 'enum_ct_audience',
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
          name: 'coverImageUrl',
          type: 'text',
          label: 'URL de Imagen (Respaldo opcional)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'capsules',
      type: 'array',
      label: 'Cápsulas Cortas On-Demand (~5 min c/u)',
      minRows: 1,
      labels: {
        singular: 'Cápsula',
        plural: 'Cápsulas',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Título de la Cápsula',
              required: true,
              admin: { width: '75%' },
            },
            {
              name: 'durationMinutes',
              type: 'number',
              label: 'Duración (min)',
              defaultValue: 5,
              min: 1,
              max: 30,
              admin: { width: '25%' },
            },
          ],
        },
        {
          name: 'summary',
          type: 'textarea',
          label: 'Puntos Clave de la Cápsula',
          admin: { rows: 2 },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'videoUrl',
              type: 'text',
              label: 'URL de Video (YouTube / Vimeo / MP4)',
              admin: { width: '55%' },
            },
            {
              name: 'resourceMedia',
              type: 'upload',
              relationTo: 'media',
              label: 'Material de Apoyo / PDF (Opcional)',
              admin: { width: '45%' },
            },
          ],
        },
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'quizQuestions',
      type: 'array',
      label: 'Mini-Test de Cierre (~4 preguntas clave)',
      minRows: 1,
      labels: {
        singular: 'Pregunta del Mini-Test',
        plural: 'Preguntas del Mini-Test',
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          label: 'Pregunta',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'optionA',
              type: 'text',
              label: 'Opción A',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'optionB',
              type: 'text',
              label: 'Opción B',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'optionC',
              type: 'text',
              label: 'Opción C',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'optionD',
              type: 'text',
              label: 'Opción D (Opcional)',
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'correctOption',
              type: 'select',
              enumName: 'enum_tr_quiz_ans',
              label: 'Respuesta Correcta',
              required: true,
              defaultValue: 'A',
              options: [
                { label: 'Opción A', value: 'A' },
                { label: 'Opción B', value: 'B' },
                { label: 'Opción C', value: 'C' },
                { label: 'Opción D', value: 'D' },
              ],
              admin: { width: '35%' },
            },
            {
              name: 'explanation',
              type: 'textarea',
              label: 'Concepto Clave / Explicación de Cierre',
              admin: { width: '65%', rows: 2 },
            },
          ],
        },
      ],
      admin: { initCollapsed: true },
    },
    // Recompensa e insignia en sidebar
    {
      name: 'badgeLabel',
      type: 'text',
      label: 'Insignia / Certificación al Aprobar',
      required: true,
      defaultValue: 'Experto Certificado',
      admin: {
        position: 'sidebar',
        description: 'Ej: "Experto en Caribe Mexicano" o "Experto en Atelier de Hoteles".',
      },
    },
    {
      name: 'badgeKey',
      type: 'text',
      label: 'Clave de Insignia (slug interno)',
      admin: {
        position: 'sidebar',
        description: 'Ej: experto_caribe_mexicano (si queda vacío se genera automáticamente).',
      },
    },
    {
      name: 'pointsReward',
      type: 'number',
      label: 'Puntos al Aprobar Mini-Test',
      defaultValue: 50,
      min: 0,
      admin: {
        position: 'sidebar',
        description: 'Por defecto +50 pts. Si queda vacío, aplica el valor configurado en Scoring e Insignias.',
      },
    },
    {
      name: 'estimatedTotalMinutes',
      type: 'number',
      label: 'Duración Total Estimada (min)',
      defaultValue: 15,
      min: 1,
      admin: { position: 'sidebar' },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: 'Activa en Comunidad',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden de Visualización',
      defaultValue: 1,
      admin: { position: 'sidebar' },
    },
  ],
}
