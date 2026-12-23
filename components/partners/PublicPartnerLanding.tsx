import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { ArrowLeft, Building2, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RepSectionsRenderer, {
  FeaturedVideoBlock,
  StrategicAllianceBlock,
} from '@/components/reps/RepSectionsRenderer';
import RepResourcesBar, { type RepCustomCtaItem } from '@/components/reps/RepResourcesBar';
import { getMediaUrl } from '@/lib/media';
import { PARTNER_TO_CMS_SLUG } from '@/lib/partnersCatalog';

const PUBLIC_PARTNER_LINKS: Array<{ slug: string; name: string; href: string }> = [
  { slug: 'lomas-hospitality', name: 'Lomas Hospitality', href: '/partners/lomas-hospitality' },
  { slug: 'lifestyle-holidays', name: 'Lifestyle Holidays', href: '/partners/lifestyle-holidays' },
  { slug: 'vila-gale', name: 'Vila Galé', href: '/partners/vila-gale' },
  {
    slug: 'nueva-york-en-tu-idioma',
    name: 'Nueva York en Tu Idioma',
    href: '/partners/nueva-york-en-tu-idioma',
  },
  {
    slug: 'las-vegas-en-tu-idioma',
    name: 'Las Vegas en Tu Idioma',
    href: '/partners/las-vegas-en-tu-idioma',
  },
  { slug: 'sunvista', name: 'SunVista', href: '/partners/islas-caiman/sunvista' },
];

export interface PublicPartnerLandingProps {
  rawSlug: string;
}

export async function getPublicPartnerDoc(rawSlug: string) {
  const normalized = rawSlug
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  const cmsSlug = PARTNER_TO_CMS_SLUG[normalized] || normalized;

  const payload = await getPayload({ config });
  const res = await payload.find({
    collection: 'representations',
    where: {
      and: [
        { slug: { equals: cmsSlug } },
        { status: { equals: 'active' } },
        { isPublished: { equals: false } }, // Estrictamente separado del catálogo de REPs públicas
      ],
    },
    depth: 2,
    limit: 1,
    overrideAccess: true,
  });

  return (res?.docs?.[0] as any) || null;
}

export default async function PublicPartnerLanding({ rawSlug }: PublicPartnerLandingProps) {
  const payload = await getPayload({ config });
  const headersList = await headers();

  const [doc, headerData, footerData, siteSettings, authRes] = await Promise.all([
    getPublicPartnerDoc(rawSlug),
    payload.findGlobal({ slug: 'header', depth: 2 }).catch(() => null),
    payload.findGlobal({ slug: 'footer', depth: 2 }).catch(() => null),
    payload.findGlobal({ slug: 'site-settings', depth: 2 }).catch(() => null),
    payload.auth({ headers: headersList }).catch(() => null),
  ]);

  if (!doc) {
    notFound();
  }

  const user = (authRes?.user as any) || null;
  const isAuthenticated = Boolean(user);
  const userRole = user?.role ? String(user.role) : null;

  const brandName = String(doc.brand || doc.title || 'Partner');
  const heroBgUrl = getMediaUrl(doc.coverImage, doc.coverImageUrl || '');
  const heroLogoUrl = getMediaUrl(doc.logo, '');
  const keyStats: any[] = Array.isArray(doc.keyStats) ? doc.keyStats : [];
  const cmsSections: any[] = Array.isArray(doc.sections) ? doc.sections : [];

  const customCtas: RepCustomCtaItem[] = Array.isArray(doc.customCtas)
    ? doc.customCtas.map((cta: any) => ({
        id: cta.id,
        label: String(cta.label || ''),
        ctaType: cta.ctaType || 'custom',
        actionSource: cta.actionSource || 'external_url',
        url: typeof cta.url === 'string' ? cta.url : '',
        mediaFileUrl: getMediaUrl(cta.mediaFile, ''),
        requiresLogin: cta.requiresLogin !== false,
        visibleFor: cta.visibleFor || 'all',
      }))
    : [];

  const currentHref =
    doc.slug === 'sunvista' ? '/partners/islas-caiman/sunvista' : `/partners/${doc.slug}`;
  const loginRedirectHref = `/comunidad/login?redirect=${encodeURIComponent(currentHref)}`;
  const otherPartners = PUBLIC_PARTNER_LINKS.filter((p) => p.slug !== doc.slug);

  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      <Navbar data={headerData as any} />

      {/* Hero Banner público del Partner (sin redirección al Portal Trade) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white pt-28 pb-16 sm:pt-36 sm:pb-20">
        {heroBgUrl ? (
          <>
            <img
              src={heroBgUrl}
              alt={brandName}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2a2b2c]/90 via-[#4d4e4f]/75 to-[#1b87c7]/70" />
          </>
        ) : null}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/#partners"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/85 hover:text-white mb-6 no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Partners y Campañas</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5 max-w-3xl">
              {heroLogoUrl ? (
                <div className="w-28 h-20 rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg shrink-0">
                  <img
                    src={heroLogoUrl}
                    alt={`Logo ${brandName}`}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : null}

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold uppercase tracking-wider">
                    Partner · {doc.serviceBadge || doc.category || 'Campaña'}
                  </span>
                  {doc.country ? (
                    <span className="px-3 py-1 rounded-full bg-[#3cac59] text-white text-[11px] font-bold">
                      {doc.country}
                    </span>
                  ) : null}
                </div>

                <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                  {brandName}
                </h1>

                {(doc.tagline || doc.description) ? (
                  <p className="text-sm sm:text-lg text-white/90 leading-relaxed">
                    {doc.tagline || doc.description}
                  </p>
                ) : null}
              </div>
            </div>

            {doc.officialWebsiteUrl || doc.websiteUrl ? (
              <a
                href={doc.officialWebsiteUrl || doc.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs sm:text-sm font-bold shadow-md transition-colors no-underline shrink-0"
              >
                <span>Sitio oficial</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Presentación, cifras clave y alianzas */}
        {(doc.fullDescription || keyStats.length > 0 || doc.strategicAlliance?.enabled) ? (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            {doc.introTitle ? (
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                {doc.introTitle}
              </h2>
            ) : null}
            {doc.fullDescription ? (
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line">
                {doc.fullDescription}
              </p>
            ) : null}
            {keyStats.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {keyStats.map((stat: any, i: number) => (
                  <div
                    key={stat.id || `stat-${i}`}
                    className="rounded-2xl bg-[#f9f9f9] border border-slate-200 p-5 text-center"
                  >
                    <div className="font-heading text-3xl font-extrabold text-[#1b87c7]">
                      {stat.value}
                    </div>
                    <div className="text-sm font-bold text-[#4d4e4f] mt-1">{stat.label}</div>
                    {stat.sublabel ? (
                      <div className="text-xs text-[#4d4e4f]/65 mt-0.5">{stat.sublabel}</div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
            <StrategicAllianceBlock alliance={doc.strategicAlliance} />
          </section>
        ) : null}

        {/* Video destacado si está cargado en CMS */}
        {doc.featuredVideo ? (
          <FeaturedVideoBlock
            video={doc.featuredVideo}
            isAuthenticated={isAuthenticated}
            loginRedirectHref={loginRedirectHref}
          />
        ) : null}

        {/* Secciones modulares (carretes, tours, hoteles, diferenciales, VR, banner de cierre) */}
        {cmsSections.length > 0 ? (
          <RepSectionsRenderer
            sections={cmsSections}
            isAuthenticated={isAuthenticated}
            loginRedirectHref={loginRedirectHref}
          />
        ) : null}

        {/* Botones CTA personalizables desde /admin */}
        {customCtas.length > 0 ? (
          <RepResourcesBar
            brandTitle={brandName}
            repSlug={String(doc.slug || rawSlug)}
            redirectPath={currentHref}
            isAuthenticated={isAuthenticated}
            userRole={userRole}
            customCtas={customCtas}
            imagesKitUrl={doc.mediaKitUrl || ''}
            videosKitUrl={doc.videosKitUrl || ''}
            brochureUrl={getMediaUrl(doc.brochureOrKit, doc.factsheetsUrl || '')}
            latestTrainingUrl={doc.latestTrainingUrl || ''}
            latestTrainingTitle={doc.latestTrainingTitle || ''}
            contactHref={
              doc.contactWhatsapp || (doc.contactEmail ? `mailto:${doc.contactEmail}` : '')
            }
            hasMayoristaContract={false}
          />
        ) : null}

        {/* Navegación entre Partners (separada de REPs) */}
        <section className="pt-8 border-t border-gray-200/80 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/70">
            <Building2 className="w-4 h-4 text-[#1b87c7]" />
            <span>Otros Partners y Campañas</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {otherPartners.map((other) => (
              <a
                key={other.slug}
                href={other.href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-2xl border border-gray-200/80 hover:border-[#1b87c7] p-4 flex items-center justify-center text-center text-xs font-bold text-[#4d4e4f] hover:text-[#1b87c7] transition-colors no-underline"
              >
                {other.name}
              </a>
            ))}
          </div>
        </section>
      </div>

      <Footer data={footerData as any} settings={siteSettings as any} showFaqSection={false} />
    </main>
  );
}
