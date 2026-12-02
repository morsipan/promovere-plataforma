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
  CheckCircle2,
  Download,
  ExternalLink,
  FileSignature,
  FileText,
  Globe,
  Mail,
  MapPin,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BlogRichText from '@/components/blocks/BlogRichText';
import { getMediaUrl } from '@/lib/media';
import { getBlogPostSlug, formatBlogDateUtc } from '@/lib/blog';

export const dynamic = 'force-dynamic';

interface RepPageProps {
  params: Promise<{ slug: string }>;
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
    title: `${brandTitle} — Nuestras REPS | Promovêre`,
    description:
      rep.tagline ||
      rep.description ||
      `${brandTitle}, representación oficial de Promovêre para el trade turístico de América Latina.`,
    openGraph: {
      title: `${brandTitle} — Nuestras REPS | Promovêre`,
      description: rep.tagline || rep.description || undefined,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

function matchesBrandName(candidate: string | null | undefined, brandTitle: string, repTitle: string): boolean {
  if (!candidate) return false;
  const c = candidate.toLowerCase().trim();
  const b = brandTitle.toLowerCase().trim();
  const t = repTitle.toLowerCase().trim();
  if (!c) return false;
  if (c === b || c === t || c.includes(b) || b.includes(c)) return true;
  const firstToken = b.split(/\s+/)[0];
  return firstToken.length >= 5 && c.includes(firstToken);
}

export default async function RepDetailPage({ params }: RepPageProps) {
  const { slug } = await params;
  const rep = await fetchPublishedRep(slug);

  if (!rep || rep.isPublished !== true) {
    notFound();
  }

  const brandTitle = String(rep.brand || rep.title || 'Marca Representada');
  const repTitle = String(rep.title || brandTitle);

  let headerData: any = null;
  let footerData: any = null;
  let siteSettings: any = null;
  let relatedAssets: any[] = [];
  let relatedBlogs: any[] = [];
  let relatedPromoLinks: any[] = [];
  let hasMayoristaContract = false;
  let isAuthenticated = false;

  try {
    const payload = await getPayload({ config });
    const headersList = await headers();
    const authRes = await payload.auth({ headers: headersList }).catch(() => ({ user: null }));
    const user = authRes?.user as any;
    isAuthenticated = Boolean(user?.id);
    const isMayoristaOrAdmin = user?.role === 'mayorista' || user?.role === 'admin';

    const [
      headerRes,
      footerRes,
      settingsRes,
      assetsRes,
      blogsRes,
      promoLinksRes,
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
        const repObj = typeof pl.brandOrRep === 'object' && pl.brandOrRep !== null ? pl.brandOrRep : null;
        if (repObj && String(repObj.id) === String(rep.id)) return true;
        if (pl.brandOrRep && String(pl.brandOrRep) === String(rep.id)) return true;
        return matchesBrandName(pl.brandName, brandTitle, repTitle);
      })
      .slice(0, 6);

    if (contractsRes?.docs) {
      hasMayoristaContract = (contractsRes.docs as any[]).some((c) => {
        const cRep = typeof c.representation === 'object' && c.representation !== null ? c.representation : null;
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
  const brochureUrl = getMediaUrl(rep.brochureOrKit, '');
  const keyStats: Array<{ value: string; label: string }> = Array.isArray(rep.keyStats)
    ? rep.keyStats.filter((s: any) => s?.value && s?.label)
    : [];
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

  const encodedBrand = encodeURIComponent(brandTitle);
  const backToRepsHref = isAuthenticated ? '/comunidad/dashboard#marcas' : '/comunidad/marcas';
  const contactHref =
    rep.contactWhatsapp?.trim() ||
    `mailto:${rep.contactEmail || 'marketing@promovere.com.ar'}?subject=${encodeURIComponent(
      `Consulta Comercial / Capacitación — ${brandTitle}`
    )}`;

  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-roboto">
      <Navbar data={headerData} />

      {/* 1. HERO PANORÁMICO DE MARCA */}
      <header className="relative pt-28 pb-16 sm:pb-20 bg-[#4d4e4f] text-white overflow-hidden">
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
              className="inline-flex items-center gap-2 text-xs font-bold text-white/85 hover:text-white transition-colors no-underline"
            >
              <ArrowLeft className="w-4 h-4 text-white" />
              <span>Volver a Nuestras REPS</span>
            </Link>
            <Link
              href="/comunidad/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-bold no-underline transition-colors"
            >
              <span>Ir a Comunidad B2B</span>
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

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {officialUrl && (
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
              )}
              {brochureUrl && (
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold shadow-sm no-underline transition-colors"
                >
                  <FileText className="w-4 h-4 text-white" />
                  <span>Descargar Ficha PDF</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* 2. FRANJA DE HITOS Y NÚMEROS CLAVE */}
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
              </div>
            ))}
          </section>
        )}

        {/* 3. SOBRE LA MARCA, DIFERENCIALES Y PERFILES IDEALES */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                Sobre {brandTitle}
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

          {/* Columna derecha: Perfiles Ideales + Barra de Acción Comercial */}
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
                      className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#f9f9f9] border border-slate-200 text-xs font-bold text-[#4d4e4f]"
                    >
                      {seg.segment}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 5. BARRA DE ACCIÓN COMERCIAL PARA EL AGENTE */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
                  <Sparkles className="w-4 h-4" />
                  <span>Acciones Comerciales para Agentes</span>
                </div>
                <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] mt-1">
                  Potenciá tus ventas con {brandTitle}
                </h3>
                <p className="text-xs text-[#4d4e4f]/75 mt-1">
                  Utilizá las herramientas inteligentes de Comunidad o contactá directamente a nuestro equipo comercial.
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  href={`/comunidad/dashboard/herramientas/itinerarios?marca=${encodedBrand}`}
                  className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs sm:text-sm font-bold no-underline transition-colors"
                >
                  <span>Armar itinerario IA con esta marca</span>
                  <ArrowUpRight className="w-4 h-4 text-white shrink-0" />
                </Link>

                <Link
                  href={`/comunidad/dashboard/herramientas/redes?marca=${encodedBrand}`}
                  className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#4d4e4f] hover:bg-[#3b3c3d] text-white text-xs sm:text-sm font-bold no-underline transition-colors"
                >
                  <span>Generar copy para redes</span>
                  <ArrowUpRight className="w-4 h-4 text-white shrink-0" />
                </Link>

                <a
                  href={contactHref}
                  target={contactHref.startsWith('http') ? '_blank' : undefined}
                  rel={contactHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold no-underline transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mail className="w-4 h-4 text-white shrink-0" />
                    <span>Consultar con equipo Promovêre / Solicitar capacitación</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white shrink-0" />
                </a>

                {hasMayoristaContract && (
                  <Link
                    href="/comunidad/dashboard/contratos"
                    className="inline-flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs sm:text-sm font-bold no-underline transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileSignature className="w-4 h-4 text-[#1b87c7]" />
                      <span>Ver mi contrato asignado</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#4d4e4f]" />
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </section>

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

        {/* 4. ECOSISTEMA CONECTADO DE LA MARCA */}
        <section className="space-y-8">
          {/* 4A. Materiales y Piezas Listas (MarketingAssets) */}
          {relatedAssets.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f]">
                  Materiales y Piezas Listas
                </h2>
                <Link
                  href="/comunidad/dashboard/herramientas/piezas"
                  className="text-xs font-bold text-[#1b87c7] hover:underline no-underline"
                >
                  Abrir Estudio de Piezas y Placas →
                </Link>
              </div>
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
                        {fileUrl && (
                          <a
                            href={fileUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
                          >
                            <Download className="w-3.5 h-3.5 text-white" />
                            <span>Descargar pieza en 1 clic</span>
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4B. Dónde Comprar (Promo Select) */}
          {relatedPromoLinks.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
                <Store className="w-4 h-4 text-[#4d4e4f]" />
                <span>Dónde Comprar — Operadores Oficiales Promo Select</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {relatedPromoLinks.map((pl) => {
                  const mayorista =
                    typeof pl.mayoristaUser === 'object' && pl.mayoristaUser !== null
                      ? pl.mayoristaUser.agencyName ||
                        pl.mayoristaUser.company ||
                        pl.mayoristaUser.name
                      : 'Operador Oficial';
                  return (
                    <a
                      key={String(pl.id)}
                      href={pl.externalPromoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 no-underline"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#1b87c7]">{mayorista}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </div>
                        <h3 className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] leading-snug">
                          {pl.campaignTitle}
                        </h3>
                      </div>
                      <span className="text-xs font-bold text-[#1b87c7]">Ver producto →</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4C. Guías y Novedades Relacionadas (Blog / Promo News) */}
          {relatedBlogs.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-baloo text-2xl font-extrabold text-[#4d4e4f] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#1b87c7]" />
                  <span>Guías y Novedades Relacionadas</span>
                </h2>
                <Link
                  href="/blog"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#1b87c7] hover:underline no-underline"
                >
                  Ver todo Promo News →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedBlogs.map((post) => {
                  // Ruta relativa siempre hacia el blog propio de la nueva plataforma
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
                      <a
                        href={postHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-40 w-full overflow-hidden bg-slate-100"
                      >
                        <img
                          src={imgSrc}
                          alt={post.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </a>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          {dateLabel && (
                            <p className="text-[11px] font-semibold text-[#4d4e4f]/60 mb-1">
                              {dateLabel}
                            </p>
                          )}
                          <h3 className="font-baloo text-base font-extrabold text-[#4d4e4f] leading-snug line-clamp-2">
                            <a
                              href={postHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="no-underline text-inherit"
                            >
                              {post.title}
                            </a>
                          </h3>
                        </div>
                        <a
                          href={postHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1b87c7] no-underline"
                        >
                          <span>Leer nota completa</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      <Footer data={footerData} settings={siteSettings} />
    </main>
  );
}
