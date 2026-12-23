import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

/**
 * Compatibilidad para la subruta anidada histórica `/reps/islas-caiman/sunvista`
 * (y variante con tilde normalizada en next.config.js) hacia la landing autenticada
 * de SunVista dentro del Portal Trade.
 */
export default function SunVistaNestedRouteRedirect() {
  redirect('/comunidad/dashboard/partners/sun-vista')
}
