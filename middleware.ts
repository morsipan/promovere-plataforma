import { NextRequest, NextResponse } from 'next/server';

const NOINDEX_HEADER_VALUE = 'noindex, nofollow, noarchive';

const INTERNAL_NOINDEX_PREFIXES = [
  '/admin',
  '/api/admin',
  '/magazine-preview',
  '/magazine/share',
  '/kit-comercial',
  '/comunidad/dashboard',
];

function extractHostname(raw: string | null): string {
  if (!raw) return '';
  return raw.split(',')[0].trim().replace(/:\d+$/, '').toLowerCase();
}

function isInternalPath(pathname: string): boolean {
  return INTERNAL_NOINDEX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  const host =
    extractHostname(request.headers.get('x-forwarded-host')) ||
    extractHostname(request.headers.get('host'));

  const isVercelPreviewHost = host.endsWith('.vercel.app');
  const isNonProduction = Boolean(
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production'
  );
  const { pathname } = request.nextUrl;

  if (isVercelPreviewHost || isNonProduction || isInternalPath(pathname)) {
    response.headers.set('X-Robots-Tag', NOINDEX_HEADER_VALUE);
  }

  return response;
}

export const config = {
  matcher: [
    // Excluye estáticos, optimizador de imágenes y /api/media para no interferir con descargas ni caché de medios
    '/((?!_next/static|_next/image|favicon\\.ico|api/media|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?|ttf|otf)$).*)',
  ],
};
