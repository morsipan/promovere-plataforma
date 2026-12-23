import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { hasRoleCapability } from '../lib/roleCapabilitiesServer'

const canManageScoring = ({ req: { user } }: { req: { user?: any } }) =>
  hasRoleCapability(user?.role, 'manageScoringAndTrainings')

export const ScoringSettings: GlobalConfig = {
  slug: 'scoring-settings',
  dbName: 'scoring_settings',
  label: 'Scoring e Insignias',
  access: {
    read: () => true,
    update: canManageScoring,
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
        initCollapsed: true,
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
              admin: { width: '33.3%' },
            },
            {
              name: 'gestorContentUploadPoints',
              type: 'number',
              label: 'Puntos por carga de material (Rol Gestor)',
              defaultValue: 5,
              min: 0,
              admin: {
                width: '33.3%',
                description:
                  'Puntos acreditados al rol Gestor al subir o publicar nuevo contenido en el Portal Trade (+5 pts por carga).',
              },
            },
            {
              name: 'trainingPassPercent',
              type: 'number',
              label: 'Porcentaje mínimo para aprobar mini-test (%)',
              defaultValue: 75,
              min: 50,
              max: 100,
              admin: {
                width: '33.3%',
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
        initCollapsed: true,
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
    {
      type: 'collapsible',
      label: 'Catálogo Editable de Insignias (Existentes y Nuevas)',
      admin: {
        initCollapsed: true,
        description:
          'Editá las 7 insignias oficiales o agregá nuevas insignias con su propia imagen (Media), criterio y estado activo.',
      },
      fields: [
        {
          name: 'badgesCatalog',
          type: 'array',
          label: 'Insignias de la Comunidad',
          labels: {
            singular: 'Insignia',
            plural: 'Insignias',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Nombre / Título de la Insignia',
                  required: true,
                  admin: { width: '45%' },
                },
                {
                  name: 'key',
                  type: 'text',
                  label: 'Clave Única (slug interno)',
                  required: true,
                  admin: {
                    width: '35%',
                    description: 'Ej: amante_encuestas, experto_caribe_mexicano.',
                  },
                },
                {
                  name: 'isActive',
                  type: 'checkbox',
                  label: 'Activa',
                  defaultValue: true,
                  admin: { width: '20%' },
                },
              ],
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Descripción / Criterio de Desbloqueo',
              admin: { rows: 2 },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'ruleType',
                  type: 'select',
                  enumName: 'enum_ss_badge_rule',
                  label: 'Tipo de Regla / Asignación',
                  defaultValue: 'manual',
                  options: [
                    { label: 'Cantidad de Encuestas', value: 'polls_count' },
                    { label: 'Capacitación / Mini-Test Aprobado', value: 'training_pass' },
                    { label: 'Frecuencia / Participación Activa', value: 'frequency' },
                    { label: 'Campañas / Promo Select', value: 'campaigns' },
                    { label: 'Asignación Manual / Destacado', value: 'manual' },
                  ],
                  admin: { width: '40%' },
                },
                {
                  name: 'threshold',
                  type: 'number',
                  label: 'Umbral (opcional)',
                  min: 0,
                  admin: {
                    width: '30%',
                    description: 'Ej: 5 encuestas.',
                  },
                },
                {
                  name: 'bonusPoints',
                  type: 'number',
                  label: 'Bono de Puntos (opcional)',
                  defaultValue: 0,
                  min: 0,
                  admin: { width: '30%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'badgeImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Imagen de la Insignia (Media — SVG / PNG)',
                  admin: {
                    width: '60%',
                    description: 'Se muestra con object-contain en el encabezado y medallero de Comunidad.',
                  },
                },
                {
                  name: 'fallbackSvgPath',
                  type: 'text',
                  label: 'Ruta SVG de Respaldo Local (opcional)',
                  admin: {
                    width: '40%',
                    placeholder: '/assets/badges/estrella.svg',
                  },
                },
              ],
            },
          ],
          admin: { initCollapsed: true },
        },
      ],
    },
  ],
}
