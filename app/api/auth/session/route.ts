import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { getEmailActivationStatus } from '@/lib/accountActivation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function withNoCacheHeaders(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate, max-age=0');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Vary', 'Cookie');
  return response;
}

/**
 * Endpoint liviano y sin caché para que el Header global (Navbar) detecte si existe
 * una sesión activa de Comunidad sin filtrar datos sensibles en HTML público ni
 * romper el aislamiento de /admin.
 */
export async function GET() {
  try {
    const payload = await getPayload({ config });
    const reqHeaders = await headers();
    const authRes = await payload.auth({ headers: reqHeaders }).catch(() => ({ user: null }));
    const rawUser = authRes?.user as any;

    if (!rawUser?.id) {
      return withNoCacheHeaders(NextResponse.json({ authenticated: false }));
    }

    // Leer estado de activación actualizado en DB para mantener el aviso (i) sincronizado
    const freshUser = (await payload
      .findByID({
        collection: 'users',
        id: rawUser.id,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => rawUser)) as any;

    const role = typeof freshUser?.role === 'string' ? freshUser.role : 'minorista';
    const email = typeof freshUser?.email === 'string' ? freshUser.email : null;
    const activationStatus = getEmailActivationStatus(freshUser);

    return withNoCacheHeaders(
      NextResponse.json({
        authenticated: true,
        role,
        email,
        panelHref: '/comunidad/dashboard',
        activationStatus,
      })
    );
  } catch {
    return withNoCacheHeaders(NextResponse.json({ authenticated: false }));
  }
}
