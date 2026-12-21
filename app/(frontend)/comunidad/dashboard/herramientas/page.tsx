import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import HerramientasCatalogClient, {
  type CatalogToolItem,
} from '@/components/comunidad/HerramientasCatalogClient';

export const dynamic = 'force-dynamic';

const DEFAULT_SMART_TOOLS: CatalogToolItem[] = [
  {
    id: 'smart-itinerarios',
    title: 'Itinerarios',
    badge: 'Herramienta Inteligente IA',
    category: 'ia',
    categoryLabel: 'IA y Generadores',
    description:
      'Armá propuestas día por día con clima, datos técnicos, hotelería y tips de experto listas para enviar a tu pasajero.',
    ctaLabel: 'Abrir Generador IA',
    href: '/comunidad/dashboard/herramientas/itinerarios',
  },
  {
    id: 'smart-redes',
    title: 'Contenido para redes',
    badge: 'Herramienta Inteligente IA',
    category: 'ia',
    categoryLabel: 'IA y Generadores',
    description:
      'Creá posteos creativos sin frases repetidas para Instagram, WhatsApp, LinkedIn o Facebook en un clic.',
    ctaLabel: 'Abrir Copies para Redes',
    href: '/comunidad/dashboard/herramientas/redes',
  },
  {
    id: 'smart-piezas',
    title: 'Diseñador de flyers',
    badge: 'Estudio de Marketing B2B',
    category: 'ia',
    categoryLabel: 'IA y Generadores',
    description:
      'Descargá reels y placas oficiales listas en 1 clic o personalizá flyers con tu logo y colores propios sin salir del portal.',
    ctaLabel: 'Abrir Piezas y Placas',
    href: '/comunidad/dashboard/herramientas/piezas',
  },
];

const DEFAULT_ESSENTIAL_TOOLS: CatalogToolItem[] = [
  {
    id: 'ess-passport',
    title: 'Passport index',
    badge: 'Consulta Externa',
    category: 'esenciales',
    categoryLabel: 'Esenciales / Externas',
    description:
      'Consultá requisitos de visa, vigencia de pasaportes y documentación migratoria actualizada por nacionalidad y destino.',
    ctaLabel: 'Abrir Passport Index',
    href: 'https://www.passportindex.org/',
    external: true,
  },
  {
    id: 'ess-flightaware',
    title: 'Flightaware',
    badge: 'Consulta Externa',
    category: 'esenciales',
    categoryLabel: 'Esenciales / Externas',
    description:
      'Verificá el estado de vuelos en tiempo real, horarios, demoras y rutas aéreas internacionales para asistir a tus pasajeros.',
    ctaLabel: 'Abrir FlightAware',
    href: 'https://es.flightaware.com/',
    external: true,
  },
];

const SPECIAL_MARKETING_TOOLS: CatalogToolItem[] = [
  {
    id: 'mkt-perfit',
    title: 'Perfit',
    badge: 'Email Marketing',
    category: 'marketing',
    categoryLabel: 'Marketing y Gestión',
    description:
      'Plataforma recomendada de email marketing y automatización para agencias de viajes de la red Promovêre.',
    ctaLabel: 'Abrir Perfit',
    href: 'https://www.myperfit.com/',
    external: true,
    specialTag: 'Promovêre',
  },
];

function inferCategoryFromHref(href: string, badge?: string): { key: string; label: string } {
  const h = (href || '').toLowerCase();
  const b = (badge || '').toLowerCase();
  if (h.includes('/herramientas/') || b.includes('ia') || b.includes('inteligente') || b.includes('marketing b2b')) {
    return { key: 'ia', label: 'IA y Generadores' };
  }
  if (h.includes('perfit') || b.includes('email')) {
    return { key: 'marketing', label: 'Marketing y Gestión' };
  }
  return { key: 'esenciales', label: 'Esenciales / Externas' };
}

interface HerramientasPageProps {
  searchParams: Promise<{ categoria?: string; q?: string }>;
}

export default async function HerramientasPage({ searchParams }: HerramientasPageProps) {
  const params = await searchParams;
  const payload = await getPayload({ config });
  const headersList = await headers();

  let user: any = null;
  try {
    const authRes = await payload.auth({ headers: headersList });
    user = authRes?.user ?? null;
  } catch {
    user = null;
  }

  if (!user) {
    redirect('/comunidad/login?redirect=%2Fcomunidad%2Fdashboard%2Fherramientas');
  }

  let settings: any = null;
  try {
    settings = await payload.findGlobal({
      slug: 'community-settings',
      depth: 0,
    });
  } catch {
    settings = null;
  }

  const configuredSmart: any[] = Array.isArray(settings?.dashboardToolsCards)
    ? settings.dashboardToolsCards.filter(
        (t: any) => t && t.isActive !== false && t.title && t.href && t.href !== '#herramientas'
      )
    : [];

  const smartItems: CatalogToolItem[] =
    configuredSmart.length > 0
      ? configuredSmart.map((t, idx) => {
          const isExternal = String(t.href).startsWith('http');
          const cat = inferCategoryFromHref(t.href, t.badge);
          return {
            id: String(t.id || `cms-smart-${idx}`),
            title: String(t.title),
            badge: String(t.badge || 'Herramienta Inteligente'),
            category: cat.key,
            categoryLabel: cat.label,
            description: String(t.description || ''),
            ctaLabel: String(t.ctaLabel || 'Abrir herramienta'),
            href: String(t.href),
            external: isExternal,
          };
        })
      : DEFAULT_SMART_TOOLS;

  const configuredEssential: any[] = Array.isArray(settings?.essentialToolsSection?.items)
    ? settings.essentialToolsSection.items.filter(
        (item: any) => item && item.isActive !== false && item.title && item.url
      )
    : [];

  const essentialItems: CatalogToolItem[] =
    configuredEssential.length > 0
      ? configuredEssential.map((item, idx) => {
          const cat = inferCategoryFromHref(item.url, item.badge);
          return {
            id: String(item.id || `cms-ess-${idx}`),
            title: String(item.title),
            badge: String(item.badge || 'Consulta Externa'),
            category: cat.key,
            categoryLabel: cat.label,
            description: String(item.description || ''),
            ctaLabel: String(item.ctaLabel || 'Abrir enlace externo'),
            href: String(item.url),
            external: true,
          };
        })
      : DEFAULT_ESSENTIAL_TOOLS;

  const combined: CatalogToolItem[] = [...smartItems, ...essentialItems];

  // Garantizar que Perfit (enlace especial Promovêre) esté presente si no vino desde el CMS
  const hasPerfit = combined.some(
    (t) =>
      t.title.toLowerCase().includes('perfit') || t.href.toLowerCase().includes('perfit')
  );
  if (!hasPerfit) {
    combined.push(...SPECIAL_MARKETING_TOOLS);
  }

  return (
    <HerramientasCatalogClient
      tools={combined}
      initialCategory={typeof params?.categoria === 'string' ? params.categoria : 'all'}
      initialQuery={typeof params?.q === 'string' ? params.q : ''}
    />
  );
}
