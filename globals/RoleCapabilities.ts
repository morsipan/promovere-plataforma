import type { GlobalConfig } from 'payload'
import { DEFAULT_ROLE_CAPABILITIES } from '../lib/roleCapabilities'

const isAdminOnly = ({ req: { user } }: { req: { user?: any } }) =>
  Boolean(user?.role === 'admin')

export const RoleCapabilities: GlobalConfig = {
  slug: 'role-capabilities',
  dbName: 'role_capabilities',
  label: 'Roles y Capacidades',
  access: {
    read: isAdminOnly,
    update: isAdminOnly,
  },
  admin: {
    // Oculto en el sidebar general para mantener intacta la navegación Sitios / News.
    // Editable desde la sección "Roles y Capacidades" en el Panel de Project Manager.
    hidden: true,
    description:
      'Matriz editable de capacidades por tipo de usuario (admin, editor, mayorista, minorista).',
  },
  fields: [
    {
      name: 'capabilitiesMatrix',
      type: 'json',
      label: 'Matriz de Capacidades por Rol',
      defaultValue: DEFAULT_ROLE_CAPABILITIES,
      admin: {
        description:
          'Configuración persistente de permisos granulares por rol gestionada desde el Panel de Project Manager.',
      },
    },
    {
      name: 'updatedByEmail',
      type: 'text',
      label: 'Última actualización por',
      admin: {
        readOnly: true,
      },
    },
  ],
}
