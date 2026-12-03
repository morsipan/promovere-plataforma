import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { getMediaUrl } from '@/lib/media';
import { hasRoleCapability } from '@/lib/roleCapabilitiesServer';
import MarketingAssetsStudioClient, {
  type StudioFlyerTemplate,
  type StudioMarketingAsset,
} from '@/components/comunidad/MarketingAssetsStudioClient';

export const dynamic = 'force-dynamic';

export default async function PiezasYPlacasPage() {
  const payload = await getPayload({ config });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user) {
    redirect('/comunidad/login');
  }

  const userDoc = (await payload
    .findByID({
      collection: 'users',
      id: user.id,
      depth: 1,
      overrideAccess: true,
    })
    .catch(() => user)) as any;

  const role = userDoc?.role;
  const isStaff = Boolean(role && ['admin', 'editor'].includes(role));
  if (!isStaff && userDoc?.approvalStatus && userDoc.approvalStatus !== 'approved') {
    redirect('/comunidad/dashboard');
  }
  const canUseCommercialTools = await hasRoleCapability(role, 'accessCommercialTools');
  if (!canUseCommercialTools) {
    redirect('/comunidad/dashboard');
  }

  const [assetsRes, templatesRes, communitySettings] = await Promise.all([
    payload
      .find({
        collection: 'marketing-assets' as any,
        sort: '-createdAt',
        limit: 100,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] })),
    payload
      .find({
        collection: 'flyer-templates' as any,
        sort: '-createdAt',
        limit: 50,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] })),
    payload
      .findGlobal({ slug: 'community-settings', depth: 0 })
      .catch(() => null),
  ]);

  const rawAssets = (assetsRes.docs || []) as any[];
  const visibleAssets: StudioMarketingAsset[] = rawAssets
    .filter((item) => {
      if (isStaff) return true;
      if (!Array.isArray(item.visibleFor) || item.visibleFor.length === 0) return true;
      return item.visibleFor.includes(role);
    })
    .map((item) => ({
      id: item.id,
      title: item.title || 'Pieza comercial',
      assetType: item.assetType || 'image_post',
      destinationOrBrand: item.destinationOrBrand || 'General',
      fileUrl: getMediaUrl(item.file, ''),
      fileName:
        typeof item.file === 'object' && item.file?.filename
          ? String(item.file.filename)
          : `${item.id}`,
      thumbnailUrl: getMediaUrl(item.thumbnail, ''),
      suggestedCaption: item.suggestedCaption || '',
    }))
    .filter((a) => Boolean(a.fileUrl));

  const templates: StudioFlyerTemplate[] = ((templatesRes.docs || []) as any[]).map(
    (tpl) => ({
      id: tpl.id,
      name: tpl.name || 'Base Promovêre',
      aspectRatio: tpl.aspectRatio === 'story_9_16' ? 'story_9_16' : 'post_1_1',
      backgroundImageUrl: getMediaUrl(tpl.backgroundImage, ''),
      overlayOpacity:
        typeof tpl.overlayOpacity === 'number' ? tpl.overlayOpacity : 35,
      accentColor: tpl.accentColor === '#1b87c7' ? '#1b87c7' : '#3cac59',
      defaultHeadline: tpl.defaultHeadline || 'Descubrí experiencias únicas',
    })
  );

  const userName =
    userDoc?.firstName ||
    (userDoc?.name ? String(userDoc.name).split(' ')[0] : 'Agente');

  const canvaGuideUrl =
    (communitySettings as any)?.welcomeBanner?.canvaGuideUrl || '';

  const defaultAgencyLogoUrl = getMediaUrl(userDoc?.agencyLogo, '');
  const userBrandColors = Array.isArray(userDoc?.brandColors)
    ? userDoc.brandColors
        .filter((c: any) => c && typeof c.hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.hex.trim()))
        .slice(0, 3)
        .map((c: any) => ({
          label: typeof c.label === 'string' ? c.label : '',
          hex: c.hex.trim().toUpperCase(),
        }))
    : [];

  return (
    <MarketingAssetsStudioClient
      userName={userName}
      defaultContact={userDoc?.whatsapp || userDoc?.phone || ''}
      defaultAgency={userDoc?.agencyName || userDoc?.company || ''}
      defaultAgencyLogoUrl={defaultAgencyLogoUrl}
      userBrandColors={userBrandColors}
      assets={visibleAssets}
      templates={templates}
      canvaGuideUrl={canvaGuideUrl}
    />
  );
}
