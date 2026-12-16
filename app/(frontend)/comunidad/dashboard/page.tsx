import { getPayload } from 'payload';
import config from '@payload-config';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { representationsContent } from '@/data/content';
import CommunityDashboardClient, {
  type DashboardRepresentation,
  type DashboardContentItem,
  type DashboardPromotion,
  type DashboardEvent,
  type DashboardCommunitySettings,
  type DashboardFeaturedBlogPost,
} from '@/components/comunidad/CommunityDashboardClient';
import type {
  DashboardPoll,
  DashboardPromoSelectLink,
} from '@/components/comunidad/CommunityEngagementWidgets';
import { getMediaUrl } from '@/lib/media';
import { getScoringRules, DEFAULT_SCORING_RULES, type ScoringRulesConfig } from '@/lib/scoring';
import type {
  DashboardTrainingItem,
  TrainingProgressEntry,
  EarnedCertification,
} from '@/components/comunidad/CommunityTrainingsSection';

export const dynamic = 'force-dynamic';

function extractPlainText(content: any): string {
  if (!content) return '';
  if (typeof content === 'string') return content;
  if (typeof content === 'object' && content.root?.children) {
    try {
      const texts: string[] = [];
      const traverse = (node: any) => {
        if (!node) return;
        if (typeof node.text === 'string') texts.push(node.text);
        if (Array.isArray(node.children)) {
          node.children.forEach(traverse);
        }
      };
      traverse(content.root);
      return texts.join(' ').trim();
    } catch {
      return '';
    }
  }
  return '';
}

export default async function ComunidadDashboardPage() {
  const payload = await getPayload({ config });
  const headersList = await headers();
  let user: any = null;
  try {
    const authRes = await payload.auth({ headers: headersList });
    user = authRes?.user ?? null;
  } catch {
    user = null;
  }

  // Protección de ruta: Si no está autenticado, redirige al login de la comunidad
  if (!user) {
    redirect('/comunidad/login');
  }

  // Bloqueo de acceso hasta aprobación comercial (roles mayorista/minorista)
  const userRole = (user as any)?.role;
  const approvalStatus = (user as any)?.approvalStatus;
  if (
    userRole &&
    ['mayorista', 'minorista'].includes(userRole) &&
    approvalStatus &&
    approvalStatus !== 'approved'
  ) {
    const isRejected = approvalStatus === 'rejected';
    const isInvited = approvalStatus === 'invited';
    return (
      <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] flex items-center justify-center p-6 font-sans">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-gray-200 shadow-lg p-8 sm:p-10 text-center space-y-5">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white font-black text-2xl ${
              isRejected ? 'bg-[#4d4e4f]' : 'bg-gradient-to-br from-[#3cac59] to-[#1b87c7]'
            }`}
          >
            {isRejected ? '!' : '✓'}
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f] leading-tight">
            {isRejected
              ? 'Solicitud no aprobada'
              : isInvited
                ? 'Activá tu cuenta desde el enlace de invitación'
                : 'Tu solicitud está siendo validada por nuestro equipo comercial'}
          </h1>
          <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed">
            {isRejected
              ? 'Tu solicitud de acceso a Comunidad Promovêre no pudo ser validada. Si creés que se trata de un error, escribinos a marketing@promovere.com.ar.'
              : isInvited
                ? 'Tu cuenta fue invitada a la nueva Comunidad Promovêre. Revisá tu casilla de correo y generá tu contraseña desde el enlace de activación para ingresar.'
                : 'Recibimos tu registro correctamente. Apenas nuestro equipo comercial confirme tu perfil B2B, podrás ingresar con tus credenciales al portal de Comunidad Promovêre.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/comunidad"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold text-sm transition-colors no-underline"
            >
              Volver a Comunidad
            </a>
            <a
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#f9f9f9] border border-gray-200 hover:bg-gray-100 text-[#4d4e4f] font-bold text-sm transition-colors no-underline"
            >
              Ir al sitio principal
            </a>
          </div>
        </div>
      </main>
    );
  }

  // Consultas en paralelo a Payload CMS
  let representations: DashboardRepresentation[] = [];
  let contentItems: DashboardContentItem[] = [];
  let promotions: DashboardPromotion[] = [];
  let events: DashboardEvent[] = [];
  let settings: DashboardCommunitySettings | null = null;
  let registeredEventIds: string[] = [];
  let activePolls: DashboardPoll[] = [];
  let promoSelectLinks: DashboardPromoSelectLink[] = [];
  let contractsCount = 0;
  let scoringPoints = 0;
  let completedPollsCount = 0;
  let userBadges: string[] = [];
  let canSubmitPromoSelect = false;
  let trainings: DashboardTrainingItem[] = [];
  let trainingProgress: Record<string, TrainingProgressEntry> = {};
  let earnedCertifications: EarnedCertification[] = [];
  let scoringRules: ScoringRulesConfig = { ...DEFAULT_SCORING_RULES };
  let featuredBlogPosts: DashboardFeaturedBlogPost[] = [];

  const isMayoristaOrAdmin = userRole === 'mayorista' || userRole === 'admin';
  const userEmail = String((user as any)?.email || '').trim().toLowerCase();
  const canManageTradePortal =
    userRole === 'gestor' ||
    userRole === 'admin' ||
    userRole === 'editor' ||
    userEmail === 'projectmanager@promovere.com.ar';

  const matchesTargetAudience = (audience?: string | null): boolean => {
    if (canManageTradePortal || userRole === 'editor') return true;
    const val = audience || 'ambos';
    if (val === 'ambos') return true;
    if (userRole === 'minorista') return val === 'minorista';
    if (userRole === 'mayorista') return val === 'mayorista';
    return true;
  };

  try {
    const [
      repsRes,
      contentRes,
      promosRes,
      eventsRes,
      settingsRes,
      regsRes,
      freshUserDoc,
      pollsRes,
      promoLinksRes,
      contractsRes,
      trainingsRes,
      scoringRulesRes,
      featuredBlogRes,
    ] = await Promise.all([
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
          depth: 1,
          limit: 50,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-content',
          user,
          overrideAccess: false, // Aplica estrictamente canReadCommunityContent según el rol
          depth: 2,
          sort: '-createdAt',
          limit: 100,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-promotions',
          user,
          overrideAccess: false,
          depth: 1,
          sort: 'validUntil',
          limit: 50,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-events',
          user,
          overrideAccess: false,
          depth: 1,
          sort: 'eventDate',
          limit: 50,
        })
        .catch(() => null),
      payload
        .findGlobal({
          slug: 'community-settings',
          depth: 2,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'event-registrations',
          where: {
            and: [
              { user: { equals: user.id } },
              { status: { equals: 'registered' } },
            ],
          },
          limit: 100,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .findByID({
          collection: 'users',
          id: user.id,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'community-polls' as any,
          where: {
            isActive: { equals: true },
          },
          sort: 'id',
          limit: 50,
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .find({
          collection: 'promo-select-links' as any,
          where: {
            or: [
              { status: { equals: 'approved' } },
              { mayoristaUser: { equals: user.id } },
            ],
          },
          sort: '-updatedAt',
          limit: 60,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      isMayoristaOrAdmin
        ? payload
            .count({
              collection: 'contracts',
              where: { agent: { equals: user.id } },
              overrideAccess: true,
            })
            .catch(() => null)
        : Promise.resolve(null),
      payload
        .find({
          collection: 'community-trainings' as any,
          where: { isActive: { equals: true } },
          sort: 'order',
          limit: 30,
          depth: 1,
          overrideAccess: true,
        })
        .catch(() => null),
      getScoringRules(payload).catch(() => ({ ...DEFAULT_SCORING_RULES })),
      payload
        .find({
          collection: 'blog-posts',
          where: {
            and: [
              { status: { equals: 'published' } },
              { featuredInTradePortal: { equals: true } },
            ],
          },
          sort: '-publishedDate',
          limit: 12,
          depth: 1,
        })
        .catch(() => null),
    ]);

    if (featuredBlogRes?.docs && featuredBlogRes.docs.length > 0) {
      featuredBlogPosts = (featuredBlogRes.docs as any[]).map((doc) => ({
        id: doc.id,
        title: doc.title || 'Nota de Blog',
        slug: doc.slug || null,
        excerpt: doc.excerpt || '',
        coverImage: doc.coverImage ?? null,
        category: doc.category || 'Promo News',
        brand: doc.brand || null,
        publishedDate: doc.publishedDate || doc.createdAt || null,
      }));
    }

    if (scoringRulesRes) {
      scoringRules = scoringRulesRes;
    }

    if (trainingsRes?.docs) {
      trainings = (trainingsRes.docs as any[])
        .filter((t) => matchesTargetAudience(t.targetAudience))
        .map((t) => ({
        id: t.id,
        title: t.title || 'Capacitación',
        brandOrDestination: t.brandOrDestination || 'Promovêre',
        summary: t.summary || '',
        coverImageUrl: getMediaUrl(t.coverImage, t.coverImageUrl || '') || null,
        badgeLabel: t.badgeLabel || `Experto en ${t.brandOrDestination || t.title}`,
        badgeKey: t.badgeKey || null,
        pointsReward:
          typeof t.pointsReward === 'number' && t.pointsReward >= 0
            ? t.pointsReward
            : scoringRules.trainingCompletionPoints,
        estimatedTotalMinutes:
          typeof t.estimatedTotalMinutes === 'number' && t.estimatedTotalMinutes > 0
            ? t.estimatedTotalMinutes
            : 15,
        capsules: Array.isArray(t.capsules)
          ? t.capsules.map((c: any) => ({
              id: c.id,
              title: c.title || 'Cápsula',
              durationMinutes: typeof c.durationMinutes === 'number' ? c.durationMinutes : 5,
              summary: c.summary || null,
              videoUrl: c.videoUrl || null,
              resourceUrl: getMediaUrl(c.resourceMedia, '') || null,
            }))
          : [],
        quizQuestions: Array.isArray(t.quizQuestions)
          ? t.quizQuestions.map((q: any) => ({
              id: q.id,
              question: q.question || '',
              optionA: q.optionA || '',
              optionB: q.optionB || '',
              optionC: q.optionC || '',
              optionD: q.optionD || null,
            }))
          : [],
      }));
    }

    if (freshUserDoc) {
      const u = freshUserDoc as any;
      scoringPoints = typeof u.scoringPoints === 'number' ? u.scoringPoints : 0;
      completedPollsCount =
        typeof u.completedPollsCount === 'number' ? u.completedPollsCount : 0;
      userBadges = Array.isArray(u.badges)
        ? u.badges.filter((b: unknown): b is string => typeof b === 'string')
        : [];
      if (u.trainingProgress && typeof u.trainingProgress === 'object' && !Array.isArray(u.trainingProgress)) {
        trainingProgress = u.trainingProgress as Record<string, TrainingProgressEntry>;
      }
      if (Array.isArray(u.earnedCertifications)) {
        earnedCertifications = u.earnedCertifications as EarnedCertification[];
      }
      const userTags: string[] = Array.isArray(u.tags)
        ? u.tags.filter((t: unknown): t is string => typeof t === 'string')
        : [];
      canSubmitPromoSelect =
        userRole === 'admin' ||
        (userRole === 'mayorista' &&
          (userBadges.includes('promo_select') ||
            userTags.includes('promo_select') ||
            userTags.includes('Promo Select')));
    }

    if (contractsRes && typeof contractsRes.totalDocs === 'number') {
      contractsCount = contractsRes.totalDocs;
    }

    if (pollsRes?.docs) {
      const now = Date.now();
      const userKey = String(user.id);
      activePolls = (pollsRes.docs as any[])
        .filter(
          (doc) =>
            (!doc.expiresAt || new Date(doc.expiresAt).getTime() >= now) &&
            matchesTargetAudience(doc.targetAudience),
        )
        .map((doc) => {
          const votedUsers =
            doc.votedUsers && typeof doc.votedUsers === 'object' ? doc.votedUsers : {};
          const userVote =
            typeof votedUsers[userKey] === 'number' ? votedUsers[userKey] : null;
          return {
            id: doc.id,
            question: doc.question,
            categoryTag: doc.categoryTag || null,
            pointsReward: typeof doc.pointsReward === 'number' ? doc.pointsReward : 25,
            expiresAt: doc.expiresAt || null,
            options: Array.isArray(doc.options)
              ? doc.options.map((o: any) => ({
                  label: o.label || '',
                  votesCount: typeof o.votesCount === 'number' ? o.votesCount : 0,
                }))
              : [],
            userVotedOptionIndex: userVote,
          };
        });
    }

    if (promoLinksRes?.docs) {
      promoSelectLinks = (promoLinksRes.docs as any[])
        .filter(
          (doc) =>
            (doc.status === 'approved' || doc.status === 'pending') &&
            matchesTargetAudience(doc.targetAudience),
        )
        .map((doc) => {
          const rep =
            typeof doc.brandOrRep === 'object' && doc.brandOrRep !== null
              ? doc.brandOrRep
              : null;
          const mayorista =
            typeof doc.mayoristaUser === 'object' && doc.mayoristaUser !== null
              ? doc.mayoristaUser
              : null;
          return {
            id: doc.id,
            campaignTitle: doc.campaignTitle || '',
            brandName: doc.brandName || rep?.brand || rep?.title || 'Marca Promovêre',
            mayoristaName:
              mayorista?.agencyName || mayorista?.company || mayorista?.name || 'Operador Oficial',
            externalPromoUrl: doc.externalPromoUrl || '#',
            status: doc.status || 'approved',
          };
        });
    }

    if (repsRes?.docs && repsRes.docs.length > 0) {
      representations = repsRes.docs.map((doc: any) => ({
        id: doc.id,
        slug: doc.slug ?? null,
        title: doc.title,
        brand: doc.brand,
        country: doc.country,
        category: doc.category,
        tag: doc.tag ?? null,
        description: doc.description || '',
        coverImage: doc.coverImage ?? null,
        coverImageUrl: doc.coverImageUrl ?? null,
        logo: doc.logo ?? null,
        websiteUrl: doc.websiteUrl ?? null,
        mediaKitUrl: doc.mediaKitUrl ?? null,
        contactEmail: doc.contactEmail ?? null,
        contactWhatsapp: doc.contactWhatsapp ?? null,
      }));
    }

    if (contentRes?.docs) {
      contentItems = contentRes.docs.map((doc: any) => ({
        id: doc.id,
        title: doc.title,
        category: doc.category,
        plainDescription: extractPlainText(doc.description),
        attachments: Array.isArray(doc.attachments) ? doc.attachments : [],
        coverImage: doc.coverImage ?? null,
        externalUrl: doc.externalUrl ?? null,
        ctaLabel: doc.ctaLabel ?? null,
        videoUrl: doc.videoUrl ?? null,
        representation: doc.representation ?? null,
        brand: doc.brand ?? null,
        highlight: doc.highlight ?? null,
        featured: Boolean(doc.featured),
        createdAt: doc.createdAt,
      }));
    }

    if (promosRes?.docs) {
      promotions = promosRes.docs.map((doc: any) => ({
        id: doc.id,
        title: doc.title,
        promoType: doc.promoType,
        benefitBadge: doc.benefitBadge ?? null,
        description: doc.description || '',
        conditions: doc.conditions ?? null,
        validFrom: doc.validFrom ?? null,
        validUntil: doc.validUntil,
        ctaLabel: doc.ctaLabel ?? null,
        ctaUrl: doc.ctaUrl ?? null,
        coverImage: doc.coverImage ?? null,
        representation: doc.representation ?? null,
        featured: Boolean(doc.featured),
      }));
    }

    if (eventsRes?.docs) {
      events = eventsRes.docs.map((doc: any) => ({
        id: doc.id,
        title: doc.title,
        modality: doc.modality,
        eventDate: doc.eventDate ?? null,
        locationOrPlatform: doc.locationOrPlatform ?? null,
        speaker: doc.speaker ?? null,
        description: doc.description || '',
        registrationUrl: doc.registrationUrl ?? null,
        recordingUrl: doc.recordingUrl ?? null,
        coverImage: doc.coverImage ?? null,
        materialAttachment: doc.materialAttachment ?? null,
        representation: doc.representation ?? null,
        featured: Boolean(doc.featured),
      }));
    }

    if (settingsRes) {
      settings = settingsRes as DashboardCommunitySettings;
    }

    if (regsRes?.docs) {
      registeredEventIds = regsRes.docs.map((doc: any) =>
        String(typeof doc.event === 'object' && doc.event !== null ? doc.event.id : doc.event)
      );
    }
  } catch (e) {
    console.warn('Error al cargar datos del Dashboard de Comunidad:', e);
  }

  // Fallback seguro si la colección representations aún estuviera vacía
  if (representations.length === 0) {
    representations = representationsContent.items.map((item) => ({
      id: item.id,
      title: item.title,
      brand: item.brand,
      country: item.country,
      category: item.category,
      tag: item.tag,
      description: item.description,
      coverImageUrl: item.image,
      contactEmail: 'marketing@promovere.com.ar',
    }));
  }

  const firstName =
    (typeof (user as any).firstName === 'string' && (user as any).firstName.trim()) ||
    (typeof user.name === 'string' && user.name.trim().split(' ')[0]) ||
    'Colega';
  const agencyName =
    (typeof (user as any).agencyName === 'string' && (user as any).agencyName.trim()) ||
    (typeof (user as any).company === 'string' && (user as any).company.trim()) ||
    '';

  return (
    <CommunityDashboardClient
      userName={firstName}
      userAgencyName={agencyName}
      userRole={String(user.role || 'minorista')}
      dashboardOrder={
        Array.isArray((user as any).dashboardOrder) ? (user as any).dashboardOrder : null
      }
      representations={representations}
      contentItems={contentItems}
      promotions={promotions}
      events={events}
      registeredEventIds={registeredEventIds}
      settings={settings}
      scoringPoints={scoringPoints}
      completedPollsCount={completedPollsCount}
      userBadges={userBadges}
      contractsCount={contractsCount}
      activePolls={activePolls}
      promoSelectLinks={promoSelectLinks}
      canSubmitPromoSelect={canSubmitPromoSelect}
      trainings={trainings}
      trainingProgress={trainingProgress}
      earnedCertifications={earnedCertifications}
      scoringRules={scoringRules}
      featuredBlogPosts={featuredBlogPosts}
      canManageTradePortal={canManageTradePortal}
    />
  );
}
