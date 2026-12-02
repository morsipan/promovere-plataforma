import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

const isInternalTeam = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role && ['admin', 'editor'].includes(user.role))

export const ScoringSettings: GlobalConfig = {
  slug: 'scoring-settings',
  dbName: 'scoring_settings',
  label: 'Scoring e Insignias',
  access: {
    read: () => true,
    update: isInternalTeam,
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
  },
  admin: {
    group: 'Comunidad',
    description:
      'Gestor centralizado y editable de puntos, topes anti-spam, frecuencia de uso e insignias de Comunidad Promovêre.',
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Puntos por Participación y Frecuencia',
      admin: {
        initCollapsed: false,
        description:
          'Definí cuántos puntos suma cada acción de los agentes y operadores dentro de /comunidad/dashboard.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'pollPoints',
              type: 'number',
              label: 'Puntos por responder una encuesta',
              defaultValue: 25,
              min: 0,
              admin: {
                width: '33.3%',
                description: 'Valor por defecto si la encuesta no define otro puntaje.',
              },
            },
            {
              name: 'trainingCompletionPoints',
              type: 'number',
              label: 'Puntos por aprobar capacitación (mini-test)',
              defaultValue: 50,
              min: 0,
              admin: {
                width: '33.3%',
                description: 'Recompensa por defecto al aprobar el mini-test de cierre (+50 pts).',
              },
            },
            {
              name: 'capsuleWatchPoints',
              type: 'number',
              label: 'Puntos por cápsula completada (~5 min)',
              defaultValue: 10,
              min: 0,
              admin: {
                width: '33.3%',
                description: 'Se acredita una sola vez por cápsula finalizada.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'eventParticipationPoints',
              type: 'number',
              label: 'Puntos por eventos / webinars',
              defaultValue: 15,
              min: 0,
              admin: { width: '33.3%' },
            },
            {
              name: 'toolOrDownloadPoints',
              type: 'number',
              label: 'Puntos por descarga / herramienta IA',
              defaultValue: 5,
              min: 0,
              admin: { width: '33.3%' },
            },
            {
              name: 'dailyToolPointsCap',
              type: 'number',
              label: 'Tope diario anti-spam (descargas/IA)',
              defaultValue: 25,
              min: 0,
              admin: {
                width: '33.3%',
                description: 'Máximo de puntos diarios por herramientas y descargas.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'frequencyVisitPoints',
              type: 'number',
              label: 'Puntos por frecuencia / visita activa',
              defaultValue: 15,
              min: 0,
              admin: { width: '50%' },
            },
            {
              name: 'trainingPassPercent',
              type: 'number',
              label: 'Porcentaje mínimo para aprobar mini-test (%)',
              defaultValue: 75,
              min: 50,
              max: 100,
              admin: {
                width: '50%',
                description: 'Ej: 75% equivale a 3 de 4 preguntas correctas.',
              },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Insignia de Encuestas Encadenadas',
      admin: {
        initCollapsed: false,
        description:
          'Configurá el umbral y la insignia automática al completar encuestas en /comunidad/dashboard.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'pollBadgeThreshold',
              type: 'number',
              label: 'Encuestas necesarias para desbloquear insignia',
              defaultValue: 5,
              min: 1,
              admin: { width: '33.3%' },
            },
            {
              name: 'pollBadgeName',
              type: 'text',
              label: 'Nombre de la insignia de encuestas',
              defaultValue: 'Amante de las Encuestas',
              admin: { width: '33.3%' },
            },
            {
              name: 'pollBadgeBonusPoints',
              type: 'number',
              label: 'Bono de puntos al desbloquear insignia',
              defaultValue: 50,
              min: 0,
              admin: { width: '33.3%' },
            },
          ],
        },
      ],
    },
  ],
}
