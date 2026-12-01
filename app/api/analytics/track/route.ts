import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import {
  inferDeviceFromUserAgent,
  recordAnalyticsEventServer,
} from '@/lib/analyticsServer';
import { awardUserPoints } from '@/lib/scoring';

const ALLOWED_TYPES = new Set(['page_view', 'click', 'conversion']);

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeMetadata(raw: unknown): Record<string, unknown> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, unknown> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 10) break;
    const key = cleanStr(k, 40);
    if (!key) continue;
    if (typeof v === 'string') out[key] = v.trim().slice(0, 240);
    else if (typeof v === 'number' || typeof v === 'boolean') out[key] = v;
    count++;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ ok: false, error: 'Payload inválido' }, { status: 400 });
    }

    const eventType = cleanStr(body.eventType, 30);
    if (!ALLOWED_TYPES.has(eventType)) {
      return NextResponse.json({ ok: false, error: 'eventType no permitido' }, { status: 400 });
    }

    const path = cleanStr(body.path, 240) || '/';
    // Ignorar rutas internas de administración o API
    if (path.startsWith('/admin') || path.startsWith('/api')) {
      return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
    }

    const label = cleanStr(body.label, 180) || path;
    const bannerId = cleanStr(body.bannerId, 120) || undefined;
    const section = cleanStr(body.section, 80) || undefined;
    const metadata = sanitizeMetadata(body.metadata);

    const device =
      body.device === 'mobile' || body.device === 'desktop'
        ? body.device
        : inferDeviceFromUserAgent(request.headers.get('user-agent'));

    // Inferir automáticamente el usuario logueado si existe cookie de sesión válida
    let inferredUserId: string | number | undefined;
    let payloadInstance: Awaited<ReturnType<typeof getPayload>> | null = null;
    try {
      payloadInstance = await getPayload({ config });
      const headersList = await headers();
      const { user } = await payloadInstance.auth({ headers: headersList });
      if (user?.id) {
        inferredUserId = user.id;
      }
    } catch {
      // Visitante anónimo
    }

    await recordAnalyticsEventServer({
      eventType: eventType as 'page_view' | 'click' | 'conversion',
      path,
      label,
      bannerId,
      section,
      device,
      userId: inferredUserId,
      metadata,
    });

    // Otorgar +5 pts de scoring (con tope diario) al descargar piezas o generar placas
    const lowerLabel = label.toLowerCase();
    if (
      payloadInstance &&
      inferredUserId &&
      (lowerLabel.includes('download') ||
        lowerLabel.includes('descarga') ||
        lowerLabel.includes('flyer') ||
        lowerLabel.includes('placa') ||
        lowerLabel.includes('piezas') ||
        lowerLabel.includes('asset'))
    ) {
      void awardUserPoints({
        payload: payloadInstance,
        userId: inferredUserId,
        points: 5,
        kind: 'tool_or_download',
      });
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
