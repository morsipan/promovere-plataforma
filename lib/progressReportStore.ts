import { Pool } from 'pg'

export interface ProgressReportOverrides {
  stageProgress: number | null
  executiveNote: string
  itemStatuses: Record<string, string>
  itemNotes: Record<string, string>
  updatedBy: string | null
  updatedAt: string | null
}

export const EMPTY_PROGRESS_OVERRIDES: ProgressReportOverrides = {
  stageProgress: null,
  executiveNote: '',
  itemStatuses: {},
  itemNotes: {},
  updatedBy: null,
  updatedAt: null,
}

const globalForPg = globalThis as unknown as {
  __promovereProgressPool?: Pool
}

function getPool(): Pool | null {
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URI
  if (!databaseUrl) return null

  if (!globalForPg.__promovereProgressPool) {
    globalForPg.__promovereProgressPool = new Pool({
      connectionString: databaseUrl,
      max: 3,
      ssl:
        databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
          ? undefined
          : { rejectUnauthorized: false },
    })
  }
  return globalForPg.__promovereProgressPool
}

async function ensureTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS project_progress_overrides (
      id INTEGER PRIMARY KEY DEFAULT 1,
      stage_progress INTEGER,
      executive_note TEXT,
      item_statuses JSONB NOT NULL DEFAULT '{}'::jsonb,
      item_notes JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_by VARCHAR,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)
}

function sanitizeStringRecord(input: unknown): Record<string, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {}
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (typeof k === 'string' && typeof v === 'string') {
      const key = k.trim().slice(0, 160)
      const val = v.trim().slice(0, 1000)
      if (key && val) out[key] = val
    }
  }
  return out
}

export async function getProgressReportOverrides(): Promise<ProgressReportOverrides> {
  const pool = getPool()
  if (!pool) return { ...EMPTY_PROGRESS_OVERRIDES }

  try {
    await ensureTable(pool)
    const res = await pool.query(
      `SELECT stage_progress, executive_note, item_statuses, item_notes, updated_by, updated_at
       FROM project_progress_overrides
       WHERE id = 1
       LIMIT 1`,
    )
    if (!res.rows || res.rows.length === 0) {
      return { ...EMPTY_PROGRESS_OVERRIDES }
    }
    const row = res.rows[0]
    return {
      stageProgress:
        typeof row.stage_progress === 'number' && Number.isFinite(row.stage_progress)
          ? Math.max(0, Math.min(100, Math.round(row.stage_progress)))
          : null,
      executiveNote: typeof row.executive_note === 'string' ? row.executive_note : '',
      itemStatuses: sanitizeStringRecord(row.item_statuses),
      itemNotes: sanitizeStringRecord(row.item_notes),
      updatedBy: typeof row.updated_by === 'string' ? row.updated_by : null,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    }
  } catch (err) {
    console.error('[progressReportStore] Error leyendo overrides:', err)
    return { ...EMPTY_PROGRESS_OVERRIDES }
  }
}

export async function saveProgressReportOverrides(
  input: {
    stageProgress?: number | null
    executiveNote?: string
    itemStatuses?: Record<string, string>
    itemNotes?: Record<string, string>
  },
  updatedBy: string,
): Promise<ProgressReportOverrides> {
  const pool = getPool()
  if (!pool) {
    throw new Error('Base de datos no configurada para guardar el reporte.')
  }

  await ensureTable(pool)

  const stageProgress =
    typeof input.stageProgress === 'number' && Number.isFinite(input.stageProgress)
      ? Math.max(0, Math.min(100, Math.round(input.stageProgress)))
      : null
  const executiveNote =
    typeof input.executiveNote === 'string' ? input.executiveNote.trim().slice(0, 4000) : ''
  const itemStatuses = sanitizeStringRecord(input.itemStatuses)
  const itemNotes = sanitizeStringRecord(input.itemNotes)
  const safeUpdatedBy = updatedBy.trim().slice(0, 160) || 'admin'

  const res = await pool.query(
    `INSERT INTO project_progress_overrides
       (id, stage_progress, executive_note, item_statuses, item_notes, updated_by, updated_at)
     VALUES (1, $1, $2, $3::jsonb, $4::jsonb, $5, NOW())
     ON CONFLICT (id) DO UPDATE SET
       stage_progress = EXCLUDED.stage_progress,
       executive_note = EXCLUDED.executive_note,
       item_statuses = EXCLUDED.item_statuses,
       item_notes = EXCLUDED.item_notes,
       updated_by = EXCLUDED.updated_by,
       updated_at = NOW()
     RETURNING stage_progress, executive_note, item_statuses, item_notes, updated_by, updated_at`,
    [
      stageProgress,
      executiveNote,
      JSON.stringify(itemStatuses),
      JSON.stringify(itemNotes),
      safeUpdatedBy,
    ],
  )

  const row = res.rows[0]
  return {
    stageProgress: typeof row.stage_progress === 'number' ? row.stage_progress : null,
    executiveNote: typeof row.executive_note === 'string' ? row.executive_note : '',
    itemStatuses: sanitizeStringRecord(row.item_statuses),
    itemNotes: sanitizeStringRecord(row.item_notes),
    updatedBy: typeof row.updated_by === 'string' ? row.updated_by : null,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
  }
}
