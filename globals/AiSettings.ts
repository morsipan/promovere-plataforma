import type { GlobalConfig } from 'payload'

const isAdminOnly = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role === 'admin')

export const GEMINI_MODEL_OPTIONS = [
  {
    label: 'Gemini 3.5 Flash-Lite — Rápido y económico (Recomendado)',
    value: 'gemini-3.5-flash-lite',
    description:
      'Modelo vigente recomendado por Google AI Studio: alta velocidad, respuesta estable y mínimo consumo de tokens para Itinerarios y Copies IA.',
  },
  {
    label: 'Gemini 3.5 Flash — Balanceado (Alta calidad)',
    value: 'gemini-3.5-flash',
    description:
      'Excelente calidad de redacción comercial con velocidad ágil. Si experimenta alta demanda, hace fallback automático a Flash-Lite.',
  },
  {
    label: 'Gemini 3.8 Flash — Avanzado',
    value: 'gemini-3.8-flash',
    description:
      'Mayor capacidad de elaboración para propuestas complejas. Incluye fallback automático si presenta picos de demanda.',
  },
  {
    label: 'Gemini Flash-Lite Latest — Alias siempre vigente',
    value: 'gemini-flash-lite-latest',
    description:
      'Apunta automáticamente a la última versión estable ligera publicada por Google AI.',
  },
] as const

export type PresetGeminiModel = (typeof GEMINI_MODEL_OPTIONS)[number]['value']

export const AiSettings: GlobalConfig = {
  slug: 'ai-settings',
  dbName: 'ai_settings',
  label: 'Integración Gemini IA',
  access: {
    read: isAdminOnly,
    update: isAdminOnly,
  },
  admin: {
    hidden: true,
    description:
      'Configuración interna del modelo activo de Gemini IA para las herramientas inteligentes de Comunidad Promovêre.',
  },
  fields: [
    {
      name: 'activeGeminiModel',
      type: 'select',
      enumName: 'enum_ai_settings_active_gemini_model',
      label: 'Modelo Gemini Activo',
      defaultValue: 'gemini-3.5-flash-lite',
      required: true,
      options: GEMINI_MODEL_OPTIONS.map((opt) => ({
        label: opt.label,
        value: opt.value,
      })),
      admin: {
        description:
          'Modelo principal seleccionado por el Project Manager para las herramientas de Itinerarios y Copies IA.',
      },
    },
    {
      name: 'customGeminiModel',
      type: 'text',
      label: 'Override Manual de Modelo (Opcional)',
      validate: (val: unknown) => {
        if (val === null || val === undefined || String(val).trim() === '') return true
        const trimmed = String(val).trim()
        if (!/^[a-zA-Z0-9._-]{2,80}$/.test(trimmed)) {
          return 'Usá un identificador de modelo válido (solo letras, números, puntos, guiones o guion bajo).'
        }
        return true
      },
      admin: {
        placeholder: 'Ej: gemini-3.5-flash-lite (dejar vacío para usar el selector superior)',
        description:
          'Si se completa, tiene prioridad sobre el desplegable para probar un identificador de modelo futuro sin tocar el código.',
      },
    },
  ],
}
