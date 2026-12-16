import { Pool } from 'pg'
import {
  DEFAULT_ROLE_CAPABILITIES,
  getLockedCapabilityValue,
  sanitizeRoleCapabilitiesMatrix,
  type CapabilityKey,
  type RoleCapabilitiesMatrix,
  type RoleCapabilitiesRow,
  type RoleKey,
} from './roleCapabilities'

export type {
  CapabilityKey,
  RoleCapabilitiesMatrix,
  RoleCapabilitiesRow,
  RoleKey,
} from './roleCapabilities'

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
    console.warn('[roleCapabilitiesServer] Fallback a defaults por error de lectura:', err)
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
  if (!['admin', 'editor', 'gestor', 'mayorista', 'minorista'].includes(normalized)) {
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
  if (!['admin', 'editor', 'gestor', 'mayorista', 'minorista'].includes(normalized)) {
    return {
      managePagesBlocks: false,
      manageNewsContent: false,
      manageScoringAndTrainings: false,
      viewAnalyticsAndReports: false,
      manageTradePortalItems: false,
      accessAiTools: false,
      accessCommercialTools: false,
      viewMyContracts: false,
    }
  }
  const { matrix } = await getRoleCapabilitiesState()
  return matrix[normalized]
}
