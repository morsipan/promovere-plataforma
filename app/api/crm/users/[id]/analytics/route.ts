import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

const DESTINATION_KEYWORDS: Array<{ keyword: RegExp; label: string }> = [
  { keyword: /caribe|canc[uú]n|riviera|playa mujeres|cabo|solaris|atelier|m[eé]xico/i, label: 'Caribe / México' },
  { keyword: /caim[aá]n|cayman/i, label: 'Islas Caimán' },
  { keyword: /brasil|mais brasil|r[ií]o|nordeste/i, label: 'Brasil' },
  { keyword: /europa|grecia|turqu[ií]a|hellenic|atenas/i, label: 'Europa / Grecia y Turquía' },
  { keyword: /usa|xplorer|florida|miami|orlando|estados unidos/i, label: 'Estados Unidos' },
  { keyword: /lujo|tailor|vip|solo adultos/i, label: 'Turismo de Lujo' },
]

function inferMainInterest(events: any[], aiGens: any[]): string | null {
  const counts = new Map<string, number>()

  const scanText = (text: string) => {
    for (const rule of DESTINATION_KEYWORDS) {
      if (rule.keyword.test(text)) {
        counts.set(rule.label, (counts.get(rule.label) || 0) + 1)
      }
    }
  }

  for (const ev of events) {
    const metaStr = ev.metadata ? JSON.stringify(ev.metadata) : ''
    scanText(`${ev.label || ''} ${ev.path || ''} ${metaStr}`)
  }
  for (const gen of aiGens) {
    scanText(`${gen.destination || ''} ${gen.travelProfile || ''} ${gen.interests || ''}`)
  }

  let topLabel: string | null = null
  let topScore = 0
  for (const [label, score] of counts.entries()) {
    if (score > topScore) {
      topScore = score
      topLabel = label
    }
  }
  return topLabel
}

/**
 * GET /api/crm/users/[id]/analytics
 * Protegido para `admin` y `editor`.
 * Devuelve KPIs reales, top secciones/herramientas y últimos 15 movimientos del usuario.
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

    const [eventsRes, aiGensRes] = await Promise.all([
      payload
        .find({
          collection: 'analytics-events',
          where: { userId: { equals: targetId } } as any,
          sort: '-createdAt',
          limit: 500,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [], totalDocs: 0 })),
      payload
        .find({
          collection: 'ai-generations' as any,
          where: { user: { equals: targetId } },
          sort: '-createdAt',
          limit: 100,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [], totalDocs: 0 })),
    ])

    const events = (eventsRes.docs || []) as any[]
    const aiGens = (aiGensRes.docs || []) as any[]

    const totalInteractions = events.length
    const aiEventsCount = events.filter(
      (e) =>
        String(e.label || '').startsWith('tool:') ||
        String(e.section || '').includes('herramientas_ia')
    ).length
    const aiToolsUsed = Math.max(aiGens.length, aiEventsCount)

    const blogReadMap = new Map<string, number>()
    const topSectionMap = new Map<string, number>()

    for (const ev of events) {
      const lbl = String(ev.label || '')
      const sec = String(ev.section || ev.path || 'general')
      topSectionMap.set(sec, (topSectionMap.get(sec) || 0) + 1)

      if (lbl.startsWith('blog:') || String(ev.path || '').startsWith('/blog/')) {
        const key = lbl.startsWith('blog:') ? lbl.replace(/^blog:/, '') : ev.path
        blogReadMap.set(key, (blogReadMap.get(key) || 0) + 1)
      }
    }

    const topArticles = Array.from(blogReadMap.entries())
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const topToolsAndSections = Array.from(topSectionMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)

    const lastActivityAt =
      events[0]?.createdAt || aiGens[0]?.createdAt || null

    const inferredMainInterest = inferMainInterest(events, aiGens)

    const recentActivity = events.slice(0, 15).map((ev) => {
      const meta = ev.metadata && typeof ev.metadata === 'object' ? ev.metadata : null
      const detail =
        (meta?.destination && String(meta.destination)) ||
        (meta?.material && String(meta.material)) ||
        (meta?.title && String(meta.title)) ||
        ev.path ||
        ''
      return {
        id: ev.id,
        createdAt: ev.createdAt,
        eventType: ev.eventType,
        label: ev.label,
        section: ev.section || 'general',
        detail,
        device: ev.device || 'desktop',
      }
    })

    return NextResponse.json({
      ok: true,
      kpis: {
        totalInteractions,
        aiToolsUsed,
        articlesRead: Array.from(blogReadMap.values()).reduce((a, b) => a + b, 0),
        lastActivityAt,
        inferredMainInterest,
      },
      topArticles,
      topToolsAndSections,
      recentActivity,
    })
  } catch (err: any) {
    console.error('[CRM UserAnalytics] Error:', err)
    return NextResponse.json(
      { error: 'No se pudo cargar la analítica individual del agente.' },
      { status: 500 }
    )
  }
}
