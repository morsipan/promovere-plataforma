/**
 * Control de acceso centralizado para el módulo aislado de Magazine Virtual.
 * Permite el acceso exclusivamente al Project Manager, a Lucas (admin) y a correos
 * expresamente habilitados en servidor, manteniendo el módulo oculto para
 * editor, gestor, mayorista, minorista y público general.
 */

const DEFAULT_ALLOWED_EMAILS = [
  'admin@promovere.com.ar',
  'projectmanager@promovere.com.ar',
  'lucas@promovere.com.ar',
]

function getEnvAllowedEmails(): string[] {
  const raw = process.env.MAGAZINE_REVIEWER_EMAILS || ''
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

export interface MagazineAccessUser {
  id?: string | number | null
  role?: string | null
  email?: string | null
  canAccessMagazine?: boolean | null
}

export function canAccessMagazine(user?: MagazineAccessUser | null): boolean {
  if (!user) return false

  const role = String(user.role || '').trim().toLowerCase()
  if (role === 'admin') return true

  if (user.canAccessMagazine === true) return true

  const email = String(user.email || '').trim().toLowerCase()
  if (!email) return false

  const allowlist = new Set([...DEFAULT_ALLOWED_EMAILS, ...getEnvAllowedEmails()])
  return allowlist.has(email)
}
