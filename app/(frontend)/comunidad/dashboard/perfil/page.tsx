import { getPayload } from 'payload';
import config from '@payload-config';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import ProfileSettingsClient from '@/components/comunidad/ProfileSettingsClient';
import { getScoringRules } from '@/lib/scoring';

export const dynamic = 'force-dynamic';

export default async function ComunidadPerfilPage() {
  const payload = await getPayload({ config });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user) {
    redirect('/comunidad/login');
  }

  // Obtener perfil completo con avatar poblado + catálogo editable de insignias y reglas de scoring
  let fullUser: any = user;
  let badgesCatalog: any[] = [];
  let scoringContext: any = undefined;
  let representations: Array<{ id: string | number; label: string }> = [];
  try {
    const [userRes, rulesRes, repsRes] = await Promise.all([
      payload.findByID({
        collection: 'users',
        id: user.id,
        depth: 1,
        overrideAccess: true,
      }),
      getScoringRules(payload).catch(() => null),
      payload
        .find({
          collection: 'representations',
          where: {
            and: [
              { status: { equals: 'active' } },
              { isPublished: { equals: true } },
            ],
          },
          sort: 'order',
          depth: 0,
          limit: 50,
          overrideAccess: true,
        })
        .catch(() => null),
    ]);
    if (userRes) fullUser = userRes;
    if (repsRes?.docs) {
      representations = (repsRes.docs as any[]).map((r) => ({
        id: r.id,
        label: r.brand || r.title || 'Representación',
      }));
    }
    if (rulesRes) {
      badgesCatalog = rulesRes.badgesCatalog || [];
      scoringContext = {
        pollPoints: rulesRes.pollPoints,
        trainingCompletionPoints: rulesRes.trainingCompletionPoints,
        frequencyVisitPoints: rulesRes.frequencyVisitPoints,
        pollBadgeThreshold: rulesRes.pollBadgeThreshold,
        pollBadgeBonusPoints: rulesRes.pollBadgeBonusPoints,
      };
    }
  } catch {}

  return (
    <ProfileSettingsClient
      initialUser={{
        id: fullUser.id,
        name: fullUser.name || '',
        email: fullUser.email || '',
        role: String(fullUser.role || 'minorista'),
        company: fullUser.company || '',
        phone: fullUser.phone || '',
        country: fullUser.country || '',
        avatar: fullUser.avatar ?? null,
        agencyLogo: fullUser.agencyLogo ?? null,
        brandColors: Array.isArray(fullUser.brandColors)
          ? fullUser.brandColors
              .filter((c: any) => c && typeof c.hex === 'string')
              .slice(0, 3)
              .map((c: any) => ({
                label: typeof c.label === 'string' ? c.label : '',
                hex: c.hex,
              }))
          : [],
        dashboardOrder: Array.isArray(fullUser.dashboardOrder) ? fullUser.dashboardOrder : null,
        scoringPoints: typeof fullUser.scoringPoints === 'number' ? fullUser.scoringPoints : 0,
        completedPollsCount:
          typeof fullUser.completedPollsCount === 'number' ? fullUser.completedPollsCount : 0,
        badges: Array.isArray(fullUser.badges)
          ? fullUser.badges.filter((b: unknown): b is string => typeof b === 'string')
          : [],
        earnedCertifications: Array.isArray(fullUser.earnedCertifications)
          ? fullUser.earnedCertifications
          : [],
      }}
      badgesCatalog={badgesCatalog}
      scoringContext={scoringContext}
      representations={representations}
    />
  );
}
