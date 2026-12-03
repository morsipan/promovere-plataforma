import type { GlobalConfig } from 'payload'

const isAdminOnly = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role === 'admin')

export const GEMINI_MODEL_OPTIONS = [
  {
    label: 'Gemini 2.5 Flash — Resolutivo y económico (Recomendado)',
    value: 'gemini-2.5-flash',
    description:
      'Equilibrio óptimo entre calidad comercial, velocidad de respuesta y bajo consumo de tokens. Recomendado para uso diario en Itinerarios y Copies.',
  },
  {
    label: 'Gemini 2.5 Flash-Lite — Ultra liviano y veloz',
    value: 'gemini-2.5-flash-lite',
    description:
      'Máxima velocidad y costo mínimo por consulta. Ideal para alto volumen de copies breves o pruebas intensivas.',
  },
  {
    label: 'Gemini 2.5 Pro — Uso puntual avanzado',
    value: 'gemini-2.5-pro',
    description:
      'Mayor capacidad de razonamiento y redacción compleja para casos puntuales. Consumo de tokens más elevado.',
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
    // Oculto en el sidebar general para preservar intacta la estructura de navegación (Sitios / News).
    // Se gestiona desde la tarjeta "Integración Gemini IA" del Panel de Project Manager y en /admin/globals/ai-settings.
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
      defaultValue: 'gemini-2.5-flash',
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
