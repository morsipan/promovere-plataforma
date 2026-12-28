import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import PartnersCatalogClient, {
  type OfficialRepCard,
  type PartnerCatalogCard,
} from '@/components/comunidad/PartnersCatalogClient';
import {
  getPartnersCampaignCatalog,
  matchesPartnerKeywords,
} from '@/lib/partnersCatalog';
import { getMediaUrl } from '@/lib/media';

export const dynamic = 'force-dynamic';

export default async function ComunidadPartnersPage() {
  const payload = await getPayload({ config });
  const headersList = await headers();
  const authRes = await payload.auth({ headers: headersList }).catch(() => null);
  const user = authRes?.user as any;

  if (!user) {
    redirect('/comunidad/login?redirect=/comunidad/dashboard/partners');
  }

  const userRole = String(user.role || 'minorista');

  const [catalog, repsRes, promosRes, eventsRes, contentRes] = await Promise.all([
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
        collection: 'community-promotions',
        user,
        overrideAccess: false,
        depth: 1,
        limit: 100,
      })
      .catch(() => ({ docs: [] })),
    payload
      .find({
        collection: 'community-events',
        user,
        overrideAccess: false,
        depth: 1,
        limit: 100,
      })
      .catch(() => ({ docs: [] })),
    payload
      .find({
        collection: 'community-content',
        user,
        overrideAccess: false,
        depth: 1,
        limit: 100,
      })
      .catch(() => ({ docs: [] })),
  ]);

  const promoDocs: any[] = promosRes?.docs || [];
  const eventDocs: any[] = eventsRes?.docs || [];
  const contentDocs: any[] = contentRes?.docs || [];

  // Coris y Arajet se mantienen fuera de Comunidad (solo en la web institucional sin enlace activo)
  const communityPartners = catalog.filter((partner) => {
    const key = `${partner.slug} ${partner.name}`.toLowerCase();
    return !key.includes('coris') && !key.includes('arajet') && !key.includes('arjet');
  });

  const partnerCards: PartnerCatalogCard[] = communityPartners.map((partner) => {
    const promosCount = promoDocs.filter((p) => {
      const repName =
        p?.representation && typeof p.representation === 'object'
          ? `${p.representation.title || ''} ${p.representation.brand || ''}`
          : '';
      return matchesPartnerKeywords(partner, [p?.title, p?.description, repName]);
    }).length;

    const eventsCount = eventDocs.filter((ev) => {
      const repName =
        ev?.representation && typeof ev.representation === 'object'
          ? `${ev.representation.title || ''} ${ev.representation.brand || ''}`
          : '';
      return matchesPartnerKeywords(partner, [ev?.title, ev?.description, repName]);
    }).length;

    const resourcesCount = contentDocs.filter((c) => {
      const repName =
        c?.representation && typeof c.representation === 'object'
          ? `${c.representation.title || ''} ${c.representation.brand || ''}`
          : '';
      return matchesPartnerKeywords(partner, [c?.title, c?.brand, repName]);
    }).length;

    return {
      slug: partner.slug,
      name: partner.name,
      category: partner.category,
      description: partner.description,
      initials: partner.initials,
      logoUrl: partner.logoUrl,
      promosCount,
      eventsCount,
      resourcesCount,
      linkedRepSlug: partner.linkedRepSlug,
    };
  });

  const repCards: OfficialRepCard[] = (repsRes?.docs || [])
    .filter((r: any) => Boolean(r?.slug))
    .map((r: any) => ({
      slug: String(r.slug),
      title: String(r.title || ''),
      brand: String(r.brand || r.title || ''),
      country: String(r.country || r.location || ''),
      category: String(r.category || 'Representación'),
      imageUrl: getMediaUrl(r.heroImage || r.coverImage, r.coverImageUrl || ''),
    }));

  return (
    <PartnersCatalogClient
      partners={partnerCards}
      reps={repCards}
      userRole={userRole}
    />
  );
}
