import type { Field } from 'payload'

/**
 * Campo UI contextual reutilizable (sin columna en BD) que muestra en la cabecera
 * de cada bloque/módulo el enlace "¿Por qué y cómo usar este módulo? · Guía y medidas"
 * y abre su ficha interactiva en un modal sin enviar el formulario de Payload.
 */
export function createModuleHelpField(moduleSlug: string): Field {
  return {
    name: `moduleHelp_${moduleSlug}`,
    type: 'ui',
    admin: {
      components: {
        Field: '/components/admin/ModuleHelpTrigger#ModuleHelpTrigger',
      },
      custom: {
        moduleSlug,
      },
    },
  }
}
