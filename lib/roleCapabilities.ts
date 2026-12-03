import { Pool } from 'pg'

export type RoleKey = 'admin' | 'editor' | 'mayorista' | 'minorista'

export type CapabilityKey =
  | 'managePagesBlocks'
  | 'manageNewsContent'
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
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: true,
  },
  editor: {
    managePagesBlocks: true,
    manageNewsContent: true,
    manageScoringAndTrainings: true,
    viewAnalyticsAndReports: true,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: false,
  },
  mayorista: {
    managePagesBlocks: false,
    manageNewsContent: false,
    manageScoringAndTrainings: false,
    viewAnalyticsAndReports: false,
    accessAiTools: true,
    accessCommercialTools: true,
    viewMyContracts: true,
  },
  minorista: {
    managePagesBlocks: false,
    manageNewsContent: false,
    manageScoringAndTrainings: false,
    viewAnalyticsAndReports: false,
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
 * - `minorista` jamás puede activar `viewMyContracts`.
 */
export function getLockedCapabilityValue(
  role: RoleKey,
  cap: CapabilityKey,
): boolean | null {
  if (role === 'admin') return true
  if ((role === 'mayorista' || role === 'minorista') && ADMIN_ONLY_SCOPE_KEYS.has(cap)) {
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

const CACHE_TTL_MS = 15_000

const globalForCaps = globalThis as unknown as {
  __promovereCapsPool?: Pool
  __promovereCapsCache?: {
    matrix: RoleCapabilitiesMatrix
    updatedByEmail: string | null
    updatedAt: string | null
    fetchedAt: number
  } | null
}

function getPool(): Pool | null {
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URI
  if (!databaseUrl) return null

  if (!globalForCaps.__promovereCapsPool) {
    globalForCaps.__promovereCapsPool = new Pool({
      connectionString: databaseUrl,
      max: 3,
      ssl:
        databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
          ? undefined
          : { rejectUnauthorized: false },
    })
  }
  return globalForCaps.__promovereCapsPool
}

export function invalidateRoleCapabilitiesCache(): void {
  globalForCaps.__promovereCapsCache = null
}

async function ensureRoleCapabilitiesTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS role_capabilities (
      id SERIAL PRIMARY KEY,
      capabilities_matrix JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_by_email VARCHAR,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)
}

export async function getRoleCapabilitiesState(options?: {
  bypassCache?: boolean
}): Promise<{
  matrix: RoleCapabilitiesMatrix
  updatedByEmail: string | null
  updatedAt: string | null
}> {
  const cached = globalForCaps.__promovereCapsCache
  if (!options?.bypassCache && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      matrix: cached.matrix,
      updatedByEmail: cached.updatedByEmail,
      updatedAt: cached.updatedAt,
    }
  }

  const pool = getPool()
  if (!pool) {
    return {
      matrix: sanitizeRoleCapabilitiesMatrix(DEFAULT_ROLE_CAPABILITIES),
      updatedByEmail: null,
      updatedAt: null,
    }
  }

  try {
    await ensureRoleCapabilitiesTable(pool)
    const res = await pool.query(
      `SELECT capabilities_matrix, updated_by_email, updated_at
       FROM role_capabilities
       ORDER BY id ASC
       LIMIT 1`,
    )

    const row = res.rows?.[0]
    const matrix = sanitizeRoleCapabilitiesMatrix(row?.capabilities_matrix)
    const updatedByEmail = typeof row?.updated_by_email === 'string' ? row.updated_by_email : null
    const updatedAt = row?.updated_at ? new Date(row.updated_at).toISOString() : null

    globalForCaps.__promovereCapsCache = {
      matrix,
      updatedByEmail,
      updatedAt,
      fetchedAt: Date.now(),
    }

    return { matrix, updatedByEmail, updatedAt }
  } catch (err) {
    console.warn('[roleCapabilities] Fallback a defaults por error de lectura:', err)
    return {
      matrix: sanitizeRoleCapabilitiesMatrix(DEFAULT_ROLE_CAPABILITIES),
      updatedByEmail: null,
      updatedAt: null,
    }
  }
}

export async function saveRoleCapabilitiesState(
  rawMatrix: unknown,
  updatedByEmail: string,
): Promise<{
  matrix: RoleCapabilitiesMatrix
  updatedByEmail: string
  updatedAt: string
}> {
  const pool = getPool()
  if (!pool) {
    throw new Error('Base de datos no configurada para guardar capacidades por rol.')
  }

  await ensureRoleCapabilitiesTable(pool)
  const sanitized = sanitizeRoleCapabilitiesMatrix(rawMatrix)
  const safeEmail = updatedByEmail.trim().slice(0, 160) || 'admin'

  const existing = await pool.query(`SELECT id FROM role_capabilities ORDER BY id ASC LIMIT 1`)
  let updatedAt: string

  if (existing.rows && existing.rows.length > 0) {
    const res = await pool.query(
      `UPDATE role_capabilities
       SET capabilities_matrix = $1::jsonb,
           updated_by_email = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING updated_at`,
      [JSON.stringify(sanitized), safeEmail, existing.rows[0].id],
    )
    updatedAt = new Date(res.rows[0].updated_at).toISOString()
  } else {
    const res = await pool.query(
      `INSERT INTO role_capabilities (capabilities_matrix, updated_by_email, updated_at, created_at)
       VALUES ($1::jsonb, $2, NOW(), NOW())
       RETURNING updated_at`,
      [JSON.stringify(sanitized), safeEmail],
    )
    updatedAt = new Date(res.rows[0].updated_at).toISOString()
  }

  globalForCaps.__promovereCapsCache = {
    matrix: sanitized,
    updatedByEmail: safeEmail,
    updatedAt,
    fetchedAt: Date.now(),
  }

  return {
    matrix: sanitized,
    updatedByEmail: safeEmail,
    updatedAt,
  }
}

export async function hasRoleCapability(
  role: string | null | undefined,
  capability: CapabilityKey,
): Promise<boolean> {
  if (!role) return false
  const normalized = role.toLowerCase() as RoleKey
  if (!['admin', 'editor', 'mayorista', 'minorista'].includes(normalized)) {
    return false
  }
  const locked = getLockedCapabilityValue(normalized, capability)
  if (locked !== null) return locked

  const { matrix } = await getRoleCapabilitiesState()
  return Boolean(matrix[normalized]?.[capability])
}

export async function getCapabilitiesForRole(
  role: string | null | undefined,
): Promise<RoleCapabilitiesRow> {
  const normalized = (role || '').toLowerCase() as RoleKey
  if (!['admin', 'editor', 'mayorista', 'minorista'].includes(normalized)) {
    return {
      managePagesBlocks: false,
      manageNewsContent: false,
      manageScoringAndTrainings: false,
      viewAnalyticsAndReports: false,
      accessAiTools: false,
      accessCommercialTools: false,
      viewMyContracts: false,
    }
  }
  const { matrix } = await getRoleCapabilitiesState()
  return matrix[normalized]
}
