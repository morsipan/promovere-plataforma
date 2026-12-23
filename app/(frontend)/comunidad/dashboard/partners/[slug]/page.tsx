import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  MapPin,
  Tag,
} from 'lucide-react';
import {
  PARTNER_TO_CMS_SLUG,
  getPartnersCampaignCatalog,
  matchesPartnerKeywords,
  type PartnerCampaignItem,
} from '@/lib/partnersCatalog';
import {
  getPromoCategoryLabel,
  normalizeBlogCategory,
} from '@/lib/communityTaxonomies';
import { getMediaUrl } from '@/lib/media';
import { formatBlogDateUtc, getBlogPostSlug } from '@/lib/blog';
import { slugifyBrand } from '@/lib/brands';
import RepSectionsRenderer, {
  FeaturedVideoBlock,
  StrategicAllianceBlock,
} from '@/components/reps/RepSectionsRenderer';
import RepResourcesBar, { type RepCustomCtaItem } from '@/components/reps/RepResourcesBar';

export const dynamic = 'force-dynamic';

interface PartnerLandingPageProps {
  params: Promise<{ slug: string }>;
}

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS_ES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export default async function ComunidadPartnerDetailPage({
  params,
}: PartnerLandingPageProps) {
  const { slug } = await params;
  const decodedSlug = slugifyBrand(decodeURIComponent(slug));

  const payload = await getPayload({ config });
  const headersList = await headers();
  const authRes = await payload.auth({ headers: headersList }).catch(() => null);
  const user = authRes?.user as any;

  if (!user) {
    redirect(
      `/comunidad/login?redirect=${encodeURIComponent(`/comunidad/dashboard/partners/${slug}`)}`
    );
  }

  const userRole = String(user.role || 'minorista');
  const cmsCandidateSlug = PARTNER_TO_CMS_SLUG[decodedSlug] || decodedSlug;

  const [catalog, repsRes, cmsPartnerRes, promosRes, eventsRes, contentRes, trainingsRes, blogRes] =
    await Promise.all([
      getPartnersCampaignCatalog(payload),
      payload
        .find({
          collection: 'representations',
          where: { isPublished: { equals: true } },
          sort: 'order',
          depth: 1,
          limit: 50,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'representations',
          where: { slug: { equals: cmsCandidateSlug } },
          depth: 2,
          limit: 1,
          overrideAccess: true,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'community-promotions',
          user,
          overrideAccess: false,
          depth: 1,
          sort: 'validUntil',
          limit: 100,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'community-events',
          user,
          overrideAccess: false,
          depth: 1,
          sort: 'eventDate',
          limit: 100,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'community-content',
          user,
          overrideAccess: false,
          depth: 2,
          sort: '-createdAt',
          limit: 100,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'community-trainings',
          where: { status: { equals: 'published' } },
          depth: 1,
          limit: 50,
        })
        .catch(() => ({ docs: [] })),
      payload
        .find({
          collection: 'blog-posts',
          where: { status: { equals: 'published' } },
          sort: '-createdAt',
          depth: 1,
          limit: 100,
        })
        .catch(() => ({ docs: [] })),
    ]);

  let partner: PartnerCampaignItem | null =
    catalog.find(
      (item) =>
        item.slug === decodedSlug ||
        (item.cmsPartnerSlug && item.cmsPartnerSlug === decodedSlug)
    ) || null;

  const publishedReps: any[] = repsRes?.docs || [];
  const cmsPartnerDoc: any = cmsPartnerRes?.docs?.[0] || null;
  const isDraftSlot = Boolean(cmsPartnerDoc && cmsPartnerDoc.status === 'draft');

  if (!partner) {
    const matchedRep =
      publishedReps.find(
        (r: any) => slugifyBrand(String(r.slug || r.brand || r.title || '')) === decodedSlug
      ) || cmsPartnerDoc;

    if (matchedRep) {
      const repName = String(matchedRep.brand || matchedRep.title || 'Partner');
      partner = {
        slug: String(matchedRep.slug || decodedSlug),
        name: repName,
        category: String(matchedRep.category || 'Representación Oficial'),
        description: String(matchedRep.tagline || matchedRep.description || ''),
        initials: repName.slice(0, 2).toUpperCase(),
        logoUrl: getMediaUrl(matchedRep.logo, ''),
        externalUrl: typeof matchedRep.websiteUrl === 'string' ? matchedRep.websiteUrl : '',
        sourceType: 'representation',
        linkedRepSlug: matchedRep.isPublished && matchedRep.slug ? String(matchedRep.slug) : null,
        cmsPartnerSlug: matchedRep.slug ? String(matchedRep.slug) : null,
        matchKeywords: [repName.toLowerCase(), decodedSlug.replace(/-/g, ' ')],
      };
    }
  }

  if (!partner) {
    notFound();
  }

  const activeCmsDoc = cmsPartnerDoc && cmsPartnerDoc.status === 'active' ? cmsPartnerDoc : null;
  const heroBgUrl = activeCmsDoc
    ? getMediaUrl(activeCmsDoc.coverImage, activeCmsDoc.coverImageUrl || '')
    : '';
  const heroLogoUrl =
    (activeCmsDoc && getMediaUrl(activeCmsDoc.logo, '')) || partner.logoUrl;

  const customCtas: RepCustomCtaItem[] = Array.isArray(activeCmsDoc?.customCtas)
    ? activeCmsDoc.customCtas.map((cta: any) => ({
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

  const keyStats: any[] = Array.isArray(activeCmsDoc?.keyStats) ? activeCmsDoc.keyStats : [];
  const cmsSections: any[] = Array.isArray(activeCmsDoc?.sections) ? activeCmsDoc.sections : [];

  const relatedPromos = (promosRes?.docs || []).filter((p: any) => {
    const repName =
      p?.representation && typeof p.representation === 'object'
        ? `${p.representation.title || ''} ${p.representation.brand || ''}`
        : '';
    return matchesPartnerKeywords(partner!, [p?.title, p?.description, repName]);
  });

  const relatedEvents = (eventsRes?.docs || []).filter((ev: any) => {
    const repName =
      ev?.representation && typeof ev.representation === 'object'
        ? `${ev.representation.title || ''} ${ev.representation.brand || ''}`
        : '';
    return matchesPartnerKeywords(partner!, [ev?.title, ev?.description, repName]);
  });

  const relatedResources = (contentRes?.docs || []).filter((c: any) => {
    const repName =
      c?.representation && typeof c.representation === 'object'
        ? `${c.representation.title || ''} ${c.representation.brand || ''}`
        : '';
    return matchesPartnerKeywords(partner!, [c?.title, c?.brand, repName]);
  });

  const relatedTrainings = (trainingsRes?.docs || []).filter((t: any) =>
    matchesPartnerKeywords(partner!, [t?.title, t?.brandOrDestination, t?.description])
  );

  const relatedBlogPosts = (blogRes?.docs || [])
    .filter((b: any) => matchesPartnerKeywords(partner!, [b?.title, b?.brand, b?.excerpt]))
    .slice(0, 6);

  const otherPartners = catalog.filter((item) => item.slug !== partner!.slug).slice(0, 6);
  const roleLabel =
    userRole === 'mayorista'
      ? 'Acceso Mayorista'
      : userRole === 'minorista'
        ? 'Acceso Minorista'
        : 'Portal Trade';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10 font-sans text-[#4d4e4f]">
      {/* Hero Banner del Partner / Campaña */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white p-7 sm:p-10 shadow-lg">
        {heroBgUrl ? (
          <>
            <img
              src={heroBgUrl}
              alt={partner.name}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2a2b2c]/90 via-[#4d4e4f]/75 to-[#1b87c7]/70" />
          </>
        ) : null}

        <div className="relative z-10">
          <Link
            href="/comunidad/dashboard/partners"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/85 hover:text-white mb-6 no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Partners y Campañas</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div className="flex items-start gap-5 max-w-3xl">
              <div className="w-24 h-20 rounded-2xl bg-white p-3 flex items-center justify-center shadow-md shrink-0">
                {heroLogoUrl ? (
                  <img
                    src={heroLogoUrl}
                    alt={`Logo ${partner.name}`}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="font-heading text-2xl font-extrabold text-[#1b87c7]">
                    {partner.initials}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold uppercase tracking-wider">
                    {activeCmsDoc?.serviceBadge || partner.category}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-[#3cac59] text-white text-[11px] font-bold">
                    {roleLabel}
                  </span>
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  {activeCmsDoc?.brand || partner.name}
                </h1>
                {(activeCmsDoc?.tagline || partner.description) ? (
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    {activeCmsDoc?.tagline || partner.description}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {partner.linkedRepSlug ? (
                <Link
                  href={`/reps/${encodeURIComponent(partner.linkedRepSlug)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs font-bold shadow-sm no-underline"
                >
                  <span>Ver ficha REP</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ) : null}
              {partner.externalUrl ? (
                <a
                  href={partner.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 hover:bg-white/25 text-white text-xs font-bold no-underline"
                >
                  <span>Sitio oficial</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Aviso limpio para slots extensibles en borrador (Arajet / Coris) */}
      {isDraftSlot && !activeCmsDoc ? (
        <section className="rounded-3xl bg-white border border-dashed border-[#1b87c7]/40 p-8 text-center space-y-2">
          <h2 className="font-heading text-2xl font-extrabold text-[#4d4e4f]">
            Landing de {partner.name} preparada para carga editorial
          </h2>
          <p className="text-sm text-[#4d4e4f]/75 max-w-2xl mx-auto">
            La estructura editable ya está creada en <strong>/admin → Marcas y reps</strong> en
            estado borrador. Cuando se definan los textos, recursos y enlaces oficiales, se activa
            directamente en esta misma plantilla.
          </p>
        </section>
      ) : null}

      {/* Presentación editorial, cifras clave y alianza (100% CMS) */}
      {activeCmsDoc && (activeCmsDoc.fullDescription || keyStats.length > 0) ? (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          {activeCmsDoc.introTitle ? (
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
              {activeCmsDoc.introTitle}
            </h2>
          ) : null}
          {activeCmsDoc.fullDescription ? (
            <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line">
              {activeCmsDoc.fullDescription}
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
          <StrategicAllianceBlock alliance={activeCmsDoc.strategicAlliance} />
        </section>
      ) : null}

      {/* Video destacado si existe en CMS */}
      {activeCmsDoc?.featuredVideo ? (
        <FeaturedVideoBlock video={activeCmsDoc.featuredVideo} isAuthenticated={true} />
      ) : null}

      {/* Secciones modulares replicadas desde /admin (carretes, tours, hoteles, diferenciales, VR, banner cierre) */}
      {cmsSections.length > 0 ? (
        <RepSectionsRenderer sections={cmsSections} isAuthenticated={true} />
      ) : null}

      {/* CTAs personalizables desde /admin (Drive, conectividad, capacitación, contratos, PDF) */}
      {activeCmsDoc && customCtas.length > 0 ? (
        <RepResourcesBar
          brandTitle={activeCmsDoc.brand || partner.name}
          repSlug={activeCmsDoc.slug || partner.slug}
          isAuthenticated={true}
          userRole={userRole}
          customCtas={customCtas}
          imagesKitUrl={activeCmsDoc.mediaKitUrl || ''}
          videosKitUrl={activeCmsDoc.videosKitUrl || ''}
          brochureUrl={getMediaUrl(activeCmsDoc.brochureOrKit, activeCmsDoc.factsheetsUrl || '')}
          latestTrainingUrl={activeCmsDoc.latestTrainingUrl || ''}
          latestTrainingTitle={activeCmsDoc.latestTrainingTitle || ''}
          contactHref={
            activeCmsDoc.contactWhatsapp ||
            (activeCmsDoc.contactEmail ? `mailto:${activeCmsDoc.contactEmail}` : '')
          }
          hasMayoristaContract={false}
        />
      ) : null}

      {/* 1. Promociones e Incentivos vinculados (sin tarifas públicas) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3cac59]">
              <Tag className="w-4 h-4" />
              <span>Promociones e Incentivos</span>
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[#4d4e4f]">
              Beneficios vigentes para {partner.name}
            </h2>
          </div>
          <Link
            href="/comunidad/dashboard#promociones"
            className="text-xs font-bold text-[#1b87c7] hover:underline no-underline"
          >
            Ver todas →
          </Link>
        </div>

        {relatedPromos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-6 text-sm text-[#4d4e4f]/75">
            No hay promociones específicas cargadas para este partner en tu perfil ({roleLabel}) en
            este momento. Consultá el listado general en Promociones e Incentivos.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {relatedPromos.map((promo: any) => {
              const imgUrl = getMediaUrl(promo.coverImage, '');
              return (
                <article
                  key={String(promo.id)}
                  className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {imgUrl ? (
                      <div className="h-44 w-full overflow-hidden bg-slate-100">
                        <img
                          src={imgUrl}
                          alt={promo.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="p-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#1b87c7]/10 text-[#0e6aa3] text-[11px] font-bold">
                          {getPromoCategoryLabel(promo.promoType)}
                        </span>
                        {promo.benefitBadge ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#3cac59]/10 text-[#235831] text-[11px] font-bold">
                            {promo.benefitBadge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-heading text-lg font-extrabold text-[#4d4e4f] leading-snug">
                        {promo.title}
                      </h3>
                      <p className="text-sm text-[#4d4e4f]/80 leading-relaxed">
                        {promo.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 bg-[#f9f9f9] border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-[#4d4e4f]/70">
                      <Clock className="w-3.5 h-3.5" />
                      Vigente hasta {formatDateEs(promo.validUntil)}
                    </span>
                    {promo.ctaUrl ? (
                      <a
                        href={promo.ctaUrl}
                        target={promo.ctaUrl.startsWith('http') ? '_blank' : undefined}
                        rel={promo.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#3cac59] text-white font-bold no-underline"
                      >
                        <span>{promo.ctaLabel || 'Consultar'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Materiales Comerciales y Eventos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
            <FolderOpen className="w-4 h-4" />
            <span>Recursos Comerciales</span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#4d4e4f]">
            Materiales y descargas
          </h2>
          {relatedResources.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-6 text-sm text-[#4d4e4f]/75">
              Próximamente se sumarán materiales específicos adicionales para {partner.name}.
            </div>
          ) : (
            <div className="space-y-3">
              {relatedResources.map((res: any) => {
                const fileObj =
                  Array.isArray(res.attachments) && res.attachments[0]?.file
                    ? res.attachments[0].file
                    : null;
                const downloadUrl = getMediaUrl(fileObj, res.externalUrl || '');
                return (
                  <div
                    key={String(res.id)}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="font-heading text-base font-bold text-[#4d4e4f] truncate">
                        {res.title}
                      </h3>
                      <p className="text-xs text-[#4d4e4f]/70 truncate mt-0.5">
                        {res.category || 'Material comercial'}
                      </p>
                    </div>
                    {downloadUrl ? (
                      <a
                        href={downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#1b87c7] text-white text-xs font-bold shrink-0 no-underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Abrir</span>
                      </a>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
            <Calendar className="w-4 h-4" />
            <span>Agenda y Webinars</span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#4d4e4f]">
            Eventos y capacitaciones
          </h2>
          {relatedEvents.length === 0 && relatedTrainings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-6 text-sm text-[#4d4e4f]/75">
              Sin eventos programados para {partner.name} en este momento.
            </div>
          ) : (
            <div className="space-y-3">
              {relatedEvents.map((ev: any) => (
                <div
                  key={`ev-${ev.id}`}
                  className="bg-white rounded-2xl border border-gray-200/80 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="font-heading text-base font-bold text-[#4d4e4f] truncate">
                      {ev.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4d4e4f]/70 mt-1">
                      {ev.eventDate ? <span>{formatDateEs(ev.eventDate)}</span> : null}
                      {ev.locationOrPlatform ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {ev.locationOrPlatform}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <Link
                    href="/comunidad/dashboard#eventos"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#f9f9f9] border border-gray-200 text-[#1b87c7] text-xs font-bold shrink-0 no-underline"
                  >
                    <span>Ver</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
              {relatedTrainings.map((t: any) => (
                <div
                  key={`tr-${t.id}`}
                  className="bg-white rounded-2xl border border-gray-200/80 p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#3cac59]">
                      <GraduationCap className="w-3 h-3" />
                      Cápsula On-Demand
                    </span>
                    <h3 className="font-heading text-base font-bold text-[#4d4e4f] truncate">
                      {t.title}
                    </h3>
                  </div>
                  <Link
                    href="/comunidad/dashboard#capacitaciones-capsulas"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#3cac59] text-white text-xs font-bold shrink-0 no-underline"
                  >
                    <span>Ver</span>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. Notas del Blog relacionadas */}
      {relatedBlogPosts.length > 0 ? (
        <section className="space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
            <BookOpen className="w-4 h-4" />
            <span>Blog Promovêre</span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#4d4e4f]">
            Notas y novedades de {partner.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedBlogPosts.map((post: any) => {
              const postImg = getMediaUrl(post.coverImage, post.coverImageUrl || '');
              const postSlug = getBlogPostSlug(post);
              return (
                <Link
                  key={String(post.id)}
                  href={`/blog/${postSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all no-underline flex flex-col"
                >
                  <div className="h-36 w-full bg-[#4d4e4f]/10 overflow-hidden">
                    {postImg ? (
                      <img
                        src={postImg}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#4d4e4f] to-[#1b87c7]" />
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#3cac59]/10 text-[#235831] text-[10px] font-bold mb-1.5">
                        {normalizeBlogCategory(post.category)}
                      </span>
                      <h3 className="font-heading text-base font-bold text-[#4d4e4f] leading-snug line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                    <span className="text-[11px] text-[#4d4e4f]/60">
                      {formatBlogDateUtc(post.publishedDate || post.createdAt)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 4. Otros Partners y Campañas */}
      {otherPartners.length > 0 ? (
        <section className="pt-6 border-t border-gray-200/80 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/70">
            <Building2 className="w-4 h-4 text-[#1b87c7]" />
            <span>Otros Partners y Campañas</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {otherPartners.map((other) => (
              <Link
                key={other.slug}
                href={`/comunidad/dashboard/partners/${encodeURIComponent(other.slug)}`}
                className="bg-white rounded-2xl border border-gray-200/80 hover:border-[#1b87c7] p-3 flex flex-col items-center justify-center text-center gap-2 transition-colors no-underline"
              >
                <div className="h-10 flex items-center justify-center">
                  {other.logoUrl ? (
                    <img
                      src={other.logoUrl}
                      alt={other.name}
                      className="max-h-9 max-w-[90px] object-contain"
                    />
                  ) : (
                    <span className="font-heading text-sm font-extrabold text-[#1b87c7]">
                      {other.initials}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-[#4d4e4f] line-clamp-1">
                  {other.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
