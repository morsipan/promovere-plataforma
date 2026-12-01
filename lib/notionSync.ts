/**
 * Promovêre CRM — Servicio de Sincronización con Notion API v1
 *
 * Variables de entorno requeridas:
 * - NOTION_API_KEY: Secret de integración interna de Notion (secret_... o ntn_...)
 * - NOTION_DATABASE_ID: ID de la base de datos de Notion para Agentes/Usuarios
 * - NOTION_INQUIRIES_DATABASE_ID: (Opcional) ID de base de datos para Consultas/Solicitudes
 * - NOTION_WEBHOOK_SECRET: (Opcional) Token compartido para validar webhooks entrantes
 */

const NOTION_API_BASE = 'https://api.notion.com/v1'
const NOTION_VERSION = '2022-06-28'

export type NotionSyncStatus =
  | 'created'
  | 'updated'
  | 'skipped_not_configured'
  | 'error'

export interface NotionSyncResult {
  status: NotionSyncStatus
  notionPageId?: string
  error?: string
}

export interface SyncableUserDoc {
  id: string | number
  email?: string | null
  name?: string | null
  firstName?: string | null
  lastName?: string | null
  agencyName?: string | null
  company?: string | null
  whatsapp?: string | null
  phone?: string | null
  country?: string | null
  role?: string | null
  interests?: string[] | null
  tags?: Array<string | { tag?: string | null }> | null
  approvalStatus?: 'pending' | 'approved' | 'rejected' | string | null
  registeredAt?: string | null
  createdAt?: string | null
  notionPageId?: string | null
}

export interface SyncableInquiryDoc {
  id: string | number
  name?: string | null
  email?: string | null
  agencyName?: string | null
  reason?: string | null
  source?: string | null
  status?: string | null
  notes?: string | null
  notionPageId?: string | null
}

export function isNotionConfigured(databaseIdOverride?: string): boolean {
  const apiKey = process.env.NOTION_API_KEY?.trim()
  const dbId = (databaseIdOverride || process.env.NOTION_DATABASE_ID)?.trim()
  return Boolean(apiKey && dbId)
}

function normalizeTagList(
  tags?: Array<string | { tag?: string | null }> | null
): string[] {
  if (!Array.isArray(tags)) return []
  return tags
    .map((item) => (typeof item === 'string' ? item : item?.tag || ''))
    .map((s) => s.trim())
    .filter(Boolean)
}

function buildFullName(user: SyncableUserDoc): string {
  const composed = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  return composed || (user.name || '').trim() || (user.email || 'Agente sin nombre')
}

async function notionFetch(path: string, method: 'POST' | 'PATCH', body: unknown) {
  const apiKey = process.env.NOTION_API_KEY?.trim()
  const res = await fetch(`${NOTION_API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = (data as any)?.message || `Notion HTTP ${res.status}`
    throw new Error(message)
  }
  return data as { id?: string }
}

/**
 * Crea o actualiza la ficha de un Agente/Usuario en Notion.
 * Si el usuario ya tiene `notionPageId`, actualiza la página existente;
 * de lo contrario, crea una nueva en `NOTION_DATABASE_ID`.
 */
export async function syncUserToNotion(user: SyncableUserDoc): Promise<NotionSyncResult> {
  const databaseId = process.env.NOTION_DATABASE_ID?.trim()
  if (!isNotionConfigured(databaseId)) {
    return { status: 'skipped_not_configured' }
  }

  try {
    const fullName = buildFullName(user)
    const agency = (user.agencyName || user.company || '').trim()
    const whatsapp = (user.whatsapp || user.phone || '').trim()
    const country = (user.country || '').trim()
    const interests = Array.isArray(user.interests) ? user.interests.filter(Boolean) : []
    const tags = normalizeTagList(user.tags)

    const roleLabelMap: Record<string, string> = {
      mayorista: 'Mayorista',
      minorista: 'Minorista',
      admin: 'Admin',
      editor: 'Editor',
    }

    const approvalLabelMap: Record<string, string> = {
      invited: 'Invitado',
      pending: 'Pendiente',
      approved: 'Aprobado',
      rejected: 'Rechazado',
    }

    const interestLabelMap: Record<string, string> = {
      caribe: 'Caribe / México',
      brasil: 'Brasil',
      europa: 'Europa / Grecia y Turquía',
      usa: 'Estados Unidos',
      eeuu: 'Estados Unidos',
      lujo: 'Turismo de Lujo / Tailor Made',
      all_inclusive: 'All Inclusive',
      solo_adultos: 'Solo Adultos',
      familiar: 'Familiar',
      grupos_bodas: 'Grupos, MICE y Bodas',
      cruceros_circuitos: 'Circuitos y Experiencias',
      bodas: 'Grupos, MICE y Bodas',
      cruceros: 'Circuitos y Experiencias',
      mice: 'Grupos, MICE y Bodas',
      aventura: 'Circuitos y Experiencias',
      dmc: 'Circuitos y Experiencias',
    }

    const tagLabelMap: Record<string, string> = {
      promo_select: 'Promo Select',
      vip: 'VIP / Cuenta Clave',
      top_producer: 'Top Producer',
      fams: 'Candidato FAMs',
      webinar_activo: 'Asistente Webinars',
      seguimiento: 'Requiere Seguimiento',
    }

    const registeredDateIso = (user.registeredAt || user.createdAt || new Date().toISOString()).trim()

    const properties: Record<string, unknown> = {
      'Nombre y Apellido': {
        title: [{ text: { content: fullName.slice(0, 200) } }],
      },
      PayloadID: {
        rich_text: [{ text: { content: String(user.id) } }],
      },
      'Fecha de registro': {
        date: { start: registeredDateIso },
      },
      'Estado de aprobación': {
        select: {
          name: approvalLabelMap[String(user.approvalStatus || 'pending')] || 'Pendiente',
        },
      },
    }

    if (user.email) {
      properties.Correo = { email: user.email }
    }
    if (agency) {
      properties.Empresa = { rich_text: [{ text: { content: agency.slice(0, 200) } }] }
    }
    if (whatsapp) {
      properties.WhatsApp = { phone_number: whatsapp.slice(0, 50) }
    }
    if (country) {
      properties['País'] = { rich_text: [{ text: { content: country.slice(0, 100) } }] }
    }
    if (user.role) {
      properties['Mayorista/Minorista'] = {
        select: { name: roleLabelMap[user.role] || user.role },
      }
    }
    if (interests.length > 0) {
      properties.Intereses = {
        multi_select: interests
          .slice(0, 20)
          .map((val) => ({ name: interestLabelMap[val] || val })),
      }
    }
    if (tags.length > 0) {
      properties.Etiquetas = {
        multi_select: tags
          .slice(0, 20)
          .map((val) => ({ name: tagLabelMap[val] || val })),
      }
    }

    if (user.notionPageId) {
      const updated = await notionFetch(`/pages/${user.notionPageId}`, 'PATCH', { properties })
      return {
        status: 'updated',
        notionPageId: updated.id || user.notionPageId,
      }
    }

    const created = await notionFetch('/pages', 'POST', {
      parent: { database_id: databaseId },
      properties,
    })

    return {
      status: 'created',
      notionPageId: created.id,
    }
  } catch (err: any) {
    console.error('[NotionSync] Error sincronizando usuario:', err?.message || err)
    return {
      status: 'error',
      error: err?.message || 'Error al sincronizar usuario con Notion',
    }
  }
}

/**
 * Crea o actualiza una Consulta/Solicitud (`inquiries`) en Notion.
 */
export async function syncInquiryToNotion(
  inquiry: SyncableInquiryDoc
): Promise<NotionSyncResult> {
  const databaseId =
    process.env.NOTION_INQUIRIES_DATABASE_ID?.trim() ||
    process.env.NOTION_DATABASE_ID?.trim()

  if (!isNotionConfigured(databaseId)) {
    return { status: 'skipped_not_configured' }
  }

  try {
    const title = `${inquiry.name || 'Consulta'} — ${inquiry.agencyName || inquiry.source || 'Web'}`
    const properties: Record<string, unknown> = {
      Nombre: {
        title: [{ text: { content: title.slice(0, 200) } }],
      },
      PayloadID: {
        rich_text: [{ text: { content: `inquiry:${inquiry.id}` } }],
      },
    }

    if (inquiry.email) {
      properties.Email = { email: inquiry.email }
    }
    if (inquiry.agencyName) {
      properties.Agencia = {
        rich_text: [{ text: { content: inquiry.agencyName.slice(0, 200) } }],
      }
    }
    if (inquiry.status) {
      properties.Estado = { select: { name: inquiry.status } }
    }
    if (inquiry.reason || inquiry.notes) {
      const detail = [inquiry.reason, inquiry.notes].filter(Boolean).join('\n\n')
      properties.Notas = {
        rich_text: [{ text: { content: detail.slice(0, 1800) } }],
      }
    }

    if (inquiry.notionPageId) {
      const updated = await notionFetch(`/pages/${inquiry.notionPageId}`, 'PATCH', { properties })
      return {
        status: 'updated',
        notionPageId: updated.id || inquiry.notionPageId,
      }
    }

    const created = await notionFetch('/pages', 'POST', {
      parent: { database_id: databaseId },
      properties,
    })

    return {
      status: 'created',
      notionPageId: created.id,
    }
  } catch (err: any) {
    console.error('[NotionSync] Error sincronizando consulta:', err?.message || err)
    return {
      status: 'error',
      error: err?.message || 'Error al sincronizar consulta con Notion',
    }
  }
}

function readNotionText(prop: any): string | undefined {
  if (!prop) return undefined
  if (typeof prop === 'string') return prop.trim() || undefined
  if (Array.isArray(prop.title)) {
    return prop.title.map((t: any) => t?.plain_text || t?.text?.content || '').join('').trim() || undefined
  }
  if (Array.isArray(prop.rich_text)) {
    return prop.rich_text.map((t: any) => t?.plain_text || t?.text?.content || '').join('').trim() || undefined
  }
  if (typeof prop.email === 'string') return prop.email.trim() || undefined
  if (typeof prop.phone_number === 'string') return prop.phone_number.trim() || undefined
  if (prop.select?.name) return String(prop.select.name).trim() || undefined
  return undefined
}

function readNotionMultiSelect(prop: any): string[] | undefined {
  if (!prop) return undefined
  if (Array.isArray(prop)) {
    return prop.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
  }
  if (Array.isArray(prop.multi_select)) {
    return prop.multi_select
      .map((item: any) => String(item?.name || '').trim())
      .filter(Boolean)
  }
  return undefined
}

export interface ParsedNotionWebhookUser {
  notionPageId?: string
  email?: string
  name?: string
  firstName?: string
  lastName?: string
  agencyName?: string
  whatsapp?: string
  country?: string
  role?: 'admin' | 'editor' | 'mayorista' | 'minorista'
  interests?: string[]
  tags?: string[]
}

const VALID_ROLES = new Set(['admin', 'editor', 'mayorista', 'minorista'])

/**
 * Extrae campos normalizados de un payload webhook proveniente de Notion
 * (soporta tanto estructura nativa de `data.properties` de Notion como JSON plano).
 */
export function parseNotionWebhookPayload(body: any): ParsedNotionWebhookUser {
  const pageData = body?.data?.properties ? body.data : body
  const props = pageData?.properties || body || {}

  const notionPageId =
    (typeof pageData?.id === 'string' && pageData.id) ||
    (typeof body?.notionPageId === 'string' && body.notionPageId) ||
    (typeof body?.page_id === 'string' && body.page_id) ||
    undefined

  const fullName = readNotionText(props.Nombre || props.Name || props.name)
  const firstName = readNotionText(props.firstName || props.PrimerNombre)
  const lastName = readNotionText(props.lastName || props.Apellido)
  const email = readNotionText(props.Email || props.email)?.toLowerCase()
  const agencyName = readNotionText(props.Agencia || props.Empresa || props.agencyName)
  const whatsapp = readNotionText(props.WhatsApp || props.Telefono || props.whatsapp)
  const country = readNotionText(props.Pais || props.País || props.country)
  const rawRole = readNotionText(props.Rol || props.role)?.toLowerCase()
  const role = rawRole && VALID_ROLES.has(rawRole)
    ? (rawRole as 'admin' | 'editor' | 'mayorista' | 'minorista')
    : undefined

  const interests = readNotionMultiSelect(props.Intereses || props.interests)
  const tags = readNotionMultiSelect(props.Etiquetas || props.Tags || props.tags)

  return {
    notionPageId,
    email,
    name: fullName,
    firstName,
    lastName,
    agencyName,
    whatsapp,
    country,
    role,
    interests,
    tags,
  }
}

/**
 * Consulta paginada a la base de datos de Notion (`NOTION_DATABASE_ID`)
 * para importar contactos hacia Payload CMS con estado `invited`.
 */
export async function fetchNotionDatabaseContacts(): Promise<{
  configured: boolean
  contacts: ParsedNotionWebhookUser[]
  error?: string
}> {
  const apiKey = process.env.NOTION_API_KEY?.trim()
  const databaseId = process.env.NOTION_DATABASE_ID?.trim()

  if (!apiKey || !databaseId) {
    return {
      configured: false,
      contacts: [],
      error: 'Variables NOTION_API_KEY / NOTION_DATABASE_ID no configuradas.',
    }
  }

  const contacts: ParsedNotionWebhookUser[] = []
  let nextCursor: string | undefined = undefined
  let pageCount = 0

  try {
    do {
      const body: Record<string, unknown> = { page_size: 100 }
      if (nextCursor) body.start_cursor = nextCursor

      const res = await fetch(`${NOTION_API_BASE}/databases/${databaseId}/query`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Notion-Version': NOTION_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error((data as any)?.message || `Notion query HTTP ${res.status}`)
      }

      const results = Array.isArray((data as any)?.results) ? (data as any).results : []
      for (const page of results) {
        const parsed = parseNotionWebhookPayload(page)
        if (parsed.email) {
          contacts.push(parsed)
        }
      }

      nextCursor = (data as any)?.has_more ? (data as any)?.next_cursor : undefined
      pageCount++
    } while (nextCursor && pageCount < 25)

    return { configured: true, contacts }
  } catch (err: any) {
    console.error('[NotionSync] Error consultando base de datos:', err?.message || err)
    return {
      configured: true,
      contacts,
      error: err?.message || 'Error consultando la base de Notion',
    }
  }
}

