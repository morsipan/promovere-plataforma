/**
 * Módulo puro (client-safe) de tipos, constantes e invariantes de Roles y Capacidades.
 * No importa `pg` ni módulos de Node.js para que pueda usarse de forma segura en componentes cliente.
 * Para acceso a base de datos (PostgreSQL), usar `lib/roleCapabilitiesServer.ts` exclusivamente en servidor.
 */

export type RoleKey = 'admin' | 'editor' | 'gestor' | 'mayorista' | 'minorista'

export type CapabilityKey =
  | 'managePagesBlocks'
  | 'manageNewsContent'
  | 'manageTradePortalItems'
  | 'accessAiTools'
  | 'accessCommercialTools'
  | 'viewMyContracts'
  | 'manageScoringAndTrainings'
  | 'viewAnalyticsAndReports'

export type RoleCapabilitiesRow = Record<CapabilityKey, boolean>
export type RoleCapabilitiesMatrix = Record<RoleKey, RoleCapabilitiesRow>

export interface CapabilityDefinition {
  key: CapabilityKey
  label: string
  description: string
  scope: 'admin' | 'comunidad'
}

export interface RoleDefinition {
  key: RoleKey
  label: string
  shortLabel: string
  description: string
  accent: string
  bg: string
}

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    key: 'admin',
    label: 'Administrador / Project Manager (admin)',
    shortLabel: 'Admin',
    description: 'Control total del CMS, usuarios, integraciones y reportes ejecutivos.',
    accent: '#1b87c7',
    bg: '#eff6ff',
  },
  {
    key: 'editor',
    label: 'Editor de Contenidos (editor)',
    shortLabel: 'Editor',
    description: 'Equipo interno de Promovêre con acceso al CMS (/admin) según capacidades habilitadas.',
    accent: '#3cac59',
    bg: '#ecfdf5',
  },
  {
    key: 'gestor',
    label: 'Gestor Portal Trade (gestor)',
    shortLabel: 'Gestor',
    description:
      'Gestión operativa desde /comunidad/dashboard (Promos, Eventos, Webinars, Promo Select y Cápsulas) sin acceso destructivo a Sitios ni Contratos.',
    accent: '#1b87c7',
    bg: '#f0f7fc',
  },
  {
    key: 'mayorista',
    label: 'Operador Mayorista (mayorista)',
    shortLabel: 'Mayorista',
    description: 'Socio comercial mayorista en Comunidad B2B (acceso exclusivo a Mis Contratos).',
    accent: '#4d4e4f',
    bg: '#f3f4f6',
  },
  {
    key: 'minorista',
    label: 'Agencia Minorista (minorista)',
    shortLabel: 'Minorista',
    description: 'Agencia de viajes minorista en Comunidad B2B (sin acceso a contratos ni /admin).',
    accent: '#6b7280',
    bg: '#f9f9f9',
  },
]

export const CAPABILITY_DEFINITIONS: CapabilityDefinition[] = [
  {
    key: 'managePagesBlocks',
    label: 'Gestión de Páginas y Bloques',
    description: 'Crear y editar páginas institucionales y bloques modulares en Sitios.',
    scope: 'admin',
  },
  {
    key: 'manageNewsContent',
    label: 'Gestión de Blog, Prensa y Contenidos',
    description: 'Crear y editar artículos de Blog, coberturas de Prensa y Contenidos de Comunidad.',
    scope: 'admin',
  },
  {
    key: 'manageScoringAndTrainings',
    label: 'Scoring, Encuestas y Capacitaciones',
    description: 'Administrar parámetros de puntuación, insignias, encuestas y capacitaciones.',
    scope: 'admin',
  },
  {
    key: 'viewAnalyticsAndReports',
    label: 'Analíticas 360° y Reportes',
    description: 'Consultar el panel de Analíticas 360° dentro de /admin.',
    scope: 'admin',
  },
  {
    key: 'manageTradePortalItems',
    label: 'Alta Visual en Portal Trade',
    description:
      'Crear promociones, eventos, webinars, operadores Promo Select y cápsulas cortas mediante botón "+ Nuevo" en /comunidad/dashboard.',
    scope: 'comunidad',
  },
  {
    key: 'accessAiTools',
    label: 'Herramientas Inteligentes (IA)',
    description: 'Usar Generador de Itinerarios IA y Generador de Copies IA en Comunidad.',
    scope: 'comunidad',
  },
  {
    key: 'accessCommercialTools',
    label: 'Herramientas Comerciales',
    description: 'Usar Generador de Placas, Kit de Marketing y recursos comerciales en Comunidad.',
    scope: 'comunidad',
  },
  {
    key: 'viewMyContracts',
    label: 'Visibilidad de Mis Contratos',
    description: 'Acceder a la sección privada Mis Contratos (restringido a Mayoristas; jamás Minoristas).',
    scope: 'comunidad',
  },
]

export const DEFAULT_ROLE_CAPABILITIES: RoleCapabilitiesMatrix = {
  admin: {
    managePagesBlocks: true,
    manageNewsContent: true,
    manageScoringAndTrainings: true,
    viewAnalyticsAndReports: true,
    manageTradePortalItems: true,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: true,
  },
  editor: {
    managePagesBlocks: true,
    manageNewsContent: true,
    manageScoringAndTrainings: true,
    viewAnalyticsAndReports: true,
    manageTradePortalItems: false,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: false,
  },
  gestor: {
    managePagesBlocks: false,
    manageNewsContent: false,
    manageScoringAndTrainings: false,
    viewAnalyticsAndReports: false,
    manageTradePortalItems: true,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: false,
  },
  mayorista: {
    managePagesBlocks: false,
    manageNewsContent: false,
    manageScoringAndTrainings: false,
    viewAnalyticsAndReports: false,
    manageTradePortalItems: false,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: true,
  },
  minorista: {
    managePagesBlocks: false,
    manageNewsContent: false,
    manageScoringAndTrainings: false,
    viewAnalyticsAndReports: false,
    manageTradePortalItems: false,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: false,
  },
}

const ADMIN_ONLY_SCOPE_KEYS: ReadonlySet<CapabilityKey> = new Set([
  'managePagesBlocks',
  'manageNewsContent',
  'manageScoringAndTrainings',
  'viewAnalyticsAndReports',
])

/**
 * Invariantes de seguridad obligatorias que nunca pueden romperse desde la UI ni la API:
 * - `admin` conserva siempre control total para evitar bloqueo de superadmin/PM.
 * - `mayorista` y `minorista` jamás obtienen capacidades internas de `/admin`.
 * - `minorista` y `editor` jamás pueden activar `viewMyContracts`.
 */
export function getLockedCapabilityValue(
  role: RoleKey,
  cap: CapabilityKey,
): boolean | null {
  if (role === 'admin') return true
  if ((role === 'mayorista' || role === 'minorista' || role === 'gestor') && ADMIN_ONLY_SCOPE_KEYS.has(cap)) {
    return false
  }
  if ((role === 'minorista' || role === 'mayorista') && cap === 'manageTradePortalItems') {
    return false
  }
  if (role === 'gestor' && cap === 'viewMyContracts') {
    return false
  }
  if (role === 'minorista' && cap === 'viewMyContracts') {
    return false
  }
  if (role === 'editor' && cap === 'viewMyContracts') {
    return false
  }
  return null
}

export function sanitizeRoleCapabilitiesMatrix(raw: unknown): RoleCapabilitiesMatrix {
  const input = raw && typeof raw === 'object' ? (raw as Record<string, any>) : {}
  const result = {} as RoleCapabilitiesMatrix

  for (const roleDef of ROLE_DEFINITIONS) {
    const role = roleDef.key
    const roleInput =
      input[role] && typeof input[role] === 'object' ? (input[role] as Record<string, unknown>) : {}
    const row = {} as RoleCapabilitiesRow

    for (const capDef of CAPABILITY_DEFINITIONS) {
      const cap = capDef.key
      const locked = getLockedCapabilityValue(role, cap)
      if (locked !== null) {
        row[cap] = locked
      } else if (typeof roleInput[cap] === 'boolean') {
        row[cap] = roleInput[cap] as boolean
      } else {
        row[cap] = DEFAULT_ROLE_CAPABILITIES[role][cap]
      }
    }

    result[role] = row
  }

  return result
}
