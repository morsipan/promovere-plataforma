import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSignature,
  Globe,
  Lock,
  MapPin,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import Footer from '@/components/Footer';
import BlogRichText from '@/components/blocks/BlogRichText';
import RepCommunityHeader from '@/components/reps/RepCommunityHeader';
import RepResourcesBar, { type RepCustomCtaItem } from '@/components/reps/RepResourcesBar';
import RepSectionsRenderer, {
  FeaturedVideoBlock,
  StrategicAllianceBlock,
} from '@/components/reps/RepSectionsRenderer';
import { getMediaUrl } from '@/lib/media';
import { getBlogPostSlug, formatBlogDateUtc } from '@/lib/blog';
import { buildAuthHref } from '@/lib/safeRedirect';
import { getEmailActivationStatus, type EmailActivationStatus } from '@/lib/accountActivation';
import { ActivationPendingBanner } from '@/components/comunidad/ActivationPendingNotice';

export const dynamic = 'force-dynamic';

interface RepPageProps {
  params: Promise<{ slug: string }>;
}

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = MONTHS_ES[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function normalizeRepSlug(raw: string): string {
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return decoded
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function fetchPublishedRep(rawSlug: string) {
  const normalized = normalizeRepSlug(rawSlug);
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: 'representations',
      where: {
        and: [
          {
            or: [{ slug: { equals: normalized } }, { slug: { equals: rawSlug } }],
          },
          { isPublished: { equals: true } },
        ],
      },
      depth: 2,
      limit: 1,
    });
    return (res.docs?.[0] as any) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: RepPageProps): Promise<Metadata> {
  const { slug } = await params;
  const rep = await fetchPublishedRep(slug);

  if (!rep) {
    return {
      title: 'Representación no disponible — Promovêre',
    };
  }

  const imageUrl = getMediaUrl(rep.coverImage, rep.coverImageUrl || '');
  const brandTitle = rep.brand || rep.title;

  return {
    title: rep.seo?.metaTitle?.trim() || `${brandTitle} — Nuestras REPS | Comunidad Promovêre`,
    description:
      rep.seo?.metaDescription?.trim() ||
      rep.tagline ||
      rep.description ||
      `${brandTitle}, representación oficial de Promovêre para el trade turístico de América Latina.`,
    openGraph: {
      title: rep.seo?.metaTitle?.trim() || `${brandTitle} — Nuestras REPS | Comunidad Promovêre`,
      description: rep.seo?.metaDescription?.trim() || rep.tagline || rep.description || undefined,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

function matchesBrandName(
  candidate: string | null | undefined,
  brandTitle: string,
  repTitle: string
): boolean {
  if (!candidate) return false;
  const c = candidate.toLowerCase().trim();
  const b = brandTitle.toLowerCase().trim();
  const t = repTitle.toLowerCase().trim();
  if (!c) return false;
  if (c === b || c === t || c.includes(b) || b.includes(c)) return true;
  const firstToken = b.split(/\s+/)[0];
  return firstToken.length >= 5 && c.includes(firstToken);
}

const MODALITY_LABELS: Record<string, string> = {
  webinar: 'Webinar en Vivo',
  presencial: 'Evento Presencial',
  fam_trip: 'Fam Tour / Fam Trip',
  on_demand: 'Capacitación On-Demand',
};

export default async function RepDetailPage({ params }: RepPageProps) {
  const { slug } = await params;
  const rep = await fetchPublishedRep(slug);

  if (!rep || rep.isPublished !== true) {
    notFound();
  }

  const normalizedSlug = normalizeRepSlug(rep.slug || slug);
  const brandTitle = String(rep.brand || rep.title || 'Marca Representada');
  const repTitle = String(rep.title || brandTitle);

  let headerData: any = null;
  let footerData: any = null;
  let siteSettings: any = null;
  let relatedAssets: any[] = [];
  let relatedBlogs: any[] = [];
  let relatedPromoLinks: any[] = [];
  let relatedEvents: any[] = [];
  let relatedPromotions: any[] = [];
  let fallbackTrainingUrl = '';
  let fallbackTrainingTitle = '';
  let hasMayoristaContract = false;
  let isAuthenticated = false;
  let userRole: string | null = null;
  let userEmail: string | null = null;
  let activationStatus: EmailActivationStatus = getEmailActivationStatus(null);

  try {
    const payload = await getPayload({ config });
    const headersList = await headers();
    const authRes = await payload.auth({ headers: headersList }).catch(() => ({ user: null }));
    const user = authRes?.user as any;
    isAuthenticated = Boolean(user?.id);
    userRole = typeof user?.role === 'string' ? user.role : null;
    userEmail = typeof user?.email === 'string' ? user.email : null;
    activationStatus = getEmailActivationStatus(user);
    const isMayoristaOrAdmin = user?.role === 'mayorista' || user?.role === 'admin';

    const [
      headerRes,
      footerRes,
      settingsRes,
      assetsRes,
      blogsRes,
      promoLinksRes,
      eventsRes,
      promotionsRes,
      trainingsRes,
      contractsRes,
    ] = await Promise.all([
      payload.findGlobal({ slug: 'header', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'footer', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'site-settings', depth: 1 }).catch(() => null),
      payload
        .find({
          collection: 'marketing-assets' as any,
          limit: 50,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'blog-posts',
          where: { status: { equals: 'published' } },
          sort: '-publishedDate',
          limit: 60,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'promo-select-links' as any,
          where: { status: { equals: 'approved' } },
          limit: 50,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-events' as any,
          where: { status: { equals: 'active' } },
          sort: 'eventDate',
          limit: 50,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-promotions' as any,
          where: { status: { equals: 'active' } },
          sort: 'validUntil',
          limit: 50,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-trainings' as any,
          where: { isActive: { equals: true } },
          sort: 'order',
          limit: 30,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
      isMayoristaOrAdmin && user?.id
        ? payload
            .find({
              collection: 'contracts',
              where: { agent: { equals: user.id } },
              limit: 50,
              depth: 1,
              overrideAccess: true,
            })
            .catch(() => null)
        : Promise.resolve(null),
    ]);

    headerData = headerRes;
    footerData = footerRes;
    siteSettings = settingsRes;

    relatedAssets = ((assetsRes?.docs || []) as any[])
      .filter((a) => matchesBrandName(a.destinationOrBrand, brandTitle, repTitle))
      .slice(0, 6);

    relatedBlogs = ((blogsRes?.docs || []) as any[])
      .filter(
        (b) =>
          matchesBrandName(b.brand, brandTitle, repTitle) ||
          matchesBrandName(b.category, brandTitle, repTitle) ||
          matchesBrandName(b.title, brandTitle, repTitle)
      )
      .slice(0, 3);

    relatedPromoLinks = ((promoLinksRes?.docs || []) as any[])
      .filter((pl) => {
        const repObj =
          typeof pl.brandOrRep === 'object' && pl.brandOrRep !== null ? pl.brandOrRep : null;
        if (repObj && String(repObj.id) === String(rep.id)) return true;
        if (pl.brandOrRep && String(pl.brandOrRep) === String(rep.id)) return true;
        return matchesBrandName(pl.brandName, brandTitle, repTitle);
      })
      .slice(0, 6);

    const nowMs = Date.now();

    // Eventos / Webinars vigentes de esta REP
    const matchedEvents = ((eventsRes?.docs || []) as any[]).filter(
      (ev) =>
        matchesBrandName(ev.title, brandTitle, repTitle) ||
        matchesBrandName(ev.speaker, brandTitle, repTitle) ||
        matchesBrandName(ev.description, brandTitle, repTitle)
    );

    relatedEvents = matchedEvents
      .filter((ev) => {
        if (ev.modality === 'on_demand') return true;
        if (!ev.eventDate) return true;
        const ts = new Date(ev.eventDate).getTime();
        return Number.isNaN(ts) || ts >= nowMs - 86_400_000;
      })
      .slice(0, 3);

    // Respaldo automático de "Ver última capacitación" si existe evento grabado o cápsula de esta REP
    const recordedEvent = matchedEvents.find((ev) => Boolean(ev.recordingUrl));
    if (recordedEvent) {
      fallbackTrainingUrl = String(recordedEvent.recordingUrl || '').trim();
      fallbackTrainingTitle = String(recordedEvent.title || '').trim();
    } else {
      const matchedTraining = ((trainingsRes?.docs || []) as any[]).find(
        (tr) =>
          matchesBrandName(tr.brandOrDestination, brandTitle, repTitle) ||
          matchesBrandName(tr.title, brandTitle, repTitle)
      );
      if (matchedTraining) {
        fallbackTrainingUrl = '/comunidad/dashboard#capacitaciones';
        fallbackTrainingTitle = String(matchedTraining.title || '').trim();
      }
    }

    // Promociones e incentivos vigentes de esta REP (sin mostrar vencidos)
    relatedPromotions = ((promotionsRes?.docs || []) as any[])
      .filter((pr) => {
        const matchesRep =
          matchesBrandName(pr.title, brandTitle, repTitle) ||
          matchesBrandName(pr.description, brandTitle, repTitle);
        if (!matchesRep) return false;
        if (!pr.validUntil) return true;
        const untilTs = new Date(pr.validUntil).getTime();
        return Number.isNaN(untilTs) || untilTs >= nowMs - 86_400_000;
      })
      .slice(0, 4);

    if (contractsRes?.docs) {
      hasMayoristaContract = (contractsRes.docs as any[]).some((c) => {
        const cRep =
          typeof c.representation === 'object' && c.representation !== null
            ? c.representation
            : null;
        if (cRep && String(cRep.id) === String(rep.id)) return true;
        if (c.representation && String(c.representation) === String(rep.id)) return true;
        return matchesBrandName(c.brandName, brandTitle, repTitle);
      });
    }
  } catch (err) {
    console.warn('[RepDetailPage] Error cargando ecosistema:', err);
  }

  const coverUrl = getMediaUrl(rep.coverImage, rep.coverImageUrl || '');
  const logoUrl = getMediaUrl(rep.logo, '');
  const officialUrl = rep.officialWebsiteUrl || rep.websiteUrl || '';
  const imagesKitUrl = typeof rep.mediaKitUrl === 'string' ? rep.mediaKitUrl.trim() : '';
  const videosKitUrl = typeof rep.videosKitUrl === 'string' ? rep.videosKitUrl.trim() : '';
  const brochureUrl =
    getMediaUrl(rep.brochureOrKit, '') ||
    (typeof rep.factsheetsUrl === 'string' ? rep.factsheetsUrl.trim() : '');
  const latestTrainingUrl =
    (typeof rep.latestTrainingUrl === 'string' && rep.latestTrainingUrl.trim()) ||
    fallbackTrainingUrl;
  const latestTrainingTitle =
    (typeof rep.latestTrainingTitle === 'string' && rep.latestTrainingTitle.trim()) ||
    fallbackTrainingTitle;

  const keyStats: Array<{ value: string; label: string; sublabel?: string }> = Array.isArray(
    rep.keyStats
  )
    ? rep.keyStats.filter((s: any) => s?.value && s?.label)
    : [];
  const customCtas: RepCustomCtaItem[] = Array.isArray(rep.customCtas)
    ? rep.customCtas
        .filter((c: any) => c?.label)
        .map((c: any) => ({
          id: c.id,
          label: String(c.label),
          ctaType: c.ctaType || 'custom',
          actionSource: c.actionSource || 'external_url',
          url: typeof c.url === 'string' ? c.url.trim() : '',
          mediaFileUrl: getMediaUrl(c.mediaFile, ''),
          requiresLogin: c.requiresLogin !== false,
          visibleFor: c.visibleFor || 'all',
        }))
    : [];
  const promoSelectCustom: any[] = Array.isArray(rep.promoSelectCustom)
    ? rep.promoSelectCustom.filter((p: any) => p?.operatorName && p?.promoUrl)
    : [];
  const sections: any[] = Array.isArray(rep.sections) ? rep.sections : [];
  const highlights: Array<{ title: string; description: string }> = Array.isArray(rep.highlights)
    ? rep.highlights.filter((h: any) => h?.title && h?.description)
    : [];
  const targetSegments: Array<{ segment: string }> = Array.isArray(rep.targetSegments)
    ? rep.targetSegments.filter((s: any) => s?.segment)
    : [];
  const galleryItems: Array<{ url: string; caption: string }> = Array.isArray(rep.gallery)
    ? rep.gallery
        .map((g: any) => ({
          url: getMediaUrl(g?.image, ''),
          caption: typeof g?.caption === 'string' ? g.caption : '',
        }))
        .filter((g: any) => Boolean(g.url))
    : [];

  // Navegación contenida siempre dentro de Comunidad (editable en Tab 1, nunca vuelve a `/`)
  const configuredBackUrl =
    typeof rep.backToCommunityUrl === 'string' &&
    rep.backToCommunityUrl.trim().startsWith('/comunidad')
      ? rep.backToCommunityUrl.trim()
      : '';
  const backToRepsHref =
    configuredBackUrl || (isAuthenticated ? '/comunidad/dashboard#marcas' : '/comunidad#reps');
  const backToRepsLabel =
    (typeof rep.backToCommunityLabel === 'string' && rep.backToCommunityLabel.trim()) ||
    'Volver a Comunidad';
  const loginRedirectHref = buildAuthHref('/comunidad/login', `/reps/${normalizedSlug}`);
  const contactHref =
    rep.contactWhatsapp?.trim() ||
    `mailto:${rep.contactEmail || 'marketing@promovere.com.ar'}?subject=${encodeURIComponent(
      `Consulta Comercial / Capacitación — ${brandTitle}`
    )}`;

  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-roboto">
      {/* Header contextual de Comunidad */}
      <RepCommunityHeader
        headerData={headerData}
        isAuthenticated={isAuthenticated}
        currentRepSlug={normalizedSlug}
        activationStatus={activationStatus}
        userEmail={userEmail}
      />

      {/* 1. HERO PANORÁMICO DE LA REP */}
      <header className="relative pt-24 pb-16 sm:pb-20 bg-[#4d4e4f] text-white overflow-hidden">
        {coverUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url("${coverUrl}")` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a2b2c]/95 via-[#4d4e4f]/75 to-[#4d4e4f]/55 pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={backToRepsHref}
              className="inline-flex items-center gap-2 text-xs font-bold text-white/90 hover:text-white transition-colors no-underline"
            >
              <ArrowLeft className="w-4 h-4 text-white" />
              <span>{backToRepsLabel}</span>
            </Link>
            <Link
              href={isAuthenticated ? '/comunidad/dashboard' : '/comunidad'}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-bold no-underline transition-colors"
            >
              <span>{isAuthenticated ? 'Ir a mi Panel Comunidad' : 'Ir a Comunidad B2B'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-2">
            <div className="max-w-3xl space-y-4">
              {logoUrl && (
                <div className="inline-flex items-center justify-center bg-white rounded-2xl px-4 py-2.5 shadow-md">
                  <img
                    src={logoUrl}
                    alt={`Logo ${brandTitle}`}
                    className="h-9 sm:h-11 w-auto max-w-[180px] object-contain"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {rep.category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-xs font-bold uppercase tracking-wider shadow-xs">
                    <Building2 className="w-3.5 h-3.5 text-[#4d4e4f]" />
                    <span>{rep.category}</span>
                  </span>
                )}
                {rep.tag && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-xs font-bold shadow-xs">
                    {rep.tag}
                  </span>
                )}
                {rep.country && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold">
                    <MapPin className="w-3.5 h-3.5 text-white" />
                    <span>{rep.country}</span>
                  </span>
                )}
              </div>

              <h1 className="font-baloo text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight">
                {brandTitle}
              </h1>

              <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                {rep.tagline || rep.description}
              </p>
            </div>

            {officialUrl ? (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {isAuthenticated ? (
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs font-bold shadow-sm no-underline transition-colors"
                  >
                    <Globe className="w-4 h-4 text-[#1b87c7]" />
                    <span>Sitio Oficial</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#4d4e4f]" />
                  </a>
                ) : (
                  <Link
                    href={loginRedirectHref}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs font-bold shadow-sm no-underline transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#1b87c7]" />
                    <span>Sitio Oficial</span>
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Aviso de activación pendiente por correo (5 días, no bloqueante) */}
        {isAuthenticated && activationStatus.isPending ? (
          <ActivationPendingBanner status={activationStatus} userEmail={userEmail} />
        ) : null}

        {/* 2. FRANJA DE HITOS Y CIFRAS CLAVE */}
        {keyStats.length > 0 && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {keyStats.map((stat, idx) => (
              <div
                key={`stat-${idx}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-1"
              >
                <div className="font-baloo text-3xl sm:text-4xl font-extrabold text-[#1b87c7] leading-none">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#4d4e4f]/80 leading-snug mt-1">
                  {stat.label}
                </div>
                {stat.sublabel ? (
                  <div className="text-[11px] text-[#4d4e4f]/60 leading-snug">
                    {stat.sublabel}
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        )}

        {/* 3. PROPUESTA COMERCIAL, DIFERENCIALES, PERFILES IDEALES Y RECURSOS CON LOGIN GATE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                {rep.introTitle || `Sobre ${brandTitle}`}
              </h2>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line">
                {rep.fullDescription || rep.description}
              </p>
              {rep.content && (
                <div className="pt-2 border-t border-slate-100">
                  <BlogRichText content={rep.content} />
                </div>
              )}
            </div>

            {/* Alianza Estratégica Oficial (si está habilitada en Tab 2) */}
            <StrategicAllianceBlock alliance={rep.strategicAlliance} />

            {/* Video Destacado de la Marca (si está cargado en Tab 2) */}
            <FeaturedVideoBlock
              video={rep.featuredVideo}
              isAuthenticated={isAuthenticated}
              loginRedirectHref={loginRedirectHref}
            />

            {highlights.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f]">
                  Diferenciales clave para tu venta
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {highlights.map((item, idx) => (
                    <div
                      key={`hl-${idx}`}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md p-5 transition-all space-y-2"
                    >
                      <div className="inline-flex items-center gap-2 text-[#4d4e4f]">
                        <CheckCircle2 className="w-4 h-4 text-[#1b87c7] shrink-0" />
                        <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: Perfiles Ideales + Barra de Recursos Descargables y Capacitación */}
          <aside className="lg:col-span-5 space-y-6">
            {targetSegments.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
                  <Users className="w-4 h-4 text-[#4d4e4f]" />
                  <span>Perfiles de pasajero ideales</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {targetSegments.map((seg, idx) => (
                    <span
                      key={`seg-${idx}`}
                      className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#4d4e4f]"
                    >
                      {seg.segment}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 4. BARRA DE RECURSOS DESCARGABLES, BOTONES CTA PERSONALIZABLES Y CAPACITACIÓN */}
            <RepResourcesBar
              brandTitle={brandTitle}
              repSlug={normalizedSlug}
              isAuthenticated={isAuthenticated}
              userRole={userRole}
              customCtas={customCtas}
              imagesKitUrl={imagesKitUrl}
              videosKitUrl={videosKitUrl}
              brochureUrl={brochureUrl}
              latestTrainingUrl={latestTrainingUrl}
              latestTrainingTitle={latestTrainingTitle}
              contactHref={contactHref}
              hasMayoristaContract={hasMayoristaContract}
            />
          </aside>
        </section>

        {/* SECCIONES MODULARES 100% EDITABLES EN /admin (Galerías, Carretes, Conectividad, Tour VR 360°, Banner de Cierre) */}
        <RepSectionsRenderer
          sections={sections}
          isAuthenticated={isAuthenticated}
          loginRedirectHref={loginRedirectHref}
        />

        {/* GALERÍA COMPLEMENTARIA (SI EXISTE) */}
        {galleryItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f]">
              Galería de {brandTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryItems.map((img, idx) => (
                <figure
                  key={`gal-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                >
                  <img
                    src={img.url}
                    alt={img.caption || brandTitle}
                    loading="lazy"
                    className="w-full h-52 object-cover"
                  />
                  {img.caption && (
                    <figcaption className="px-4 py-2.5 text-xs text-[#4d4e4f]/75">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* 5. BLOQUE DINÁMICO INFERIOR: TODO LO VIGENTE DE LA REP */}
        <section className="space-y-10">
          {/* 5A. Próximo Webinar / Eventos de la REP */}
          {relatedEvents.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f] flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#1b87c7]" />
                  <span>Próximos Webinars y Eventos de {brandTitle}</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedEvents.map((ev) => {
                  const dateLabel = formatDateEs(ev.eventDate);
                  const modalityLabel = MODALITY_LABELS[ev.modality] || 'Evento Trade';
                  const actionUrl = ev.registrationUrl || ev.recordingUrl || '';
                  return (
                    <article
                      key={String(ev.id)}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md p-5 transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#f9f9f9] border border-slate-200 text-[10px] font-bold uppercase text-[#4d4e4f]">
                            {modalityLabel}
                          </span>
                          {dateLabel ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4d4e4f]/70">
                              <Clock className="w-3 h-3 text-[#1b87c7]" />
                              <span>{dateLabel}</span>
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f] leading-snug">
                          {ev.title}
                        </h3>
                        {ev.description ? (
                          <p className="text-xs text-[#4d4e4f]/75 leading-relaxed line-clamp-3">
                            {ev.description}
                          </p>
                        ) : null}
                      </div>

                      {actionUrl ? (
                        isAuthenticated ? (
                          <a
                            href={actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
                          >
                            <span>{ev.registrationUrl ? 'Inscribirme al evento' : 'Ver grabación'}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-white" />
                          </a>
                        ) : (
                          <Link
                            href={loginRedirectHref}
                            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs font-bold no-underline transition-colors"
                          >
                            <Lock className="w-3.5 h-3.5 text-[#1b87c7]" />
                            <span>Iniciar sesión para acceder</span>
                          </Link>
                        )
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5B. Promociones e Incentivos Vigentes de la REP */}
          {relatedPromotions.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f] flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#1b87c7]" />
                <span>Promociones e Incentivos Vigentes</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {relatedPromotions.map((pr) => {
                  const validUntilLabel = formatDateEs(pr.validUntil);
                  return (
                    <article
                      key={String(pr.id)}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md p-5 transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {pr.benefitBadge ? (
                            <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] font-bold">
                              {pr.benefitBadge}
                            </span>
                          ) : null}
                          {validUntilLabel ? (
                            <span className="text-[11px] font-semibold text-[#4d4e4f]/65">
                              Vigente hasta {validUntilLabel}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug">
                          {pr.title}
                        </h3>
                        {pr.description ? (
                          <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed line-clamp-3">
                            {pr.description}
                          </p>
                        ) : null}
                      </div>

                      {pr.ctaUrl ? (
                        isAuthenticated ? (
                          <a
                            href={pr.ctaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
                          >
                            <span>{pr.ctaLabel || 'Consultar Promoción'}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-white" />
                          </a>
                        ) : (
                          <Link
                            href={loginRedirectHref}
                            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs font-bold no-underline transition-colors"
                          >
                            <Lock className="w-3.5 h-3.5 text-[#1b87c7]" />
                            <span>Iniciar sesión para consultar</span>
                          </Link>
                        )
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5C. Materiales Descargables Adicionales (MarketingAssets — con control de Login) */}
          {relatedAssets.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f]">
                Materiales y Piezas Descargables
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {relatedAssets.map((asset) => {
                  const fileUrl = getMediaUrl(asset.file, '');
                  const thumbUrl = getMediaUrl(asset.thumbnail, '') || fileUrl;
                  return (
                    <article
                      key={String(asset.id)}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md overflow-hidden transition-all flex flex-col justify-between"
                    >
                      {thumbUrl && (
                        <div className="h-44 w-full bg-slate-100 overflow-hidden">
                          <img
                            src={thumbUrl}
                            alt={asset.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f9f9f9] border border-slate-200 text-[#4d4e4f] text-[10px] font-bold uppercase mb-1.5">
                            {asset.destinationOrBrand}
                          </span>
                          <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f] leading-snug">
                            {asset.title}
                          </h3>
                        </div>
                        {fileUrl ? (
                          isAuthenticated ? (
                            <a
                              href={fileUrl}
                              download
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
                            >
                              <Download className="w-3.5 h-3.5 text-white" />
                              <span>Descargar material</span>
                            </a>
                          ) : (
                            <Link
                              href={loginRedirectHref}
                              className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs font-bold no-underline transition-colors"
                            >
                              <Lock className="w-3.5 h-3.5 text-[#1b87c7]" />
                              <span>Iniciar sesión para descargar</span>
                            </Link>
                          )
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5D. Guías Prácticas y Notas Relacionadas (rutas relativas /blog/[slug]) */}
          {relatedBlogs.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#1b87c7]" />
                  <span>Guías Prácticas y Notas Relacionadas</span>
                </h2>
                <Link
                  href="/blog"
                  className="text-xs font-bold text-[#1b87c7] hover:underline no-underline"
                >
                  Ver todo Promo News →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedBlogs.map((post) => {
                  const postHref = `/blog/${getBlogPostSlug(post)}`;
                  const imgSrc =
                    getMediaUrl(post.coverImage, '') ||
                    post.coverImageUrl ||
                    coverUrl ||
                    '/assets/reps/rep-hero-caribe-mexicano.jpg';
                  const dateLabel = formatBlogDateUtc(post.publishedDate);
                  return (
                    <article
                      key={String(post.id)}
                      className="group bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md overflow-hidden transition-all flex flex-col justify-between"
                    >
                      <Link
                        href={postHref}
                        className="block h-40 w-full overflow-hidden bg-slate-100"
                      >
                        <img
                          src={imgSrc}
                          alt={post.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </Link>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          {dateLabel && (
                            <p className="text-[11px] font-semibold text-[#4d4e4f]/60 mb-1">
                              {dateLabel}
                            </p>
                          )}
                          <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f] leading-snug line-clamp-2">
                            <Link href={postHref} className="no-underline text-inherit">
                              {post.title}
                            </Link>
                          </h3>
                        </div>
                        <Link
                          href={postHref}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1b87c7] no-underline"
                        >
                          <span>Leer nota completa</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#1b87c7]" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. PROMO SELECT DE LA REP + ACCESO CONTRATO MAYORISTA */}
          {(relatedPromoLinks.length > 0 ||
            promoSelectCustom.length > 0 ||
            (isAuthenticated && hasMayoristaContract)) && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
                  <Store className="w-4 h-4 text-[#4d4e4f]" />
                  <span>Promo Select — Operadores Mayoristas Oficiales</span>
                </div>
                {isAuthenticated && hasMayoristaContract ? (
                  <Link
                    href="/comunidad/dashboard/contratos"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
                  >
                    <FileSignature className="w-3.5 h-3.5 text-white" />
                    <span>Ver mi contrato vigente</span>
                  </Link>
                ) : null}
              </div>

              {(relatedPromoLinks.length > 0 || promoSelectCustom.length > 0) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {promoSelectCustom.map((op: any, idx: number) => {
                    const opLogo = getMediaUrl(op.operatorLogo, '');
                    const cardInner = (
                      <>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            {opLogo ? (
                              <img
                                src={opLogo}
                                alt={op.operatorName}
                                className="h-6 w-auto max-w-[120px] object-contain"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#1b87c7]">
                                {op.tag || 'Operador Oficial'}
                              </span>
                            )}
                            {isAuthenticated ? (
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-[#1b87c7] shrink-0" />
                            )}
                          </div>
                          <h3 className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] leading-snug">
                            {op.operatorName}
                          </h3>
                        </div>
                        <span className="text-xs font-bold text-[#1b87c7]">
                          {isAuthenticated ? 'Ver operador →' : 'Iniciar sesión para acceder →'}
                        </span>
                      </>
                    );
                    return isAuthenticated ? (
                      <a
                        key={op.id || `psc-${idx}`}
                        href={op.promoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 no-underline"
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <Link
                        key={op.id || `psc-${idx}`}
                        href={loginRedirectHref}
                        className="rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 no-underline"
                      >
                        {cardInner}
                      </Link>
                    );
                  })}
                  {relatedPromoLinks.map((pl) => {
                    const mayorista =
                      typeof pl.mayoristaUser === 'object' && pl.mayoristaUser !== null
                        ? pl.mayoristaUser.agencyName ||
                          pl.mayoristaUser.company ||
                          pl.mayoristaUser.name
                        : 'Operador Oficial';
                    const linkCardInner = (
                      <>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#1b87c7]">{mayorista}</span>
                            {isAuthenticated ? (
                              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-[#1b87c7] shrink-0" />
                            )}
                          </div>
                          <h3 className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] leading-snug">
                            {pl.campaignTitle}
                          </h3>
                        </div>
                        <span className="text-xs font-bold text-[#1b87c7]">
                          {isAuthenticated ? 'Ver operador →' : 'Iniciar sesión para acceder →'}
                        </span>
                      </>
                    );
                    return isAuthenticated ? (
                      <a
                        key={String(pl.id)}
                        href={pl.externalPromoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 no-underline"
                      >
                        {linkCardInner}
                      </a>
                    ) : (
                      <Link
                        key={String(pl.id)}
                        href={loginRedirectHref}
                        className="rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 no-underline"
                      >
                        {linkCardInner}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>

      <Footer data={footerData} settings={siteSettings} />
    </main>
  );
}
