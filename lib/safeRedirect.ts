/**
 * Utilidad pura (cliente y servidor) para validar y construir URLs de redirección interna.
 * Previene open-redirects permitiendo únicamente rutas relativas del mismo origen (`/ruta`).
 */
export function sanitizeRedirectPath(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith('/')) return null;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return null;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return null;
    const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    // Evitar bucles de redirección hacia login/register/activar-cuenta
    if (
      parsed.pathname === '/login' ||
      parsed.pathname === '/comunidad/login' ||
      parsed.pathname === '/register' ||
      parsed.pathname === '/comunidad/register' ||
      parsed.pathname === '/activar-cuenta'
    ) {
      return null;
    }
    return path;
  } catch {
    return null;
  }
}

export function buildAuthHref(
  basePath: '/login' | '/comunidad/login' | '/register' | '/activar-cuenta',
  redirectPath?: string | null,
  extraParams?: Record<string, string | null | undefined>
): string {
  const params = new URLSearchParams();
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (typeof v === 'string' && v.trim()) {
        params.set(k, v.trim());
      }
    }
  }
  const safeRedirect = sanitizeRedirectPath(redirectPath);
  if (safeRedirect) {
    params.set('redirect', safeRedirect);
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
