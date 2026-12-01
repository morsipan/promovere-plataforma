import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

function csvEscape(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * GET /api/crm/users/[id]/export-analytics
 * Protegido para `admin` y `editor`.
 * Descarga un archivo `.csv` limpio con el perfil CRM del agente y todo su historial de actividad.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const role = (user as any)?.role
    if (!role || !['admin', 'editor'].includes(role)) {
      return NextResponse.json(
        { error: 'Acceso restringido a administradores y editores.' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const targetId = /^\d+$/.test(id) ? Number(id) : id

    const [agentDoc, eventsRes, aiGensRes] = await Promise.all([
      payload
        .findByID({
          collection: 'users',
          id: targetId,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'analytics-events',
          where: { userId: { equals: targetId } } as any,
          sort: '-createdAt',
          limit: 1000,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'ai-generations' as any,
          where: { user: { equals: targetId } },
          sort: '-createdAt',
          limit: 200,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] })),
    ])

    if (!agentDoc) {
      return NextResponse.json({ error: 'Agente no encontrado.' }, { status: 404 })
    }

    const agent = agentDoc as any
    const events = (eventsRes.docs || []) as any[]
    const aiGens = (aiGensRes.docs || []) as any[]

    const interestsStr = Array.isArray(agent.interests) ? agent.interests.join(' | ') : ''
    const tagsStr = Array.isArray(agent.tags) ? agent.tags.join(' | ') : ''

    const rows: string[] = []
    rows.push(['PERFIL DEL AGENTE', 'VALOR'].map(csvEscape).join(','))
    rows.push(['ID', agent.id].map(csvEscape).join(','))
    rows.push(['Nombre', agent.name || ''].map(csvEscape).join(','))
    rows.push(['Email', agent.email || ''].map(csvEscape).join(','))
    rows.push(['Empresa / Agencia', agent.agencyName || agent.company || ''].map(csvEscape).join(','))
    rows.push(['Rol', agent.role || ''].map(csvEscape).join(','))
    rows.push(['Estado de Aprobación', agent.approvalStatus || ''].map(csvEscape).join(','))
    rows.push(['País', agent.country || ''].map(csvEscape).join(','))
    rows.push(['WhatsApp', agent.whatsapp || agent.phone || ''].map(csvEscape).join(','))
    rows.push(['Intereses', interestsStr].map(csvEscape).join(','))
    rows.push(['Etiquetas CRM', tagsStr].map(csvEscape).join(','))
    rows.push(['Total Interacciones', events.length].map(csvEscape).join(','))
    rows.push(['Itinerarios IA Generados', aiGens.length].map(csvEscape).join(','))
    rows.push('')

    rows.push(
      ['Fecha', 'Tipo de Evento', 'Sección', 'Acción / Etiqueta', 'Ruta', 'Detalle / Metadata', 'Dispositivo']
        .map(csvEscape)
        .join(',')
    )

    for (const ev of events) {
      const metaStr =
        ev.metadata && typeof ev.metadata === 'object'
          ? JSON.stringify(ev.metadata)
          : ''
      rows.push(
        [
          ev.createdAt || '',
          ev.eventType || '',
          ev.section || '',
          ev.label || '',
          ev.path || '',
          metaStr,
          ev.device || '',
        ]
          .map(csvEscape)
          .join(',')
      )
    }

    // BOM UTF-8 para compatibilidad directa con Microsoft Excel
    const csvContent = `\uFEFF${rows.join('\r\n')}`

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="analitica-agente-${agent.id}.csv"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (err: any) {
    console.error('[CRM ExportAnalytics CSV] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo exportar la analítica en CSV.' },
      { status: 500 }
    )
  }
}
