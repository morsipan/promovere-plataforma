import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

/**
 * Compatibilidad para la subruta anidada histórica `/reps/islas-caiman/sunvista`
 * hacia la landing pública propia de SunVista en `/partners/islas-caiman/sunvista`.
 */
export default function SunVistaNestedRouteRedirect() {
  redirect('/partners/islas-caiman/sunvista')
}
