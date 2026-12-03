import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import SocialCopyGeneratorClient, {
  type SavedSocialCopyItem,
} from '@/components/comunidad/SocialCopyGeneratorClient';
import { hasRoleCapability } from '@/lib/roleCapabilitiesServer';

export const dynamic = 'force-dynamic';

function getTodayIsoArg(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export default async function RedesIAPage() {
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
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => user)) as any;

  const role = userDoc?.role;
  const isStaff = Boolean(role && ['admin', 'editor'].includes(role));
  if (!isStaff && userDoc?.approvalStatus && userDoc.approvalStatus !== 'approved') {
    redirect('/comunidad/dashboard');
  }
  const canUseAiTools = await hasRoleCapability(role, 'accessAiTools');
  if (!canUseAiTools) {
    redirect('/comunidad/dashboard');
  }

  const today = getTodayIsoArg();
  const dailyLimit =
    typeof userDoc?.dailyAiLimit === 'number' && userDoc.dailyAiLimit >= 0
      ? userDoc.dailyAiLimit
      : 5;
  const usedToday =
    userDoc?.lastAiUsageDate === today && typeof userDoc?.dailyAiUsageCount === 'number'
      ? userDoc.dailyAiUsageCount
      : 0;

  let history: SavedSocialCopyItem[] = [];
  try {
    const res = await payload.find({
      collection: 'ai-generations' as any,
      where: {
        and: [
          { user: { equals: user.id } },
          { tool: { equals: 'social_copy' } },
        ],
      },
      sort: '-createdAt',
      limit: 15,
      depth: 0,
      overrideAccess: true,
    });
    history = (res?.docs || []).map((doc: any) => ({
      id: doc.id,
      destination: doc.destination,
      travelProfile: doc.travelProfile,
      interests: doc.interests,
      includedServices: doc.includedServices,
      resultJson: doc.resultJson,
      resultText: doc.resultText,
      createdAt: doc.createdAt,
    }));
  } catch {
    history = [];
  }

  const userName =
    userDoc?.firstName ||
    (userDoc?.name ? String(userDoc.name).split(' ')[0] : 'Agente');

  return (
    <SocialCopyGeneratorClient
      userName={userName}
      initialUsage={{
        used: usedToday,
        limit: dailyLimit,
        remaining: Math.max(0, dailyLimit - usedToday),
      }}
      initialHistory={history}
    />
  );
}
