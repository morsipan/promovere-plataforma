import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer'
import { awardUserPoints } from '@/lib/scoring'

export interface StructuredItinerary {
  introduccion: string
  infoDestino: {
    ubicacion: string
    clima: string
    datosTecnicos: string
  }
  itinerarioDiaPorDia: Array<{
    dia: string
    titulo: string
    detalle: string
  }>
  resenaHoteleria: string
  actividadesGastronomia: string
  tipsExperto: string[]
  enlacesOficiales: Array<{
    nombre: string
    url: string
  }>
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

function formatPlainTextItinerary(
  destination: string,
  travelMonth: string,
  travelProfile: string,
  it: StructuredItinerary
): string {
  const lines: string[] = []
  lines.push(`PROPUESTA DE VIAJE: ${destination.toUpperCase()}`)
  if (travelMonth || travelProfile) {
    lines.push(
      [travelMonth ? `Mes estimado: ${travelMonth}` : '', travelProfile ? `Perfil: ${travelProfile}` : '']
        .filter(Boolean)
        .join(' | ')
    )
  }
  lines.push('')
  lines.push('1. INTRODUCCIÓN')
  lines.push(it.introduccion)
  lines.push('')
  lines.push('2. INFORMACIÓN ÚTIL DEL DESTINO')
  lines.push(`• Ubicación: ${it.infoDestino.ubicacion}`)
  lines.push(`• Clima (${travelMonth || 'época elegida'}): ${it.infoDestino.clima}`)
  lines.push(`• Datos técnicos: ${it.infoDestino.datosTecnicos}`)
  lines.push('')
  lines.push('3. SUGERENCIA DÍA POR DÍA')
  for (const d of it.itinerarioDiaPorDia || []) {
    lines.push(`${d.dia} — ${d.titulo}`)
    lines.push(d.detalle)
    lines.push('')
  }
  lines.push('4. RESEÑA DE HOTELERÍA')
  lines.push(it.resenaHoteleria)
  lines.push('')
  lines.push('5. ACTIVIDADES Y GASTRONOMÍA RECOMENDADA')
  lines.push(it.actividadesGastronomia)
  lines.push('')
  if (Array.isArray(it.tipsExperto) && it.tipsExperto.length > 0) {
    lines.push('6. TIPS DE EXPERTO PROMOVÊRE')
    for (const tip of it.tipsExperto) {
      lines.push(`• ${tip}`)
    }
    lines.push('')
  }
  if (Array.isArray(it.enlacesOficiales) && it.enlacesOficiales.length > 0) {
    lines.push('7. ENLACES OFICIALES DE INTERÉS')
    for (const link of it.enlacesOficiales) {
      lines.push(`• ${link.nombre}: ${link.url}`)
    }
  }
  return lines.join('\n').trim()
}

export async function POST(request: Request) {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'Debés iniciar sesión para usar esta herramienta.' }, { status: 401 })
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

    // Control de límite diario de uso IA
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
          error: `Alcanzaste tu límite diario de ${dailyLimit} itinerarios IA. Mañana se renueva tu cupo automáticamente.`,
          usage: { used: usedToday, limit: dailyLimit, remaining: 0 },
        },
        { status: 429 }
      )
    }

    const body = await request.json().catch(() => null)
    const destination = cleanText(body?.destination, 160)
    const travelMonth = cleanText(body?.travelMonth, 40)
    const travelProfile = cleanText(body?.travelProfile, 80)
    const hotelType = cleanText(body?.hotelType, 180)
    const includedServices = cleanText(body?.includedServices, 400)
    const interests = cleanText(body?.interests, 500)

    if (!destination) {
      return NextResponse.json(
        { error: 'Por favor, indicá el destino y la cantidad de noches (ej. "Cancún, 7 noches").' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim()
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'El motor de IA (GEMINI_API_KEY) aún no está configurado en el servidor. Solicitá al equipo técnico cargar la clave en las variables de entorno.',
        },
        { status: 503 }
      )
    }

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'
    const prompt = `Actuás como un consultor experto en turismo internacional de Promovêre que redacta propuestas comerciales de alto nivel para que un agente de viajes de América Latina se la envíe directamente a su pasajero.

DATOS DEL VIAJE SOLICITADO:
- Destino y duración: ${destination}
- Mes de viaje: ${travelMonth || 'A definir'}
- Perfil del viaje: ${travelProfile || 'Viaje de placer'}
- Hotelería o propiedad: ${hotelType || 'Hotelería seleccionada acorde al perfil'}
- Servicios incluidos: ${includedServices || 'A coordinar con el agente de viajes'}
- Intereses y notas adicionales: ${interests || 'Experiencias imperdibles del destino'}

REGLAS ESTRICTAS:
1. Redactá en español neutro/latinoamericano cálido, profesional e inspirador, listo para copiar y pegar al pasajero.
2. PROHIBIDO incluir precios, tarifas, montos en dólares, pesos ni estimaciones de costos bajo ninguna circunstancia.
3. Devolvé ÚNICAMENTE un JSON válido con exactamente esta estructura:
{
  "introduccion": "Párrafo inspirador de apertura personalizado al destino y perfil.",
  "infoDestino": {
    "ubicacion": "Ubicación geográfica y accesos principales.",
    "clima": "Clima esperado específicamente para el mes elegido y qué empacar.",
    "datosTecnicos": "Voltaje, tipo de enchufes, moneda local, idioma y documentación general."
  },
  "itinerarioDiaPorDia": [
    { "dia": "Día 1", "titulo": "Título breve del día", "detalle": "Descripción clara de actividades sugeridas." }
  ],
  "resenaHoteleria": "Reseña comercial atractiva del tipo de hotelería o propiedad indicada.",
  "actividadesGastronomia": "Recomendaciones curadas de actividades, restaurantes o vida nocturna según intereses.",
  "tipsExperto": ["Tip práctico 1", "Tip práctico 2", "Tip práctico 3"],
  "enlacesOficiales": [
    { "nombre": "Sitio oficial de turismo del destino", "url": "https://..." }
  ]
}`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1400,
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
      console.error('[API /api/ai/itinerary] Error Gemini:', msg)
      return NextResponse.json(
        { error: 'No pudimos generar el itinerario en este momento. Intentá nuevamente en unos segundos.' },
        { status: 502 }
      )
    }

    const rawText =
      (geminiData as any)?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    let itinerary: StructuredItinerary
    try {
      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim()
      itinerary = JSON.parse(cleanedJson) as StructuredItinerary
    } catch {
      return NextResponse.json(
        { error: 'La respuesta de IA no tuvo el formato esperado. Intentá nuevamente.' },
        { status: 502 }
      )
    }

    const plainText = formatPlainTextItinerary(
      destination,
      travelMonth,
      travelProfile,
      itinerary
    )

    // Guardar historial en `ai-generations` y actualizar contador diario del usuario
    const nextUsed = usedToday + 1

    const [createdGen] = await Promise.all([
      payload.create({
        collection: 'ai-generations' as any,
        overrideAccess: true,
        data: {
          user: user.id,
          tool: 'itinerary',
          destination,
          travelMonth,
          travelProfile,
          hotelType,
          includedServices,
          interests,
          resultJson: itinerary,
          resultText: plainText,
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

    // Sumar +5 pts de scoring (con tope diario anti-spam)
    void awardUserPoints({
      payload,
      userId: user.id,
      points: 5,
      kind: 'tool_or_download',
    })

    // Registrar evento de analítica vinculado al agente logueado (no bloqueante)
    void recordAnalyticsEventServer({
      eventType: 'conversion',
      path: '/comunidad/dashboard/herramientas/itinerarios',
      label: 'tool:itinerario_ia',
      section: 'herramientas_ia',
      device: inferDeviceFromUserAgent(request.headers.get('user-agent')),
      userId: user.id,
      metadata: {
        tool: 'itinerario_ia',
        destination,
        travelMonth,
        travelProfile,
      },
    })

    return NextResponse.json({
      ok: true,
      generationId: createdGen.id,
      itinerary,
      plainText,
      usage: {
        used: nextUsed,
        limit: dailyLimit,
        remaining: Math.max(0, dailyLimit - nextUsed),
      },
    })
  } catch (err: any) {
    console.error('[API /api/ai/itinerary] Error:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error al generar el itinerario.' },
      { status: 500 }
    )
  }
}
