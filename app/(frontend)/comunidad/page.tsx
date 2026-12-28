import PageLivePreview from '@/components/PageLivePreview';
import { getPayload } from 'payload';
import config from '@payload-config';
import type { Metadata } from 'next';
import type { CommunityPromoPreviewItem } from '@/components/comunidad/landing/PromotionsEventsPreview';
import type { CommunityWebinarPreviewItem } from '@/components/comunidad/landing/WebinarsTrainingsPreview';
import type { InfluencerPressBannerData } from '@/components/comunidad/landing/InfluencerPressBanner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Comunidad Promovêre | Espacio Exclusivo para Profesionales de Turismo',
  description:
    'Unite a la Comunidad Promovêre. Acceso exclusivo para agencias de viajes y operadores mayoristas: herramientas operativas, itinerarios, incentivos y capacitaciones.',
};

export default async function ComunidadLandingPage() {
  let comunidadPage: any = null;
  let headerData: any = null;
  let footerData: any = null;
  let faqSettings: any = null;
  let siteSettings: any = null;
  let blogSettings: any = null;
  let blogPosts: any[] = [];
  let representations: any[] = [];
  let promoPreviews: CommunityPromoPreviewItem[] = [];
  let webinarPreviews: CommunityWebinarPreviewItem[] = [];
  let influencerPressBanner: InfluencerPressBannerData | null = null;

  try {
    const payload = await getPayload({ config });

    const [
      pageRes,
      headerRes,
      footerRes,
      faqSettingsRes,
      settingsRes,
      blogSettingsRes,
      blogPostsRes,
      repsRes,
      promosRes,
      eventsRes,
      communitySettingsRes,
    ] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: {
          slug: { equals: 'comunidad' },
        },
        depth: 3,
        limit: 1,
      }),
      payload.findGlobal({ slug: 'header', depth: 2 }).catch(() => null),
      payload.findGlobal({ slug: 'footer', depth: 2 }).catch(() => null),
      payload.findGlobal({ slug: 'faq-settings' as any, depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'site-settings', depth: 2 }).catch(() => null),
      payload.findGlobal({ slug: 'blog-settings', depth: 2 }).catch(() => null),
      payload
        .find({
          collection: 'blog-posts',
          where: { status: { equals: 'published' } },
          sort: '-publishedDate',
          depth: 2,
          limit: 6,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'representations',
          where: { isPublished: { equals: true } },
          sort: 'order',
          depth: 2,
          limit: 50,
        })
        .catch(() => null),
      // Vista previa segura sin exponer condiciones privadas ni tarifas públicas
      payload
        .find({
          collection: 'community-promotions',
          where: { status: { equals: 'active' } },
          sort: '-updatedAt',
          depth: 1,
          limit: 6,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-events',
          where: {
            and: [
              { status: { equals: 'active' } },
              { modality: { in: ['webinar', 'on_demand'] } },
            ],
          },
          sort: '-updatedAt',
          depth: 1,
          limit: 8,
          overrideAccess: true,
        })
        .catch(() => null),
      payload.findGlobal({ slug: 'community-settings', depth: 1 }).catch(() => null),
    ]);

    if (pageRes.docs && pageRes.docs.length > 0) {
      comunidadPage = pageRes.docs[0];
    }
    headerData = headerRes;
    footerData = footerRes;
    faqSettings = faqSettingsRes;
    siteSettings = settingsRes;
    blogSettings = blogSettingsRes;
    blogPosts = blogPostsRes?.docs || [];
    representations = repsRes?.docs || [];

    const middleBanners: any[] = Array.isArray((communitySettingsRes as any)?.adBannerMiddle)
      ? (communitySettingsRes as any).adBannerMiddle
      : [];
    const matchedInfBanner = middleBanners.find((b: any) => {
      const t = String(b?.title || '').toLowerCase();
      return t.includes('influencer') && t.includes('prensa');
    });
    if (matchedInfBanner) {
      const firstBtn = Array.isArray(matchedInfBanner.buttons) ? matchedInfBanner.buttons[0] : null;
      influencerPressBanner = {
        title: matchedInfBanner.title || null,
        subtitle: matchedInfBanner.subtitle || null,
        ctaLabel: firstBtn?.label || null,
        ctaUrl: firstBtn?.url || null,
      };
    }

    promoPreviews = (promosRes?.docs || []).map((p: any) => ({
      id: p.id,
      title: String(p.title || ''),
      promoType: p.promoType || 'promociones',
      benefitBadge: p.benefitBadge || null,
      description: String(p.description || ''),
      coverImage: p.coverImage || null,
      representationName:
        p.representation && typeof p.representation === 'object'
          ? String(p.representation.brand || p.representation.title || '')
          : null,
    }));

    // Priorizar los 3 webinars/on-demand con título más completo
    webinarPreviews = (eventsRes?.docs || [])
      .filter((e: any) => typeof e?.title === 'string' && e.title.trim().length > 10)
      .slice(0, 3)
      .map((e: any) => ({
        id: e.id,
        title: String(e.title || '').trim(),
        modality: e.modality || 'webinar',
        eventDate: e.eventDate || null,
        speaker: e.speaker || null,
        description: String(e.description || ''),
        coverImage: e.coverImage || null,
        representationName:
          e.representation && typeof e.representation === 'object'
            ? String(e.representation.brand || e.representation.title || '')
            : null,
      }));
  } catch (error) {
    console.warn('Payload Comunidad Landing: usando configuración base.', error);
  }

  return (
    <PageLivePreview
      initialData={comunidadPage}
      headerData={headerData}
      footerData={footerData}
      faqSettings={faqSettings}
      siteSettings={siteSettings}
      blogSettings={blogSettings}
      blogPosts={blogPosts}
      pressItems={[]}
      representations={representations}
      communityPromotions={promoPreviews}
      communityWebinars={webinarPreviews}
      influencerPressBanner={influencerPressBanner}
      slug="comunidad"
      showFaqs={true}
    />
  );
}
