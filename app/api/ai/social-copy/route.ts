import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer'
import { awardUserPoints } from '@/lib/scoring'

export type SocialPlatform = 'instagram' | 'whatsapp' | 'linkedin' | 'facebook'

export interface SocialCopyCard {
  copy: string
  hashtags?: string[]
  cta?: string
}

export interface SocialCopyGenerationResult {
  angleUsed: string
  angleLabel: string
  platforms: SocialPlatform[]
  copies: Partial<Record<SocialPlatform, SocialCopyCard>>
}

const VALID_PLATFORMS: SocialPlatform[] = ['instagram', 'whatsapp', 'linkedin', 'facebook']

const CREATIVE_ANGLES: Array<{ id: string; label: string; instruction: string }> = [
  {
    id: 'pregunta_disparadora',
    label: 'Pregunta disparadora',
    instruction:
      'Abrí con una pregunta original y específica vinculada a una sensación concreta del destino (sin usar clichés genéricos).',
  },
  {
    id: 'dato_curioso',
    label: 'Dato curioso del destino',
    instruction:
      'Abrí con un dato cultural, geográfico o gastronómico sorprendente y verificable del destino antes de invitar a consultar.',
  },
  {
    id: 'storytelling',
    label: 'Storytelling de experiencia',
    instruction:
      'Narrá en segunda persona una escena vívida y sensorial (un momento concreto del viaje: un atardecer, un sabor, una caminata).',
  },
  {
    id: 'checklist_tips',
    label: 'Checklist / Tips para el viajero',
    instruction:
      'Estructurá el post como una mini-guía práctica con 3 puntos accionables o razones claras para elegir este destino/servicio.',
  },
  {
    id: 'beneficio_diferencial',
    label: 'Beneficio diferencial del servicio',
    instruction:
      'Centrá la apertura en el valor concreto del asesoramiento profesional de la agencia y un diferencial real del producto.',
  },
]

const OBJECTIVE_LABELS: Record<string, string> = {
  consultas: 'Generar consultas y mensajes directos',
  inspiracion: 'Inspiración y descubrimiento de destino',
  promocion: 'Promoción puntual / Cupos / Salida confirmada',
  posicionamiento: 'Diferencial de servicio / Autoridad de la agencia',
}

const TONE_LABELS: Record<string, string> = {
  cercano: 'Cercano y cálido',
  aspiracional: 'Aspiracional / Lujo y experiencias',
  urgencia: 'Dinámico / Oportunidad comercial',
  informativo: 'Claro y asesor profesional',
}

const PLATFORM_RULES: Record<SocialPlatform, string> = {
  instagram:
    'Instagram (Post/Reel/Carrusel): gancho fuerte en la primera línea, cuerpo escaneable con saltos de línea y emojis moderados, CTA invitando a comentar o enviar DM, y 5 a 8 hashtags específicos.',
  whatsapp:
    'WhatsApp (Difusión o Estado): mensaje breve, directo y conversacional (máx. 4-5 líneas), ideal para reenviar o responder rápido. SIN hashtags (array hashtags vacío []).',
  linkedin:
    'LinkedIn (Corporativo / B2B / Incentivos): tono profesional y consultivo, foco en calidad de servicio, viajes corporativos, grupos o autoridad de la agencia, CTA profesional y 3 a 5 hashtags del sector.',
  facebook:
    'Facebook (Comunidad y familias): tono cálido y descriptivo que invite a compartir o etiquetar acompañantes de viaje, CTA claro y 3 a 5 hashtags.',
}

function getTodayIsoArg(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function cleanText(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return ''
  return val.trim().slice(0, maxLen)
}

function extractOpeningHooks(previousGens: any[]): { hooks: string[]; lastAngle?: string } {
  const hooks: string[] = []
  let lastAngle: string | undefined

  for (const gen of previousGens) {
    const json = gen?.resultJson
    if (!json || typeof json !== 'object') continue
    if (!lastAngle && typeof json.angleUsed === 'string') {
      lastAngle = json.angleUsed
    }
    const copies = json.copies
    if (copies && typeof copies === 'object') {
      for (const card of Object.values(copies) as any[]) {
        if (typeof card?.copy === 'string' && card.copy.trim()) {
          const firstLine = card.copy.trim().split(/\r?\n/)[0].slice(0, 110)
          if (firstLine && !hooks.includes(firstLine)) {
            hooks.push(firstLine)
          }
        }
      }
    }
  }

  return { hooks: hooks.slice(0, 10), lastAngle }
}

function pickCreativeAngle(
  requestedAngle: string,
  lastAngle?: string,
  excludeAngle?: string
) {
  if (requestedAngle && requestedAngle !== 'auto') {
    const found = CREATIVE_ANGLES.find((a) => a.id === requestedAngle)
    if (found && found.id !== excludeAngle) return found
  }

  const blocked = new Set([lastAngle, excludeAngle].filter(Boolean))
  const candidates = CREATIVE_ANGLES.filter((a) => !blocked.has(a.id))
  const pool = candidates.length > 0 ? candidates : CREATIVE_ANGLES
  const randomIdx = Math.floor(Math.random() * pool.length)
  return pool[randomIdx]
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json(
        { error: 'Debés iniciar sesión para usar esta herramienta.' },
        { status: 401 }
      )
    }

    const userDoc = (await payload.findByID({
      collection: 'users',
      id: user.id,
      depth: 0,
      overrideAccess: true,
    })) as any

    const role = userDoc?.role
    const isStaff = Boolean(role && ['admin', 'editor'].includes(role))
    if (!isStaff && userDoc?.approvalStatus !== 'approved') {
      return NextResponse.json(
        { error: 'Tu solicitud está siendo validada por nuestro equipo comercial.' },
        { status: 403 }
      )
    }

    // Control de cuota diaria compartida de IA
    const today = getTodayIsoArg()
    const dailyLimit =
      typeof userDoc?.dailyAiLimit === 'number' && userDoc.dailyAiLimit >= 0
        ? userDoc.dailyAiLimit
        : 5
    const usedToday =
      userDoc?.lastAiUsageDate === today && typeof userDoc?.dailyAiUsageCount === 'number'
        ? userDoc.dailyAiUsageCount
        : 0

    if (!isStaff && usedToday >= dailyLimit) {
      return NextResponse.json(
        {
          error: `Alcanzaste tu límite diario de ${dailyLimit} consultas IA. Mañana se renueva tu cupo automáticamente.`,
          usage: { used: usedToday, limit: dailyLimit, remaining: 0 },
        },
        { status: 429 }
      )
    }

    const body = await request.json().catch(() => null)
    const destination = cleanText(body?.destination, 160)
    const objective = cleanText(body?.objective, 40) || 'consultas'
    const tone = cleanText(body?.tone, 40) || 'cercano'
    const requestedAngle = cleanText(body?.angle, 40) || 'auto'
    const excludeAngle = cleanText(body?.excludeAngle, 40) || undefined
    const keyInfo = cleanText(body?.keyInfo, 700)

    const rawPlatforms: unknown[] = Array.isArray(body?.platforms) ? body.platforms : []
    const platforms: SocialPlatform[] = Array.from(
      new Set(
        rawPlatforms
          .filter((p): p is string => typeof p === 'string')
          .map((p) => p.trim().toLowerCase())
          .filter((p): p is SocialPlatform =>
            VALID_PLATFORMS.includes(p as SocialPlatform)
          )
      )
    )

    if (!destination) {
      return NextResponse.json(
        { error: 'Por favor, seleccioná o escribí el destino, marca o servicio a promocionar.' },
        { status: 400 }
      )
    }

    if (platforms.length === 0) {
      return NextResponse.json(
        { error: 'Seleccioná al menos una plataforma social para generar copies.' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim()
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'El motor de IA (GEMINI_API_KEY) aún no está configurado en el servidor.',
        },
        { status: 503 }
      )
    }

    // Motor Anti-Repetición: consultar últimos 5 copies del usuario
    const prevRes = await payload
      .find({
        collection: 'ai-generations' as any,
        where: {
          and: [
            { user: { equals: user.id } },
            { tool: { equals: 'social_copy' } },
          ],
        },
        sort: '-createdAt',
        limit: 5,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] }))

    const { hooks: previousHooks, lastAngle } = extractOpeningHooks(prevRes.docs || [])
    const chosenAngle = pickCreativeAngle(requestedAngle, lastAngle, excludeAngle)

    // Construir esquema JSON estricto SOLO con las plataformas elegidas
    const jsonSchemaExample = platforms
      .map(
        (p) =>
          `  "${p}": { "copy": "Texto completo listo para publicar en ${p}", "hashtags": ${
            p === 'whatsapp' ? '[]' : '["#Hashtag1", "#Hashtag2"]'
          }, "cta": "Llamado a la acción claro" }`
      )
      .join(',\n')

    const platformInstructions = platforms
      .map((p) => `- ${PLATFORM_RULES[p]}`)
      .join('\n')

    const avoidHooksText =
      previousHooks.length > 0
        ? `\nAPERTURAS PREVIAS DE ESTE AGENTE QUE ESTÁ PROHIBIDO REPETIR O PARAFRASEAR:\n${previousHooks
            .map((h) => `- "${h}"`)
            .join('\n')}`
        : ''

    const prompt = `Actuás como un estratega senior de contenidos y redes sociales para agencias de viajes de Latinoamérica (Comunidad Promovêre).

DATOS DE LA PUBLICACIÓN:
- Destino / Marca / Servicio: ${destination}
- Objetivo: ${OBJECTIVE_LABELS[objective] || objective}
- Tono de voz: ${TONE_LABELS[tone] || tone}
- Enfoque / Ángulo creativo OBLIGATORIO: ${chosenAngle.label} — ${chosenAngle.instruction}
- Información clave provista por el agente: ${keyInfo || 'Sin datos adicionales; enfocarse en los diferenciales reales del destino/marca y consulta con la agencia.'}

PLATAFORMAS SOLICITADAS (GENERAR ÚNICAMENTE ESTAS):
${platformInstructions}

REGLAS ANTI-REPETICIÓN Y CUMPLIMIENTO (ESTRICTAS):
1. PROHIBIDO empezar con clichés repetitivos como "¿Cuándo fue la última vez que...", "¿Soñás con...", "¿Te imaginás...", "Escapate a..." o "Descubrí la magia de...".
2. PROHIBIDO inventar precios, tarifas, cuotas o valores monetarios. Solo mencioná precios o condiciones si el propio agente los escribió expresamente en "Información clave".
3. Generá ÚNICAMENTE las claves de plataformas listadas abajo (${platforms.join(', ')}). NO incluyas ninguna otra red social.${avoidHooksText}
4. Devolvé ÚNICAMENTE un JSON válido con exactamente estas claves:
{
${jsonSchemaExample}
}`

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800,
            responseMimeType: 'application/json',
            thinkingConfig: {
              thinkingBudget: 0,
            },
          },
        }),
      }
    )

    const geminiData = await geminiRes.json().catch(() => ({}))
    if (!geminiRes.ok) {
      const msg = (geminiData as any)?.error?.message || `Gemini HTTP ${geminiRes.status}`
      console.error('[API /api/ai/social-copy] Error Gemini:', msg)
      return NextResponse.json(
        { error: 'No pudimos generar los copies en este momento. Intentá nuevamente.' },
        { status: 502 }
      )
    }

    const rawText =
      (geminiData as any)?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    let parsedObj: Record<string, any>
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim()
      parsedObj = JSON.parse(cleaned)
    } catch {
      return NextResponse.json(
        { error: 'La respuesta de IA no tuvo el formato esperado. Intentá nuevamente.' },
        { status: 502 }
      )
    }

    // Filtrado estricto: conservar ÚNICAMENTE las plataformas solicitadas en `platforms[]`
    const strictCopies: Partial<Record<SocialPlatform, SocialCopyCard>> = {}
    for (const p of platforms) {
      const card = parsedObj?.[p]
      if (card && typeof card.copy === 'string' && card.copy.trim()) {
        strictCopies[p] = {
          copy: card.copy.trim(),
          hashtags:
            p === 'whatsapp'
              ? []
              : Array.isArray(card.hashtags)
                ? card.hashtags.filter((h: unknown): h is string => typeof h === 'string')
                : [],
          cta: typeof card.cta === 'string' ? card.cta.trim() : undefined,
        }
      }
    }

    if (Object.keys(strictCopies).length === 0) {
      return NextResponse.json(
        { error: 'No se obtuvieron copies válidos para las plataformas elegidas.' },
        { status: 502 }
      )
    }

    const resultPayload: SocialCopyGenerationResult = {
      angleUsed: chosenAngle.id,
      angleLabel: chosenAngle.label,
      platforms,
      copies: strictCopies,
    }

    const plainTextSummary = platforms
      .map((p) => {
        const c = strictCopies[p]
        if (!c) return ''
        const tags = c.hashtags && c.hashtags.length > 0 ? `\n\n${c.hashtags.join(' ')}` : ''
        return `[${p.toUpperCase()}]\n${c.copy}${tags}`
      })
      .filter(Boolean)
      .join('\n\n---\n\n')

    const nextUsed = usedToday + 1

    const [createdGen] = await Promise.all([
      payload.create({
        collection: 'ai-generations' as any,
        overrideAccess: true,
        data: {
          user: user.id,
          tool: 'social_copy',
          destination,
          travelProfile: `${OBJECTIVE_LABELS[objective] || objective} · ${TONE_LABELS[tone] || tone}`,
          interests: `Plataformas: ${platforms.join(', ')} | Ángulo: ${chosenAngle.label}`,
          includedServices: keyInfo,
          resultJson: resultPayload,
          resultText: plainTextSummary,
        } as any,
      }),
      payload.update({
        collection: 'users',
        id: user.id,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: {
          dailyAiUsageCount: nextUsed,
          lastAiUsageDate: today,
        } as any,
      }),
    ])

    void awardUserPoints({
      payload,
      userId: user.id,
      points: 5,
      kind: 'tool_or_download',
    })

    void recordAnalyticsEventServer({
      eventType: 'conversion',
      path: '/comunidad/dashboard/herramientas/redes',
      label: 'tool:redes_ia',
      section: 'herramientas_ia',
      device: inferDeviceFromUserAgent(request.headers.get('user-agent')),
      userId: user.id,
      metadata: {
        tool: 'redes_ia',
        destination,
        platforms: platforms.join(','),
        angleUsed: chosenAngle.id,
      },
    })

    return NextResponse.json({
      ok: true,
      generationId: createdGen.id,
      result: resultPayload,
      usage: {
        used: nextUsed,
        limit: dailyLimit,
        remaining: Math.max(0, dailyLimit - nextUsed),
      },
    })
  } catch (err: any) {
    console.error('[API /api/ai/social-copy] Error:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error al generar los copies para redes sociales.' },
      { status: 500 }
    )
  }
}
