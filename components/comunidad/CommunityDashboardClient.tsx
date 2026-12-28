'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLivePreview, RefreshRouteOnSave } from '@payloadcms/live-preview-react';
import {
  Building2,
  FileText,
  Download,
  Sparkles,
  Shield,
  FolderOpen,
  Lock,
  MapPin,
  Compass,
  ArrowUpRight,
  CheckCircle2,
  Search,
  ExternalLink,
  PlayCircle,
  Megaphone,
  MessageCircle,
  Globe,
  Images,
  X,
  Filter,
  Tag,
  Clock,
  Settings,
  Video,
  BookOpen,
  Cpu,
  Briefcase,
  Award,
  FileSignature,
  BarChart3,
  Plus,
  Calendar,
  Store,
  GraduationCap,
  Mail,
} from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import {
  collectPopulatedMedia,
  rehydrateLivePreviewDoc,
  type PopulatedMediaLike,
} from '@/lib/livePreviewMedia';
import CommunityEventsCalendar from './CommunityEventsCalendar';
import CommunityAdBannerSlot from './CommunityAdBannerSlot';
import {
  CommunityPollsModal,
  PromoSelectShowcase,
  type DashboardPoll,
  type DashboardPromoSelectLink,
} from './CommunityEngagementWidgets';
import CommunityTrainingsSection, {
  type DashboardTrainingItem,
  type TrainingProgressEntry,
  type EarnedCertification,
} from './CommunityTrainingsSection';
import type { ScoringRulesConfig } from '@/lib/scoring';
import { getBadgeSvgPath } from '@/lib/communityBadges';
import { DEFAULT_DASHBOARD_ORDER } from './ProfileSettingsClient';
import { getBrandSlug } from '@/lib/brands';
import GestorQuickCreateModal, { type GestorModalKind } from './GestorQuickCreateModal';
import {
  GestorInfluencerBanner,
  GestorWhatsAppInviteBanner,
} from './GestorInvitationBanners';
import {
  PROMO_CATEGORY_OPTIONS,
  getPromoCategoryLabel,
  normalizeBlogCategory,
  normalizePromoCategory,
  type PromoCategoryValue,
} from '@/lib/communityTaxonomies';
import type { PartnerCampaignItem } from '@/lib/partnersCatalog';

type DestinationRegionKey = 'all' | 'america_sur' | 'caribe' | 'america_norte' | 'europa';

const REGION_FILTERS: Array<{ key: DestinationRegionKey; label: string }> = [
  { key: 'all', label: 'Todos los destinos' },
  { key: 'america_sur', label: 'América del Sur' },
  { key: 'caribe', label: 'Caribe' },
  { key: 'america_norte', label: 'América del Norte' },
  { key: 'europa', label: 'Europa' },
];

const REGION_LABEL_MAP: Record<Exclude<DestinationRegionKey, 'all'>, string> = {
  america_sur: 'América del Sur',
  caribe: 'Caribe',
  america_norte: 'América del Norte',
  europa: 'Europa',
};

function normDestText(value?: string | null): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function isExternalBannerPartner(partner: PartnerCampaignItem): boolean {
  const s = normDestText(partner.slug);
  const n = normDestText(partner.name);
  return s === 'coris' || n.includes('coris') || s === 'arajet' || s === 'arjet' || n.includes('arajet') || n.includes('arjet');
}

function resolveExternalPartnerBannerUrl(partner: PartnerCampaignItem): string {
  if (partner.externalUrl && /^https?:\/\//i.test(partner.externalUrl.trim())) {
    return partner.externalUrl.trim();
  }
  const s = normDestText(partner.slug);
  const n = normDestText(partner.name);
  if (s === 'coris' || n.includes('coris')) return 'https://www.coris.com.ar/';
  if (s === 'arajet' || s === 'arjet' || n.includes('arajet') || n.includes('arjet')) {
    return 'https://www.arajet.com/';
  }
  return '#';
}

function getRepRegions(item: DashboardRepresentation): Array<Exclude<DestinationRegionKey, 'all'>> {
  const slug = normDestText(item.slug);
  const text = normDestText(`${item.brand} ${item.title} ${item.country} ${item.category}`);

  if (slug === 'enjoy-travel-group' || text.includes('enjoy travel')) {
    return ['caribe', 'america_sur', 'europa'];
  }
  if (slug === 'mais-brasil' || text.includes('brasil') || text.includes('brazil') || text.includes('argentina') || text.includes('peru') || text.includes('chile')) {
    return ['america_sur'];
  }
  if (slug === 'hellenic-travel-network' || text.includes('hellenic') || text.includes('europa') || text.includes('grecia') || text.includes('turquia') || text.includes('portugal')) {
    return ['europa'];
  }
  if (slug === 'xplorer-dmc' || text.includes('xplorer') || text.includes('estados unidos') || text.includes('usa') || text.includes('las vegas') || text.includes('nueva york')) {
    return ['america_norte'];
  }
  if (slug === 'caribe-mexicano' || slug === 'atelier-de-hoteles' || slug === 'hoteles-solaris' || slug === 'islas-caiman' || text.includes('mexico') || text.includes('caribe') || text.includes('caiman') || text.includes('cancun')) {
    return ['caribe'];
  }
  return ['caribe'];
}

function getPartnerRegions(partner: PartnerCampaignItem): Array<Exclude<DestinationRegionKey, 'all'>> {
  const text = normDestText(`${partner.slug} ${partner.name} ${partner.description}`);
  if (text.includes('vila gale')) return ['america_sur', 'europa'];
  if (text.includes('las vegas') || text.includes('nueva york') || text.includes('new york')) {
    return ['america_norte'];
  }
  if (text.includes('lomas') || text.includes('lifestyle') || text.includes('sun vista') || text.includes('sunvista') || text.includes('caiman')) {
    return ['caribe'];
  }
  return ['caribe'];
}

export interface DashboardRepresentation {
  id: string | number;
  slug?: string | null;
  title: string;
  brand: string;
  country: string;
  category: string;
  tag?: string | null;
  description: string;
  coverImage?: any;
  coverImageUrl?: string | null;
  logo?: any;
  websiteUrl?: string | null;
  mediaKitUrl?: string | null;
  contactEmail?: string | null;
  contactWhatsapp?: string | null;
}

export interface DashboardContentItem {
  id: string | number;
  title: string;
  category: string;
  plainDescription: string;
  attachments?: any[];
  coverImage?: any;
  externalUrl?: string | null;
  ctaLabel?: string | null;
  videoUrl?: string | null;
  representation?: any;
  brand?: string | null;
  highlight?: string | null;
  featured?: boolean | null;
  createdAt?: string;
}

export interface DashboardPromotion {
  id: string | number;
  title: string;
  promoType: string;
  benefitBadge?: string | null;
  description: string;
  conditions?: string | null;
  validFrom?: string | null;
  validUntil: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  coverImage?: any;
  representation?: any;
  featured?: boolean | null;
}

export interface DashboardEvent {
  id: string | number;
  title: string;
  modality: 'webinar' | 'presencial' | 'fam_trip' | 'on_demand' | string;
  eventDate?: string | null;
  locationOrPlatform?: string | null;
  speaker?: string | null;
  description: string;
  registrationUrl?: string | null;
  recordingUrl?: string | null;
  coverImage?: any;
  materialAttachment?: any;
  representation?: any;
  featured?: boolean | null;
}

export interface DashboardCommunitySettings {
  alertBanner?: {
    enabled?: boolean | null;
    message?: string | null;
    ctaLabel?: string | null;
    ctaUrl?: string | null;
  };
  welcomeBanner?: {
    badge?: string | null;
    subtitle?: string | null;
    b2bPolicyTitle?: string | null;
    b2bPolicyText?: string | null;
  };
  whatsappChannel?: {
    enabled?: boolean | null;
    title?: string | null;
    buttonLabel?: string | null;
    description?: string | null;
    whatsappUrl?: string | null;
  };
  designStyles?: {
    welcomeTheme?: 'azul-oscuro' | 'gradiente-marca' | 'azul' | 'verde' | 'grisOscuro' | null;
    alertStyle?: 'gradiente' | 'azul' | 'verde' | 'grisOscuro' | null;
    whatsappStyle?: 'verde-gradiente' | 'verde' | 'azul' | 'grisOscuro' | null;
    cardStyle?: 'elevated' | 'bordered' | 'soft' | null;
    accentColor?: 'azul' | 'verde' | null;
    welcomeTitleColor?: 'blanco' | 'blancoHumo' | 'grisOscuro' | 'azul' | 'verde' | null;
    welcomeTextColor?: 'blanco' | 'blancoHumo' | 'grisOscuro' | 'azul' | 'verde' | null;
    alertTextColor?: 'blanco' | 'blancoHumo' | 'grisOscuro' | 'azul' | 'verde' | null;
    whatsappTextColor?: 'blanco' | 'blancoHumo' | 'grisOscuro' | 'azul' | 'verde' | null;
    headingTextColor?: 'grisOscuro' | 'azul' | 'verde' | null;
  };
  adBannerTop?: any[] | null;
  adBannerMiddle?: any[] | null;
  adBannerBottom?: any[] | null;
  dashboardToolsCards?: Array<{
    id?: string | null;
    title: string;
    badge?: string | null;
    description?: string | null;
    ctaLabel?: string | null;
    href: string;
    isActive?: boolean | null;
  }> | null;
  essentialToolsSection?: {
    enabled?: boolean | null;
    title?: string | null;
    subtitle?: string | null;
    items?: Array<{
      id?: string | null;
      title: string;
      badge?: string | null;
      description?: string | null;
      ctaLabel?: string | null;
      url: string;
      isActive?: boolean | null;
    }> | null;
  } | null;
}

export interface DashboardFeaturedBlogPost {
  id: string | number;
  title: string;
  slug?: string | null;
  excerpt: string;
  coverImage?: any;
  category?: string | null;
  brand?: string | null;
  publishedDate?: string | null;
}

export interface CommunityDashboardClientProps {
  userName: string;
  userAgencyName?: string;
  userRole: string;
  dashboardOrder?: string[] | null;
  representations: DashboardRepresentation[];
  contentItems: DashboardContentItem[];
  promotions?: DashboardPromotion[];
  events?: DashboardEvent[];
  registeredEventIds?: string[];
  settings?: DashboardCommunitySettings | null;
  scoringPoints?: number;
  completedPollsCount?: number;
  userBadges?: string[];
  contractsCount?: number;
  activePolls?: DashboardPoll[];
  promoSelectLinks?: DashboardPromoSelectLink[];
  canSubmitPromoSelect?: boolean;
  trainings?: DashboardTrainingItem[];
  trainingProgress?: Record<string, TrainingProgressEntry>;
  earnedCertifications?: EarnedCertification[];
  scoringRules?: ScoringRulesConfig;
  featuredBlogPosts?: DashboardFeaturedBlogPost[];
  partnersCatalog?: PartnerCampaignItem[];
  canManageTradePortal?: boolean;
}

const BADGE_LABELS: Record<string, string> = {
  promo_select: 'Promo Select Oficial',
  elite_partner: 'Agencia Elite',
  top_learner: 'Especialista Certificado Webinars',
  embajador_comunidad: 'Embajador Activo',
  amante_encuestas: 'Amante de las Encuestas',
};

const DEFAULT_DASHBOARD_TOOLS_CARDS = [
  {
    title: 'Generador de Itinerarios Inteligentes',
    badge: 'Herramienta Inteligente IA',
    description:
      'Armá propuestas día por día con clima, datos técnicos, hotelería y tips de experto listas para enviar a tu pasajero.',
    ctaLabel: 'Abrir Generador IA',
    href: '/comunidad/dashboard/herramientas/itinerarios',
    isActive: true,
  },
  {
    title: 'Generador de Copies para Redes Sociales',
    badge: 'Herramienta Inteligente IA',
    description:
      'Creá posteos creativos sin frases repetidas para Instagram, WhatsApp, LinkedIn o Facebook en un clic.',
    ctaLabel: 'Abrir Copies para Redes',
    href: '/comunidad/dashboard/herramientas/redes',
    isActive: true,
  },
  {
    title: 'Banco de Piezas y Generador de Placas',
    badge: 'Estudio de Marketing B2B',
    description:
      'Descargá reels y placas oficiales listas en 1 clic o personalizá flyers con tu logo y colores propios sin salir del portal.',
    ctaLabel: 'Abrir Piezas y Placas',
    href: '/comunidad/dashboard/herramientas/piezas',
    isActive: true,
  },
];

const DEFAULT_ESSENTIAL_TOOLS = [
  {
    id: 'ess-passports-default',
    title: 'Información Migratoria y Pasaportes',
    badge: 'Consulta Externa',
    description:
      'Consultá requisitos de visa, vigencia de pasaportes y documentación migratoria actualizada por nacionalidad y destino.',
    ctaLabel: 'Abrir Passport Index',
    url: 'https://www.passportindex.org/',
    isActive: true,
  },
  {
    id: 'ess-flights-default',
    title: 'Buscador y Seguimiento de Vuelos',
    badge: 'Consulta Externa',
    description:
      'Verificá el estado de vuelos en tiempo real, horarios, demoras y rutas aéreas internacionales para asistir a tus pasajeros.',
    ctaLabel: 'Abrir FlightAware',
    url: 'https://es.flightaware.com/',
    isActive: true,
  },
];

const CATEGORY_META: Record<string, { label: string; badgeClass: string; dotClass: string }> = {
  herramientas_comerciales: {
    label: 'Herramienta Comercial',
    badgeClass: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/25',
    dotClass: 'bg-[#1b87c7]',
  },
  herramientas_inteligentes: {
    label: 'Herramienta Inteligente',
    badgeClass: 'bg-[#3cac59]/10 text-[#266f39] border-[#3cac59]/25',
    dotClass: 'bg-[#3cac59]',
  },
  blog: {
    label: 'Blog Propio',
    badgeClass: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
    dotClass: 'bg-amber-500',
  },
  prensa: {
    label: 'Prensa & Videos',
    badgeClass: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/25',
    dotClass: 'bg-[#1b87c7]',
  },
  novedades: {
    label: 'Novedades',
    badgeClass: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/20',
    dotClass: 'bg-[#1b87c7]',
  },
  promociones: {
    label: 'Promociones',
    badgeClass: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
    dotClass: 'bg-amber-500',
  },
  material_comercial: {
    label: 'Material Comercial',
    badgeClass: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/25',
    dotClass: 'bg-[#1b87c7]',
  },
  herramientas: {
    label: 'Herramientas',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  contratos: {
    label: 'Contratos Mayoristas',
    badgeClass: 'bg-slate-800 text-white border-slate-700',
    dotClass: 'bg-slate-800',
  },
};

const ARG_TZ = 'America/Argentina/Buenos_Aires';

function toArgDayNumber(d: Date): number {
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: ARG_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
  const [y, m, day] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, (m || 1) - 1, day || 1) / 86400000);
}

function getDaysRemaining(dateIso?: string | null): number | null {
  if (!dateIso) return null;
  const target = new Date(dateIso);
  if (Number.isNaN(target.getTime())) return null;
  return toArgDayNumber(target) - toArgDayNumber(new Date());
}

const MONTHS_ES_SHORT_AR = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function formatDateAR(dateIso?: string | null): string {
  if (!dateIso) return '';
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return '';
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: ARG_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
  const [y, m, day] = iso.split('-').map(Number);
  return `${String(day || 1).padStart(2, '0')} ${MONTHS_ES_SHORT_AR[(m || 1) - 1] || ''} ${y}`;
}

function normalizeSectionOrder(customOrder?: string[] | null): string[] {
  const validSet = new Set<string>(DEFAULT_DASHBOARD_ORDER);
  const cleaned = Array.isArray(customOrder) ? customOrder.filter((k) => validSet.has(k)) : [];
  const missing = DEFAULT_DASHBOARD_ORDER.filter((k) => !cleaned.includes(k));
  return [...cleaned, ...missing];
}

/**
 * Suscriptor de Live Preview para el Global `community-settings`.
 * Solo se monta cuando el dashboard se visualiza dentro del iframe del Admin de Payload CMS,
 * evitando condiciones de carrera durante la hidratación de React 19.
 */
function CommunityLivePreviewSubscriber({
  initialSettings,
  onSettingsChange,
}: {
  initialSettings: DashboardCommunitySettings;
  onSettingsChange: (data: DashboardCommunitySettings) => void;
}) {
  const router = useRouter();
  const serverURL = typeof window !== 'undefined' ? window.location.origin : '';

  const { data } = useLivePreview<DashboardCommunitySettings>({
    initialData: initialSettings,
    serverURL,
    depth: 2,
  });

  useEffect(() => {
    if (data) {
      onSettingsChange(data);
    }
  }, [data, onSettingsChange]);

  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />;
}

export default function CommunityDashboardClient({
  userName,
  userAgencyName = '',
  userRole,
  dashboardOrder,
  representations,
  contentItems,
  promotions = [],
  events = [],
  registeredEventIds = [],
  settings,
  scoringPoints: initialScoringPoints = 0,
  completedPollsCount = 0,
  userBadges: initialUserBadges = [],
  contractsCount = 0,
  activePolls = [],
  promoSelectLinks = [],
  canSubmitPromoSelect = false,
  trainings = [],
  trainingProgress = {},
  earnedCertifications: initialEarnedCertifications = [],
  scoringRules,
  featuredBlogPosts = [],
  partnersCatalog = [],
  canManageTradePortal = false,
}: CommunityDashboardClientProps) {
  const [gestorModalKind, setGestorModalKind] = useState<GestorModalKind | null>(null);
  const [scoringPoints, setScoringPoints] = useState<number>(initialScoringPoints);
  const [userBadges, setUserBadges] = useState<string[]>(initialUserBadges);
  const [earnedCertifications, setEarnedCertifications] = useState<EarnedCertification[]>(
    initialEarnedCertifications,
  );
  const [pollsModalOpen, setPollsModalOpen] = useState(false);

  useEffect(() => {
    const handleOpenPolls = () => setPollsModalOpen(true);
    window.addEventListener('promovere:open-polls', handleOpenPolls);
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('polls') === '1' && userRole !== 'gestor') {
        setPollsModalOpen(true);
      }
    } catch {}
    return () => window.removeEventListener('promovere:open-polls', handleOpenPolls);
  }, [userRole]);
  const [pendingPollsCount, setPendingPollsCount] = useState<number>(
    () => activePolls.filter((p) => p.userVotedOptionIndex === null).length
  );
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const isMayoristaOrAdmin = userRole === 'mayorista' || userRole === 'admin';
  const [liveSettings, setLiveSettings] = useState<DashboardCommunitySettings | null>(null);
  const [inIframe, setInIframe] = useState(false);
  const [fetchedMedia, setFetchedMedia] = useState<Record<string, PopulatedMediaLike>>({});
  const inFlightMediaRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const isInsideAdmin =
      typeof window !== 'undefined' &&
      (window.self !== window.top || Boolean(window.opener));
    if (isInsideAdmin) {
      setInIframe(true);
    }
  }, []);

  // Rehidratar relaciones Media de banners publicitarios durante Live Preview
  const settingsMediaMap = useMemo(() => {
    const map = collectPopulatedMedia(settings);
    if (liveSettings) {
      collectPopulatedMedia(liveSettings, map);
    }
    for (const [id, item] of Object.entries(fetchedMedia)) {
      map.set(id, item);
    }
    return map;
  }, [settings, liveSettings, fetchedMedia]);

  const { activeSettings, missingSettingsMediaIds } = useMemo(() => {
    if (!inIframe || !liveSettings) {
      return { activeSettings: settings, missingSettingsMediaIds: [] as string[] };
    }
    const rehydrated = rehydrateLivePreviewDoc(liveSettings, settings, settingsMediaMap);
    return {
      activeSettings: rehydrated.doc as DashboardCommunitySettings,
      missingSettingsMediaIds: rehydrated.missingMediaIds,
    };
  }, [inIframe, liveSettings, settings, settingsMediaMap]);

  useEffect(() => {
    if (!inIframe || missingSettingsMediaIds.length === 0) return;
    const toFetch = missingSettingsMediaIds.filter(
      (id) => !fetchedMedia[id] && !inFlightMediaRef.current.has(id),
    );
    if (toFetch.length === 0) return;

    let cancelled = false;
    toFetch.forEach((id) => inFlightMediaRef.current.add(id));

    Promise.all(
      toFetch.map(async (id) => {
        try {
          const res = await fetch(`/api/media/${encodeURIComponent(id)}?depth=0`, {
            credentials: 'include',
          });
          if (!res.ok) return null;
          const m = await res.json();
          if (m && (m.url || m.filename)) {
            return [id, { id: m.id, url: m.url, filename: m.filename, alt: m.alt }] as const;
          }
          return null;
        } catch {
          return null;
        } finally {
          inFlightMediaRef.current.delete(id);
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, PopulatedMediaLike> = {};
      for (const e of entries) {
        if (e) next[e[0]] = e[1];
      }
      if (Object.keys(next).length > 0) {
        setFetchedMedia((prev) => ({ ...prev, ...next }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [inIframe, missingSettingsMediaIds, fetchedMedia]);

  const [searchQuery, setSearchQuery] = useState('');
  const [toolTab, setToolTab] = useState<'all' | 'comerciales' | 'inteligentes' | 'contratos'>('all');
  const [selectedRepId, setSelectedRepId] = useState<string>('all');
  const [showExpiredPromos, setShowExpiredPromos] = useState(false);
  const [promoCategoryFilter, setPromoCategoryFilter] = useState<'all' | PromoCategoryValue>('all');
  const [destinationRegion, setDestinationRegion] = useState<DestinationRegionKey>('all');
  const [destinationSearch, setDestinationSearch] = useState('');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawCat = (params.get('promoCat') || '').trim().toLowerCase();
      if (
        rawCat === 'tarifas_agentes' ||
        rawCat === 'descuento' ||
        rawCat === 'promociones' ||
        rawCat === 'incentivo'
      ) {
        setPromoCategoryFilter(rawCat);
      }
    } catch {}
  }, []);

  const canSeeContracts = userRole === 'mayorista' || userRole === 'admin';
  const orderedSections = useMemo(() => normalizeSectionOrder(dashboardOrder), [dashboardOrder]);

  // =========================================================================
  // Estilos configurables desde Configuración de la Comunidad
  // =========================================================================
  const styles = activeSettings?.designStyles;
  const accentIsGreen = styles?.accentColor === 'verde';
  const accentBtnClass = accentIsGreen
    ? 'bg-[#3cac59] hover:bg-[#32964c] text-white'
    : 'bg-[#1b87c7] hover:bg-[#156d9f] text-white';
  const accentTextClass = accentIsGreen ? 'text-[#3cac59]' : 'text-[#1b87c7]';

  const welcomeBgClass = {
    'azul-oscuro': 'bg-gradient-to-r from-[#113d5b] via-[#0e496d] to-[#1b87c7]',
    'gradiente-marca': 'bg-gradient-to-r from-[#1b87c7] via-[#1b87c7] to-[#3cac59]',
    azul: 'bg-[#1b87c7]',
    verde: 'bg-[#3cac59]',
    grisOscuro: 'bg-[#4d4e4f]',
  }[styles?.welcomeTheme || 'azul-oscuro'];

  const alertBgClass = {
    gradiente: 'bg-gradient-to-r from-[#3cac59] to-[#1b87c7]',
    azul: 'bg-[#1b87c7]',
    verde: 'bg-[#3cac59]',
    grisOscuro: 'bg-[#4d4e4f]',
  }[styles?.alertStyle || 'gradiente'];

  const whatsappBgClass = {
    'verde-gradiente': 'bg-gradient-to-r from-[#266f39] via-[#3cac59] to-[#1b87c7]',
    verde: 'bg-[#3cac59]',
    azul: 'bg-[#1b87c7]',
    grisOscuro: 'bg-[#4d4e4f]',
  }[styles?.whatsappStyle || 'verde-gradiente'];

  const cardSurfaceClass = {
    elevated: 'bg-white border border-slate-200/80 shadow-xs hover:shadow-lg',
    bordered: 'bg-white border-2 border-slate-200 hover:border-[#1b87c7]/50',
    soft: 'bg-[#f9f9f9] border border-slate-200/60 hover:bg-white hover:shadow-md',
  }[styles?.cardStyle || 'elevated'];

  const textColorMap: Record<string, string> = {
    blanco: 'text-white',
    blancoHumo: 'text-[#f9f9f9]',
    grisOscuro: 'text-[#4d4e4f]',
    azul: 'text-[#1b87c7]',
    verde: 'text-[#3cac59]',
  };

  const welcomeTitleClass =
    textColorMap[styles?.welcomeTitleColor || styles?.welcomeTextColor || 'blanco'] || 'text-white';
  const welcomeTextClass = textColorMap[styles?.welcomeTextColor || 'blanco'] || 'text-white';
  const alertTextClass = textColorMap[styles?.alertTextColor || 'blanco'] || 'text-white';
  const whatsappTextClass = textColorMap[styles?.whatsappTextColor || 'blanco'] || 'text-white';
  const headingTextClass = textColorMap[styles?.headingTextColor || 'grisOscuro'] || 'text-[#4d4e4f]';

  // =========================================================================
  // Separación de Herramientas vs Notas de Blog (Herramientas Importantes)
  // =========================================================================
  const blogNotes = useMemo(
    () => contentItems.filter((item) => item.category === 'blog' || item.category === 'novedades'),
    [contentItems]
  );

  const toolItems = useMemo(
    () => contentItems.filter((item) => item.category !== 'blog'),
    [contentItems]
  );

  const webinarItems = useMemo(
    () =>
      events.filter(
        (ev) => ev.modality === 'webinar' || ev.modality === 'on_demand' || Boolean(ev.recordingUrl)
      ),
    [events]
  );

  // Promociones vigentes vs vencidas + conteos por etiqueta oficial
  const { activePromotions, expiredPromotionsCount, promoCategoryCounts } = useMemo(() => {
    const basePool: DashboardPromotion[] = [];
    let expiredCount = 0;
    const counts: Record<PromoCategoryValue, number> = {
      tarifas_agentes: 0,
      descuento: 0,
      promociones: 0,
      incentivo: 0,
    };
    for (const promo of promotions) {
      const days = getDaysRemaining(promo.validUntil);
      const isExp = days !== null && days < 0;
      if (isExp) {
        expiredCount += 1;
        if (!showExpiredPromos) continue;
      }
      basePool.push(promo);
      const cat = normalizePromoCategory(promo.promoType);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    const filtered =
      promoCategoryFilter === 'all'
        ? basePool
        : basePool.filter((p) => normalizePromoCategory(p.promoType) === promoCategoryFilter);
    return {
      activePromotions: filtered,
      expiredPromotionsCount: expiredCount,
      promoCategoryCounts: counts,
    };
  }, [promotions, showExpiredPromos, promoCategoryFilter]);

  // Recursos por marca
  const resourceCountByRep = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of toolItems) {
      const repId =
        typeof item.representation === 'object' && item.representation !== null
          ? String(item.representation.id)
          : item.representation
            ? String(item.representation)
            : null;
      if (repId) counts[repId] = (counts[repId] || 0) + 1;
    }
    return counts;
  }, [toolItems]);

  // Filtrado de Herramientas Comerciales & Inteligentes
  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return toolItems.filter((item) => {
      if (toolTab === 'comerciales') {
        if (
          !['herramientas_comerciales', 'material_comercial', 'herramientas'].includes(
            item.category
          )
        ) {
          return false;
        }
      } else if (toolTab === 'inteligentes') {
        if (item.category !== 'herramientas_inteligentes') return false;
      } else if (toolTab === 'contratos') {
        if (item.category !== 'contratos') return false;
      }

      if (selectedRepId !== 'all') {
        const repId =
          typeof item.representation === 'object' && item.representation !== null
            ? String(item.representation.id)
            : item.representation
              ? String(item.representation)
              : '';
        if (repId !== selectedRepId) return false;
      }

      if (q) {
        const repTitle =
          typeof item.representation === 'object' && item.representation !== null
            ? `${item.representation.title || ''} ${item.representation.brand || ''}`
            : '';
        const haystack = [
          item.title,
          item.plainDescription,
          item.brand || '',
          item.highlight || '',
          repTitle,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [toolItems, toolTab, selectedRepId, searchQuery]);

  const handleFilterByRep = (repId: string | number) => {
    setSelectedRepId(String(repId));
    setToolTab('all');
    const el = document.getElementById('herramientas');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearToolFilters = () => {
    setSearchQuery('');
    setToolTab('all');
    setSelectedRepId('all');
  };

  const hasActiveToolFilters =
    searchQuery.trim().length > 0 || toolTab !== 'all' || selectedRepId !== 'all';

  const {
    destinationPartners,
    externalBannerPartners,
    filteredReps,
    filteredPartners,
    regionCounts,
  } = useMemo(() => {
    const destPartners = partnersCatalog.filter((p) => !isExternalBannerPartner(p));
    const extBanners = partnersCatalog.filter((p) => isExternalBannerPartner(p));

    const counts: Record<DestinationRegionKey, number> = {
      all: representations.length + destPartners.length,
      america_sur: 0,
      caribe: 0,
      america_norte: 0,
      europa: 0,
    };

    for (const r of representations) {
      for (const reg of getRepRegions(r)) counts[reg] += 1;
    }
    for (const p of destPartners) {
      for (const reg of getPartnerRegions(p)) counts[reg] += 1;
    }

    const q = normDestText(destinationSearch);

    const nextReps = representations.filter((r) => {
      if (destinationRegion !== 'all' && !getRepRegions(r).includes(destinationRegion)) {
        return false;
      }
      if (!q) return true;
      const hay = normDestText(
        `${r.brand} ${r.title} ${r.country} ${r.category} ${r.tag || ''} ${r.description}`
      );
      return hay.includes(q);
    });

    const nextPartners = destPartners.filter((p) => {
      if (destinationRegion !== 'all' && !getPartnerRegions(p).includes(destinationRegion)) {
        return false;
      }
      if (!q) return true;
      const hay = normDestText(`${p.name} ${p.category} ${p.description} ${p.slug}`);
      return hay.includes(q);
    });

    return {
      destinationPartners: destPartners,
      externalBannerPartners: extBanners,
      filteredReps: nextReps,
      filteredPartners: nextPartners,
      regionCounts: counts,
    };
  }, [representations, partnersCatalog, destinationRegion, destinationSearch]);

  const alertBanner = activeSettings?.alertBanner;
  const welcome = activeSettings?.welcomeBanner;
  const whatsapp = activeSettings?.whatsappChannel;

  // =========================================================================
  // Renderizadores de cada sección ordenable
  // =========================================================================
  const renderSection = (key: string) => {
    switch (key) {
      case 'representaciones': {
        const totalVisibleDestinations = filteredReps.length + filteredPartners.length;
        const hasDestFilters =
          destinationRegion !== 'all' || destinationSearch.trim().length > 0;

        return (
          <section key="representaciones" id="representaciones" className="scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4d4e4f] mb-1">
                  <Compass className="w-4 h-4 text-[#4d4e4f]" />
                  <span>Representaciones, Campañas y Destinos</span>
                </div>
                <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold ${headingTextClass} tracking-tight`}>
                  Destinos y catálogos
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">
                  {totalVisibleDestinations} de {representations.length + destinationPartners.length}{' '}
                  destinos y marcas
                </span>
                <Link
                  href="/comunidad/marcas"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1b87c7] hover:underline"
                >
                  <span>Catálogo libre</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#4d4e4f]" />
                </Link>
              </div>
            </div>

            {/* Buscador + Filtros Regionales en el encabezado de Destinos y catálogos */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs mb-6 space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={destinationSearch}
                    onChange={(e) => setDestinationSearch(e.target.value)}
                    placeholder="Buscar destino, marca, país o campaña (ej. Caribe, Las Vegas, Vila Galé, Brasil)..."
                    aria-label="Buscar en destinos y catálogos"
                    className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] focus:border-transparent outline-none transition-all text-[#4d4e4f]"
                  />
                  {destinationSearch ? (
                    <button
                      type="button"
                      onClick={() => setDestinationSearch('')}
                      aria-label="Limpiar búsqueda de destinos"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#4d4e4f] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
                {hasDestFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDestinationRegion('all');
                      setDestinationSearch('');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#4d4e4f] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Limpiar filtros</span>
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {REGION_FILTERS.map((reg) => {
                  const isActive = destinationRegion === reg.key;
                  return (
                    <button
                      key={reg.key}
                      type="button"
                      onClick={() => setDestinationRegion(reg.key)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#1b87c7] text-white border-[#1b87c7] shadow-xs'
                          : 'bg-[#f9f9f9] text-[#4d4e4f] border-slate-200 hover:border-[#1b87c7]/50 hover:text-[#1b87c7]'
                      }`}
                    >
                      <span>{reg.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-white text-[#4d4e4f]/70'
                        }`}
                      >
                        {regionCounts[reg.key]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {totalVisibleDestinations === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
                <p className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
                  No encontramos destinos ni marcas con esos filtros
                </p>
                <p className="text-xs text-[#4d4e4f]/70">
                  Probá con otra región o borrá la búsqueda para ver todo el catálogo disponible.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDestinationRegion('all');
                    setDestinationSearch('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white text-xs font-bold cursor-pointer"
                >
                  Ver todos los destinos
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReps.map((item) => {
                const imgSrc =
                  getMediaUrl(item.coverImage) ||
                  item.coverImageUrl ||
                  'https://images.unsplash.com/photo-1500759285222-a95626b934cb?w=800&q=80';
                const logoSrc = getMediaUrl(item.logo);
                const repResourceCount = resourceCountByRep[String(item.id)] || 0;
                const contactHref =
                  item.contactWhatsapp?.trim() ||
                  `mailto:${item.contactEmail || 'marketing@promovere.com.ar'}?subject=${encodeURIComponent(
                    `Consulta Trade - ${item.title} (${item.brand})`
                  )}`;

                return (
                  <div
                    key={String(item.id)}
                    className="group relative overflow-hidden rounded-3xl bg-[#4d4e4f] shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 min-h-[390px] flex flex-col justify-between border border-slate-200"
                  >
                    <img
                      src={imgSrc}
                      alt={`${item.title} - ${item.brand}`}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 brightness-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2a2b2c] via-[#4d4e4f]/50 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" />

                    <div className="relative z-10 p-5 flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider shadow-xs">
                        <Building2 className="w-3.5 h-3.5 text-[#4d4e4f]" />
                        {item.category}
                      </span>
                      {item.tag && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold shadow-xs">
                          {item.tag}
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 p-5 sm:p-6">
                      {logoSrc && (
                        <div className="mb-3 inline-block bg-white/95 rounded-xl px-3 py-1.5 shadow-sm">
                          <img
                            src={logoSrc}
                            alt={item.brand}
                            className="h-6 w-auto max-w-[120px] object-contain"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-xs font-bold text-white/95 uppercase tracking-wider mb-1">
                        <MapPin className="w-3.5 h-3.5 text-white" />
                        <span>
                          {item.country}
                          {item.title && item.title !== item.country ? ` · ${item.title}` : ''}
                        </span>
                      </div>

                      <h3 className="font-baloo text-xl sm:text-2xl font-black text-white mb-1 leading-tight">
                        {item.brand}
                      </h3>

                      <p className="text-xs text-white/85 leading-relaxed line-clamp-3 mb-4">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <Link
                          href={`/reps/${item.slug || getBrandSlug(item)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b87c7] hover:bg-[#156d9f] text-white text-[11px] font-bold transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5 text-white" />
                          <span>Landing de Marca</span>
                        </Link>
                        {repResourceCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleFilterByRep(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f9f9f9] text-[#4d4e4f] text-[11px] font-bold transition-colors cursor-pointer shadow-xs"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-[#4d4e4f]" />
                            <span>Ver herramientas ({repResourceCount})</span>
                          </button>
                        )}
                        {item.mediaKitUrl && (
                          <a
                            href={item.mediaKitUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[11px] font-semibold transition-colors"
                          >
                            <Images className="w-3.5 h-3.5 text-white" />
                            <span>Banco de Fotos</span>
                          </a>
                        )}
                        {item.websiteUrl && (
                          <a
                            href={item.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[11px] font-semibold transition-colors"
                          >
                            <Globe className="w-3.5 h-3.5 text-white" />
                            <span>Web</span>
                          </a>
                        )}
                      </div>

                      <div className="pt-3 border-t border-white/20 flex items-center justify-between text-xs text-white">
                        <span className="flex items-center gap-1 text-white font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          Representación Activa
                        </span>
                        <a
                          href={contactHref}
                          target={contactHref.startsWith('http') ? '_blank' : undefined}
                          rel={contactHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1 font-bold text-white hover:text-white/80 transition-colors"
                        >
                          <span>{item.contactWhatsapp ? 'WhatsApp' : 'Solicitar Material'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Partners y campañas integrados en Destinos y catálogos (excluye Coris y Arajet) */}
              {filteredPartners.map((partner) => {
                const partnerHref =
                  partner.externalUrl &&
                  (partner.externalUrl.startsWith('/partners/') ||
                    /^https?:\/\//i.test(partner.externalUrl))
                    ? partner.externalUrl
                    : `/partners/${encodeURIComponent(partner.cmsPartnerSlug || partner.slug)}`;
                const regions = getPartnerRegions(partner);

                return (
                  <div
                    key={`partner-${partner.slug}`}
                    className="group relative overflow-hidden rounded-3xl bg-white shadow-sm hover:shadow-md hover:border-[#1b87c7]/40 transition-all duration-300 min-h-[390px] flex flex-col justify-between p-6 border border-slate-200"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f9f9f9] border border-slate-200 text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider">
                          <Building2 className="w-3.5 h-3.5 text-[#1b87c7]" />
                          <span>{partner.category || 'Campaña Partner'}</span>
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[10px] font-bold">
                          {regions.map((r) => REGION_LABEL_MAP[r]).join(' · ')}
                        </span>
                      </div>

                      <div className="h-24 w-full rounded-2xl bg-[#f9f9f9] border border-slate-100 flex items-center justify-center p-4">
                        {partner.logoUrl ? (
                          <img
                            src={partner.logoUrl}
                            alt={partner.name}
                            loading="lazy"
                            className="max-h-14 max-w-full w-auto object-contain"
                          />
                        ) : (
                          <span className="font-baloo text-2xl font-black text-[#4d4e4f]">
                            {partner.initials}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-baloo text-xl font-black text-[#4d4e4f] leading-tight mb-1.5">
                          {partner.name}
                        </h3>
                        {partner.description ? (
                          <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed line-clamp-3">
                            {partner.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/60">
                        Partner y Campaña
                      </span>
                      <a
                        href={partnerHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white text-xs font-bold transition-colors no-underline"
                      >
                        <span>Ver landing</span>
                        <ExternalLink className="w-3.5 h-3.5 text-white" />
                      </a>
                    </div>
                  </div>
                );
              })}

              {/* Última tarjeta gancho: Próximas Representaciones y Novedades */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#113d5b] shadow-sm hover:shadow-md transition-all duration-300 min-h-[390px] flex flex-col justify-between p-6 text-white border border-slate-200/20">
                <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider shadow-xs">
                    Próximas Incorporaciones
                  </span>
                </div>

                <div className="relative z-10 my-auto py-4 space-y-2.5">
                  <h3 className="font-baloo text-2xl sm:text-[1.65rem] font-black text-white leading-tight">
                    Nuevas representaciones en camino
                  </h3>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    Sumamos continuamente destinos, cadenas hoteleras y DMCs estratégicos a nuestro
                    portafolio LATAM. Mantenete al tanto de las próximas incorporaciones y
                    novedades del ecosistema.
                  </p>
                </div>

                <div className="relative z-10 pt-3 border-t border-white/20">
                  <Link
                    href="/blog"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-sm transition-colors no-underline"
                  >
                    <span>Explorar novedades y lanzamientos</span>
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </Link>
                </div>
              </div>
            </div>
            )}
          </section>
        );
      }

      case 'promociones':
        return (
          <section key="promociones" id="promociones" className="scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                  <Tag className="w-4 h-4" />
                  <span>Beneficios Comerciales Vigentes</span>
                </div>
                <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold ${headingTextClass} tracking-tight`}>
                  Promociones e Incentivos Trade
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                {expiredPromotionsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowExpiredPromos((prev) => !prev)}
                    className={`text-xs font-bold ${accentTextClass} hover:underline cursor-pointer`}
                  >
                    {showExpiredPromos
                      ? 'Ocultar promociones vencidas'
                      : `Ver también vencidas (${expiredPromotionsCount})`}
                  </button>
                )}
                {canManageTradePortal && (
                  <button
                    type="button"
                    onClick={() => setGestorModalKind('promotion')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filtros por etiqueta oficial de Promociones e Incentivos */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <button
                type="button"
                onClick={() => setPromoCategoryFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  promoCategoryFilter === 'all'
                    ? 'bg-[#4d4e4f] text-white shadow-xs'
                    : 'bg-white text-[#4d4e4f] border border-slate-200 hover:border-[#1b87c7]'
                }`}
              >
                Todas
              </button>
              {PROMO_CATEGORY_OPTIONS.map((opt) => {
                const count = promoCategoryCounts[opt.value] || 0;
                const isSelected = promoCategoryFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPromoCategoryFilter(opt.value)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#3cac59] text-white shadow-xs'
                        : 'bg-white text-[#4d4e4f] border border-slate-200 hover:border-[#3cac59]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {count > 0 ? (
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                          isSelected ? 'bg-white/25 text-white' : 'bg-[#f9f9f9] text-[#4d4e4f]/70'
                        }`}
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {activePromotions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm font-semibold text-[#4d4e4f]">
                  {promoCategoryFilter === 'all'
                    ? 'No hay promociones vigentes en este momento.'
                    : 'No hay promociones vigentes para esta etiqueta en este momento.'}
                </p>
                {promoCategoryFilter !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => setPromoCategoryFilter('all')}
                    className="mt-3 text-xs font-bold text-[#1b87c7] hover:underline cursor-pointer"
                  >
                    Ver todas las etiquetas
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activePromotions.map((promo) => {
                  const daysLeft = getDaysRemaining(promo.validUntil);
                  const isExpired = daysLeft !== null && daysLeft < 0;
                  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
                  const coverSrc = getMediaUrl(promo.coverImage);
                  const repLabel =
                    typeof promo.representation === 'object' && promo.representation !== null
                      ? `${promo.representation.title} — ${promo.representation.brand}`
                      : null;

                  let expiryBadge = {
                    text: `Vigente hasta ${formatDateAR(promo.validUntil)}`,
                    cls: 'bg-[#3cac59]/10 text-[#266f39] border-[#3cac59]/25',
                  };
                  if (isExpired) {
                    expiryBadge = {
                      text: `Vencida (${formatDateAR(promo.validUntil)})`,
                      cls: 'bg-slate-100 text-slate-500 border-slate-200',
                    };
                  } else if (daysLeft === 0) {
                    expiryBadge = {
                      text: '¡Último día hoy!',
                      cls: 'bg-red-50 text-red-700 border-red-200',
                    };
                  } else if (isUrgent) {
                    expiryBadge = {
                      text: `Vence en ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}`,
                      cls: 'bg-amber-50 text-amber-700 border-amber-200',
                    };
                  }

                  return (
                    <article
                      key={String(promo.id)}
                      className={`rounded-3xl transition-all overflow-hidden flex flex-col justify-between ${cardSurfaceClass} ${isExpired ? 'opacity-75' : ''
                        }`}
                    >
                      <div>
                        {coverSrc && (
                          <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                            <img
                              src={coverSrc}
                              alt={promo.title}
                              loading="lazy"
                              className="w-full h-full object-cover object-center"
                            />
                            {promo.benefitBadge && (
                              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r from-[#1b87c7] to-[#3cac59] text-white text-xs font-extrabold shadow-md">
                                {promo.benefitBadge}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-1 rounded-lg bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] font-bold uppercase tracking-wide">
                                {getPromoCategoryLabel(promo.promoType)}
                              </span>
                              {!coverSrc && promo.benefitBadge && (
                                <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#1b87c7] to-[#3cac59] text-white text-[11px] font-extrabold">
                                  {promo.benefitBadge}
                                </span>
                              )}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${expiryBadge.cls}`}
                            >
                              <Clock className="w-3 h-3" />
                              <span>{expiryBadge.text}</span>
                            </span>
                          </div>

                          {repLabel && (
                            <p className="text-xs font-semibold text-[#1b87c7] flex items-center gap-1 mb-1">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>{repLabel}</span>
                            </p>
                          )}

                          <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-snug mb-2">
                            {promo.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                            {promo.description}
                          </p>
                          {promo.conditions && (
                            <p className="text-[11px] text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100 leading-relaxed">
                              <strong className="text-slate-500">Condiciones:</strong>{' '}
                              {promo.conditions}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-slate-400 font-medium">
                          Hasta {formatDateAR(promo.validUntil)}
                        </span>
                        {promo.ctaUrl && !isExpired && (
                          <a
                            href={promo.ctaUrl}
                            target={promo.ctaUrl.startsWith('http') ? '_blank' : undefined}
                            rel={promo.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1b87c7] to-[#3cac59] hover:opacity-95 text-white text-xs font-bold shadow-sm transition-all"
                          >
                            <span>{promo.ctaLabel || 'Consultar Promoción'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );

      case 'eventos':
        return (
          <CommunityEventsCalendar
            key="eventos"
            events={events}
            registeredEventIds={registeredEventIds}
            headingTextClass={headingTextClass}
            onQuickCreate={canManageTradePortal ? () => setGestorModalKind('event') : undefined}
          />
        );

      case 'herramientas':
        return (
          <section key="herramientas" id="herramientas" className="scroll-mt-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div
                  className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${accentTextClass} mb-1`}
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>Herramientas Comerciales & Inteligentes</span>
                </div>
                <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold ${headingTextClass} tracking-tight`}>
                  Herramientas de la Comunidad
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {filteredTools.length} de {toolItems.length} herramientas disponibles
              </span>
            </div>

            {/* Cajas de Herramientas editables desde CommunitySettings.dashboardToolsCards */}
            {(() => {
              const configuredCards =
                Array.isArray(activeSettings?.dashboardToolsCards) &&
                  activeSettings.dashboardToolsCards.length > 0
                  ? activeSettings.dashboardToolsCards.filter((c) => c.isActive !== false)
                  : DEFAULT_DASHBOARD_TOOLS_CARDS;
              const gradients = [
                'from-[#4d4e4f] via-[#1b87c7] to-[#3cac59]',
                'from-[#1b87c7] to-[#4d4e4f]',
                'from-[#3cac59] to-[#1b87c7]',
                'from-[#4d4e4f] to-[#1b87c7]',
              ];
              return (
                <div
                  className={`mb-6 grid grid-cols-1 md:grid-cols-2 ${configuredCards.length >= 4
                    ? 'xl:grid-cols-4'
                    : configuredCards.length === 3
                      ? 'lg:grid-cols-3'
                      : 'lg:grid-cols-2'
                    } gap-4`}
                >
                  {configuredCards.map((card, idx) => {
                    const isExternal = card.href?.startsWith('http');
                    return (
                      <div
                        key={('id' in card && card.id) ? card.id : `${card.title}-${idx}`}
                        className={`rounded-2xl bg-gradient-to-r ${gradients[idx % gradients.length]} p-5 sm:p-6 text-white shadow-md flex flex-col justify-between gap-4`}
                      >
                        <div>
                          {card.badge && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-2 shadow-2xs">
                              <Sparkles className="w-3.5 h-3.5 text-[#4d4e4f]" />
                              <span>{card.badge}</span>
                            </div>
                          )}
                          <h3 className="font-baloo text-xl font-extrabold text-white leading-tight">
                            {card.title}
                          </h3>
                          {card.description && (
                            <p className="text-xs sm:text-sm text-white/90 mt-1">
                              {card.description}
                            </p>
                          )}
                        </div>
                        <div>
                          {isExternal ? (
                            <a
                              href={card.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] font-bold text-xs sm:text-sm shadow-sm no-underline transition-colors"
                            >
                              <ArrowUpRight className="w-4 h-4 text-[#1b87c7]" />
                              <span>{card.ctaLabel || 'Abrir herramienta'}</span>
                            </a>
                          ) : (
                            <Link
                              href={card.href || '#herramientas'}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] font-bold text-xs sm:text-sm shadow-sm no-underline transition-colors"
                            >
                              <Sparkles className="w-4 h-4 text-[#1b87c7]" />
                              <span>{card.ctaLabel || 'Abrir herramienta'}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* Tabs Herramientas Comerciales vs Inteligentes + Buscador + Marca */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs mb-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setToolTab('all')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${toolTab === 'all'
                    ? accentBtnClass + ' shadow-sm'
                    : 'bg-slate-100 text-[#4d4e4f]/80 hover:bg-slate-200/80'
                    }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Todas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToolTab('comerciales')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${toolTab === 'comerciales'
                    ? 'bg-[#1b87c7] text-white shadow-sm'
                    : 'bg-slate-100 text-[#4d4e4f]/80 hover:bg-slate-200/80'
                    }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Herramientas Comerciales</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToolTab('inteligentes')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${toolTab === 'inteligentes'
                    ? 'bg-[#3cac59] text-white shadow-sm'
                    : 'bg-slate-100 text-[#4d4e4f]/80 hover:bg-slate-200/80'
                    }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Herramientas Inteligentes</span>
                </button>
                {canSeeContracts && (
                  <button
                    type="button"
                    onClick={() => setToolTab('contratos')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${toolTab === 'contratos'
                      ? 'bg-[#4d4e4f] text-white shadow-sm'
                      : 'bg-slate-100 text-[#4d4e4f]/80 hover:bg-slate-200/80'
                      }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Contratos Mayoristas</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar brochures, cotizadores, bancos de fotos, fichas..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] focus:border-transparent outline-none transition-all text-[#4d4e4f]"
                  />
                </div>

                <div className="relative md:w-64">
                  <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={selectedRepId}
                    onChange={(e) => setSelectedRepId(e.target.value)}
                    aria-label="Filtrar herramientas por marca"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] focus:border-transparent outline-none transition-all text-[#4d4e4f] font-medium cursor-pointer"
                  >
                    <option value="all">Todas las Marcas</option>
                    {representations.map((rep) => (
                      <option key={String(rep.id)} value={String(rep.id)}>
                        {rep.title} — {rep.brand}
                      </option>
                    ))}
                  </select>
                </div>

                {hasActiveToolFilters && (
                  <button
                    type="button"
                    onClick={clearToolFilters}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            {filteredTools.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center">
                <p className="font-baloo text-lg font-bold text-[#4d4e4f] mb-1">
                  No encontramos herramientas con esos filtros
                </p>
                {hasActiveToolFilters && (
                  <button
                    type="button"
                    onClick={clearToolFilters}
                    className={`mt-3 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${accentBtnClass}`}
                  >
                    Ver todas las herramientas
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTools.map((item) => {
                  const catMeta = CATEGORY_META[item.category] || {
                    label: item.category,
                    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                    dotClass: 'bg-slate-400',
                  };
                  const coverSrc = getMediaUrl(item.coverImage);
                  const repLabel =
                    typeof item.representation === 'object' && item.representation !== null
                      ? `${item.representation.title} (${item.representation.brand})`
                      : item.brand || null;
                  const attachments = Array.isArray(item.attachments) ? item.attachments : [];

                  return (
                    <article
                      key={String(item.id)}
                      className={`rounded-2xl transition-all duration-200 overflow-hidden flex flex-col justify-between ${cardSurfaceClass}`}
                    >
                      <div>
                        {coverSrc && (
                          <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                            <img
                              src={coverSrc}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover object-center"
                            />
                            {item.highlight && (
                              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#3cac59] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                {item.highlight}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="p-5 sm:p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${catMeta.badgeClass}`}
                            >
                              {item.category === 'contratos' ? (
                                <Lock className="w-3 h-3" />
                              ) : (
                                <span className={`w-1.5 h-1.5 rounded-full ${catMeta.dotClass}`} />
                              )}
                              <span>{catMeta.label}</span>
                            </span>
                            {!coverSrc && item.highlight && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#3cac59]/10 text-[#2d8d45] text-[10px] font-bold uppercase">
                                {item.highlight}
                              </span>
                            )}
                          </div>

                          {repLabel && (
                            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1b87c7] mb-1.5">
                              <Building2 className="w-3 h-3" />
                              <span className="truncate">{repLabel}</span>
                            </div>
                          )}

                          <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug mb-2">
                            {item.title}
                          </h3>

                          {item.plainDescription && (
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-4">
                              {item.plainDescription}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-slate-100 space-y-2.5">
                        {(item.externalUrl || item.videoUrl) && (
                          <div className="flex flex-wrap gap-2">
                            {item.externalUrl && (
                              <a
                                href={item.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${accentBtnClass}`}
                              >
                                <span>{item.ctaLabel || 'Abrir Recurso'}</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {item.videoUrl && (
                              <a
                                href={item.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] text-white text-xs font-bold transition-colors"
                              >
                                <PlayCircle className="w-3.5 h-3.5 text-[#3cac59]" />
                                <span>Ver Video</span>
                              </a>
                            )}
                          </div>
                        )}

                        {attachments.length > 0 && (
                          <div className="space-y-1.5">
                            {attachments.map((file: any, idx: number) => {
                              const fileUrl = getMediaUrl(file);
                              if (!fileUrl) return null;
                              const fileName =
                                (typeof file === 'object' && (file.filename || file.alt)) ||
                                `Documento adjunto ${idx + 1}`;
                              return (
                                <a
                                  key={`att-${item.id}-${idx}`}
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#f9f9f9] hover:bg-[#f0f7fc] border border-slate-200/70 hover:border-[#1b87c7]/40 text-xs font-semibold text-[#4d4e4f] hover:text-[#1b87c7] transition-all group"
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-3.5 h-3.5 text-[#1b87c7] shrink-0" />
                                    <span className="truncate">{fileName}</span>
                                  </span>
                                  <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1b87c7] shrink-0" />
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );

      case 'webinars':
        return (
          <section key="webinars" id="webinars" className="scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 mb-1">
                  <Video className="w-4 h-4" />
                  <span>Capacitaciones en Video & On-Demand</span>
                </div>
                <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold ${headingTextClass} tracking-tight`}>
                  Webinars Exclusivos
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">
                  Hacé clic en cualquier webinar para verlo completo y descubrir sugerencias
                </span>
                {canManageTradePortal && (
                  <button
                    type="button"
                    onClick={() => setGestorModalKind('webinar')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo</span>
                  </button>
                )}
              </div>
            </div>

            {webinarItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm font-semibold text-[#4d4e4f]">
                  Aún no hay webinars publicados.
                </p>
              </div>
            ) : (
              (() => {
                const count = webinarItems.length;
                const displayedWebinars =
                  count >= 6
                    ? webinarItems.slice(0, 6)
                    : count >= 4
                      ? webinarItems.slice(0, 4)
                      : webinarItems;

                const gridClass =
                  displayedWebinars.length >= 6 || displayedWebinars.length === 3
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    : displayedWebinars.length === 4 || displayedWebinars.length === 2
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1';

                return (
                  <div className={`grid ${gridClass} gap-6`}>
                    {displayedWebinars.map((w) => {
                      const coverSrc = getMediaUrl(w.coverImage);
                      const repLabel =
                        typeof w.representation === 'object' && w.representation !== null
                          ? `${w.representation.title} (${w.representation.brand})`
                          : null;

                      return (
                        <Link
                          key={`webinar-card-${w.id}`}
                          href={`/comunidad/dashboard/webinars/${w.id}`}
                          className={`group h-full rounded-3xl overflow-hidden flex flex-col justify-between transition-all ${cardSurfaceClass}`}
                        >
                          <div>
                            <div className="relative h-44 bg-gradient-to-br from-[#113d5b] via-[#1b87c7] to-[#4d4e4f] overflow-hidden flex items-center justify-center">
                              {coverSrc ? (
                                <img
                                  src={coverSrc}
                                  alt={w.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <Video className="w-12 h-12 text-white/35" />
                              )}
                              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-white/95 text-[#1b87c7] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                  <PlayCircle className="w-7 h-7" />
                                </div>
                              </div>
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white text-[#4d4e4f] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                                {w.modality === 'on_demand' ? 'On-Demand' : 'Webinar en Vivo'}
                              </span>
                            </div>

                            <div className="p-5">
                              {repLabel && (
                                <span className="text-[11px] font-semibold text-[#1b87c7] flex items-center gap-1 mb-1">
                                  <Building2 className="w-3 h-3" />
                                  {repLabel}
                                </span>
                              )}
                              <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] transition-colors leading-snug mb-2 line-clamp-2">
                                {w.title}
                              </h3>
                              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                                {w.description}
                              </p>
                            </div>
                          </div>

                          <div className="px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1b87c7]">
                            <span className="text-slate-400 font-medium truncate">
                              {w.speaker || w.locationOrPlatform || 'Promovêre Trade'}
                            </span>
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <span>Ver Webinar</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </section>
        );

      case 'blog':
        if (featuredBlogPosts.length === 0) {
          return null;
        }
        return (
          <section
            key="blog"
            id="herramientas-importantes"
            className="scroll-mt-24"
          >
            <div id="novedades" className="scroll-mt-24" />
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-1">
                  <BookOpen className="w-4 h-4 text-[#4d4e4f]" />
                  <span>Promo News · Notas Destacadas</span>
                </div>
                <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold ${headingTextClass} tracking-tight`}>
                  Novedades y Guías del Blog
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {featuredBlogPosts.length}{' '}
                {featuredBlogPosts.length === 1 ? 'nota destacada' : 'notas destacadas'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBlogPosts.map((post) => {
                const coverSrc = getMediaUrl(post.coverImage);
                const articleHref = `/blog/${post.slug || post.id}`;

                return (
                  <article
                    key={`blog-${post.id}`}
                    className={`rounded-3xl overflow-hidden flex flex-col justify-between transition-all ${cardSurfaceClass}`}
                  >
                    <div>
                      {coverSrc ? (
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={coverSrc}
                            alt={post.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-center"
                          />
                        </div>
                      ) : null}
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wide">
                            {normalizeBlogCategory(post.category)}
                          </span>
                          {post.publishedDate ? (
                            <span className="text-[11px] text-slate-400 font-medium">
                              {formatDateAR(post.publishedDate)}
                            </span>
                          ) : null}
                        </div>

                        {post.brand ? (
                          <p className="text-[11px] font-semibold text-[#1b87c7] flex items-center gap-1 mb-1">
                            <Building2 className="w-3 h-3 text-[#4d4e4f]" />
                            <span>{post.brand}</span>
                          </p>
                        ) : null}

                        <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug mb-2">
                          {post.title}
                        </h3>
                        {post.excerpt ? (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {post.excerpt}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <a
                        href={articleHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:underline no-underline"
                      >
                        <span>Leer nota completa</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {inIframe && (
        <CommunityLivePreviewSubscriber
          initialSettings={settings || {}}
          onSettingsChange={setLiveSettings}
        />
      )}

      {/* 0. AVISO URGENTE / CINTILLO SUPERIOR */}
      {alertBanner?.enabled && alertBanner?.message && (
        <div
          className={`rounded-2xl ${alertBgClass} ${alertTextClass} px-5 py-3.5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm font-semibold leading-snug">{alertBanner.message}</p>
          </div>
          {alertBanner.ctaUrl && (
            <a
              href={alertBanner.ctaUrl}
              target={alertBanner.ctaUrl.startsWith('http') ? '_blank' : undefined}
              rel={alertBanner.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#1b87c7] font-bold text-xs hover:bg-[#f9f9f9] transition-colors shrink-0"
            >
              <span>{alertBanner.ctaLabel || 'Ver más'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* 1. CABECERA LIMPIA Y COMPACTA: Saludo + Insignias SVG + Agencia + Puntos + Botón "Hacer encuestas" (con estilos de diseño desde CommunitySettings) */}
      <header
        className={`rounded-3xl ${welcomeBgClass} px-5 py-5 sm:px-7 sm:py-6 shadow-sm border border-white/15`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 text-left">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {welcome?.badge ? (
                <span
                  className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 ${welcomeTextClass}`}
                >
                  {welcome.badge}
                </span>
              ) : null}
              {canManageTradePortal && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#3cac59] text-white shadow-xs">
                  <Shield className="w-3 h-3" />
                  <span>Modo Gestor Portal Trade</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-start gap-2.5 sm:gap-3 w-full text-left">
              <h1
                suppressHydrationWarning
                className={`font-baloo text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-left ${welcomeTitleClass}`}
              >
                {`Hola, ${userName}`}
              </h1>

              {/* SVGs oficiales de insignias desbloqueadas junto al saludo */}
              {(userBadges.length > 0 || earnedCertifications.length > 0) && (
                <div
                  className="inline-flex flex-wrap items-center gap-1.5"
                  aria-label="Insignias obtenidas"
                >
                  {userBadges.map((b) => {
                    const catalogItem = scoringRules?.badgesCatalog?.find((c) => c.key === b);
                    const label =
                      (b === 'amante_encuestas' && scoringRules?.pollBadgeName) ||
                      catalogItem?.label ||
                      BADGE_LABELS[b] ||
                      b;
                    const imgSrc = catalogItem?.imageUrl || getBadgeSvgPath(b);
                    return (
                      <span
                        key={`hdr-badge-${b}`}
                        title={label}
                        aria-label={label}
                        className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full bg-white border border-white/40 p-1 shadow-xs shrink-0"
                      >
                        <img
                          src={imgSrc}
                          alt={label}
                          onError={(e) => {
                            const fallback = getBadgeSvgPath(b);
                            if (e.currentTarget.src !== fallback && !e.currentTarget.dataset.fbApplied) {
                              e.currentTarget.dataset.fbApplied = '1';
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="w-7 h-7 md:w-8 md:h-8 object-contain"
                        />
                      </span>
                    );
                  })}
                  {earnedCertifications.map((cert) => {
                    const catalogItem = scoringRules?.badgesCatalog?.find((c) => c.key === cert.key);
                    const imgSrc = catalogItem?.imageUrl || getBadgeSvgPath(cert.key);
                    return (
                      <span
                        key={`hdr-cert-${cert.key}`}
                        title={cert.label}
                        aria-label={cert.label}
                        className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full bg-white border border-white/40 p-1 shadow-xs shrink-0"
                      >
                        <img
                          src={imgSrc}
                          alt={cert.label}
                          onError={(e) => {
                            const fallback = getBadgeSvgPath(cert.key);
                            if (e.currentTarget.src !== fallback && !e.currentTarget.dataset.fbApplied) {
                              e.currentTarget.dataset.fbApplied = '1';
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="w-7 h-7 md:w-8 md:h-8 object-contain"
                        />
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            {userAgencyName ? (
              <p className={`text-xs sm:text-sm font-semibold mt-0.5 truncate opacity-90 ${welcomeTextClass}`}>
                {userAgencyName}
              </p>
            ) : null}
            {welcome?.subtitle ? (
              <p className={`text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed opacity-85 ${welcomeTextClass}`}>
                {welcome.subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-start lg:justify-end gap-2.5 sm:gap-3 w-full lg:w-auto">
            {/* Puntos acumulados (diferenciado para rol Gestor: material subido / gestión) */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/95 border border-white/40 text-[#4d4e4f] shadow-2xs"
              title={
                userRole === 'gestor'
                  ? 'Puntos acumulados por carga y gestión de material en el Portal Trade'
                  : 'Puntos acumulados en Comunidad Promovêre'
              }
            >
              <Award className="w-4 h-4 text-[#1b87c7] shrink-0" />
              <span className="font-baloo text-base font-extrabold leading-none">
                {scoringPoints}{' '}
                <span className="text-xs font-bold text-[#4d4e4f]/70">
                  {userRole === 'gestor' ? 'pts gestión' : 'pts'}
                </span>
              </span>
            </div>

            {/* Botón único de acceso a Encuestas Rápidas Encadenadas (exclusivo minorista/mayorista; oculto para rol Gestor) */}
            {userRole !== 'gestor' && (
              <button
                type="button"
                onClick={() => setPollsModalOpen(true)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ${accentBtnClass} text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer`}
              >
                <BarChart3 className="w-4 h-4 text-white" />
                <span>
                  Hacer encuestas{pendingPollsCount > 0 ? ` (${pendingPollsCount})` : ''}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* PANEL DE 6 ACCESOS DIRECTOS DE GESTIÓN (CARGA RÁPIDA · +5 PTS POR CARGA) */}
        {canManageTradePortal && (
          <div className="mt-5 pt-4 border-t border-white/20">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className={`text-[11px] font-bold uppercase tracking-wider opacity-90 ${welcomeTextClass}`}>
                Accesos Directos de Gestión · Carga Rápida
              </span>
              {userRole === 'gestor' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 text-[#266f39] text-[11px] font-extrabold shadow-2xs">
                  +5 pts por cada carga
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {[
                { kind: 'event' as GestorModalKind, label: 'Nuevo Evento', icon: Calendar },
                { kind: 'promotion' as GestorModalKind, label: 'Nueva Promoción', icon: Tag },
                { kind: 'promo_select' as GestorModalKind, label: 'Nuevo Promo Select', icon: Store },
                { kind: 'training' as GestorModalKind, label: 'Nueva Cápsula', icon: GraduationCap },
                { kind: 'webinar' as GestorModalKind, label: 'Nuevo Webinar', icon: Video },
                { kind: 'poll' as GestorModalKind, label: 'Nueva Encuesta', icon: BarChart3 },
              ].map((shortcut) => {
                const IconComp = shortcut.icon;
                return (
                  <button
                    key={shortcut.kind}
                    type="button"
                    onClick={() => setGestorModalKind(shortcut.kind)}
                    className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl bg-white/95 hover:bg-white text-[#4d4e4f] hover:text-[#1b87c7] border border-white/40 shadow-2xs transition-all text-xs font-bold cursor-pointer"
                  >
                    <IconComp className="w-4 h-4 text-[#3cac59] shrink-0" />
                    <span className="truncate">{shortcut.label}</span>
                  </button>
                );
              })}

              {/* Accesos directos a los 2 flujos de invitación / referidos */}
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('invitar-influencer-prensa')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  window.setTimeout(() => {
                    document.getElementById('gestor-ref-name')?.focus();
                  }, 450);
                }}
                className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl bg-white/95 hover:bg-white text-[#4d4e4f] hover:text-[#1b87c7] border border-white/40 shadow-2xs transition-all text-xs font-bold cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#1b87c7] shrink-0" />
                <span className="truncate">Invitar Influencer / Prensa</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('invitar-whatsapp-trade')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  window.setTimeout(() => {
                    document.getElementById('gestor-wa-name')?.focus();
                  }, 450);
                }}
                className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl bg-white/95 hover:bg-white text-[#4d4e4f] hover:text-[#1b87c7] border border-white/40 shadow-2xs transition-all text-xs font-bold cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#3cac59] shrink-0" />
                <span className="truncate">Invitar a WhatsApp Trade</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. BUSCADOR + HERRAMIENTAS INTELIGENTES (1° lugar) Y HERRAMIENTAS ESENCIALES (2° lugar) */}
      {(() => {
        const configuredTools = Array.isArray(activeSettings?.dashboardToolsCards)
          ? activeSettings.dashboardToolsCards.filter(
            (t) => t && t.isActive !== false && t.title && t.href !== '#herramientas'
          )
          : [];
        const resolvedToolsSource =
          configuredTools.length > 0 ? configuredTools : DEFAULT_DASHBOARD_TOOLS_CARDS;

        const smartTools = resolvedToolsSource.map((t, idx) => ({
          id: ('id' in t && t.id) || `tool-card-${idx}`,
          title: t.title || 'Herramienta Inteligente',
          badge: t.badge || 'Herramienta Inteligente',
          description: t.description || '',
          ctaLabel: t.ctaLabel || 'Abrir herramienta',
          href: t.href || '#herramientas',
          keywords: `${t.title || ''} ${t.badge || ''} ${t.description || ''}`.toLowerCase(),
        }));

        const essentialSectionCfg = activeSettings?.essentialToolsSection;
        const showEssentialSection = essentialSectionCfg?.enabled !== false;
        const essentialSectionTitle =
          (essentialSectionCfg?.title && essentialSectionCfg.title.trim()) ||
          'Herramientas Esenciales';
        const essentialSectionSubtitle =
          (essentialSectionCfg?.subtitle && essentialSectionCfg.subtitle.trim()) ||
          'Accesos directos a utilidades externas clave para tu operación diaria.';

        const configuredEssentials = Array.isArray(essentialSectionCfg?.items)
          ? essentialSectionCfg.items.filter(
            (item) => item && item.isActive !== false && item.title && item.url
          )
          : [];
        const resolvedEssentialsSource =
          configuredEssentials.length > 0 ? configuredEssentials : DEFAULT_ESSENTIAL_TOOLS;

        const essentialTools = resolvedEssentialsSource.map((item, idx) => ({
          id: ('id' in item && item.id) || `essential-tool-${idx}`,
          title: item.title,
          badge: item.badge || 'Consulta Externa',
          description: item.description || '',
          ctaLabel: item.ctaLabel || 'Abrir enlace externo',
          url: item.url,
          keywords: `${item.title || ''} ${item.badge || ''} ${item.description || ''} ${item.url || ''}`.toLowerCase(),
        }));

        const q = aiSearchQuery.trim().toLowerCase();
        const filteredSmartTools = q
          ? smartTools.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q) ||
              t.keywords.includes(q)
          )
          : smartTools;

        const filteredEssentialTools = q
          ? essentialTools.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q) ||
              t.keywords.includes(q)
          )
          : essentialTools;

        const matchingGuides = q
          ? featuredBlogPosts.filter(
            (g) =>
              g.title.toLowerCase().includes(q) ||
              (g.excerpt || '').toLowerCase().includes(q) ||
              (g.brand || '').toLowerCase().includes(q) ||
              (g.category || '').toLowerCase().includes(q)
          )
          : [];

        const trackEssentialClick = (toolTitle: string, toolUrl: string) => {
          try {
            void fetch('/api/analytics/event', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              keepalive: true,
              body: JSON.stringify({
                eventType: 'click',
                path: '/comunidad/dashboard',
                section: 'herramientas_esenciales',
                label: `essential_tool:${toolTitle}`,
                metadata: { url: toolUrl },
              }),
            });
          } catch {
            // No bloquear la apertura de la pestaña externa
          }
        };

        return (
          <div className="space-y-8">
            {/* BLOQUE 1: Herramientas Inteligentes + Buscador */}
            <section id="herramientas" className="space-y-4 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className={`font-baloo text-xl sm:text-2xl font-extrabold tracking-tight ${headingTextClass}`}>
                    Herramientas Inteligentes
                  </h2>
                  <p className="text-xs text-[#4d4e4f]/70">
                    Creá itinerarios, copies para redes y placas comerciales directo dentro de Promovêre.
                  </p>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={aiSearchQuery}
                    onChange={(e) => setAiSearchQuery(e.target.value)}
                    placeholder="Buscar herramienta inteligente, esencial o guía..."
                    className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none text-[#4d4e4f]"
                  />
                  {aiSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setAiSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#4d4e4f] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {filteredSmartTools.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {filteredSmartTools.map((tool) => {
                    const isExternal = tool.href.startsWith('http');
                    return (
                      <Link
                        key={tool.id}
                        href={tool.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className={`group rounded-2xl p-5 transition-all flex flex-col justify-between gap-4 no-underline ${cardSurfaceClass}`}
                      >
                        <div className="space-y-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[11px] font-bold">
                            <Sparkles className="w-3 h-3 text-[#4d4e4f]" />
                            <span>{tool.badge}</span>
                          </span>
                          <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug">
                            {tool.title}
                          </h3>
                          {tool.description ? (
                            <p className="text-xs text-[#4d4e4f]/75 leading-relaxed">
                              {tool.description}
                            </p>
                          ) : null}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7]">
                          <span>{tool.ctaLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : !q || filteredEssentialTools.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-6 text-center text-xs text-[#4d4e4f]/70">
                  No encontramos herramientas que coincidan con &ldquo;{aiSearchQuery}&rdquo;.
                </div>
              ) : null}
            </section>

            {/* BLOQUE 2: Herramientas Esenciales (inmediatamente después de Herramientas Inteligentes) */}
            {showEssentialSection && filteredEssentialTools.length > 0 ? (
              <section id="herramientas-esenciales" className="space-y-4 scroll-mt-24">
                <div>
                  <h2 className={`font-baloo text-xl sm:text-2xl font-extrabold tracking-tight ${headingTextClass}`}>
                    {essentialSectionTitle}
                  </h2>
                  <p className="text-xs text-[#4d4e4f]/70">
                    {essentialSectionSubtitle}
                  </p>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    filteredEssentialTools.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
                  } gap-4`}
                >
                  {filteredEssentialTools.map((tool) => (
                    <a
                      key={tool.id}
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEssentialClick(tool.title, tool.url)}
                      className={`group rounded-2xl p-5 transition-all flex flex-col justify-between gap-4 no-underline ${cardSurfaceClass}`}
                    >
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[11px] font-bold">
                          <Globe className="w-3 h-3 text-[#4d4e4f]" />
                          <span>{tool.badge}</span>
                        </span>
                        <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-snug">
                          {tool.title}
                        </h3>
                        {tool.description ? (
                          <p className="text-xs text-[#4d4e4f]/75 leading-relaxed">
                            {tool.description}
                          </p>
                        ) : null}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7]">
                        <span>{tool.ctaLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            {matchingGuides.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/70">
                  Notas del Blog relacionadas ({matchingGuides.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchingGuides.slice(0, 4).map((guide) => (
                    <a
                      key={String(guide.id)}
                      href={`/blog/${guide.slug || guide.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-left rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xs p-3.5 transition-all no-underline flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#4d4e4f]">{guide.title}</div>
                        {guide.excerpt && (
                          <div className="text-xs text-[#4d4e4f]/70 line-clamp-1 mt-0.5">
                            {guide.excerpt}
                          </div>
                        )}
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#1b87c7] shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ESPACIO PUBLICITARIO 1 (SUPERIOR — Distribuidores Oficiales: oculto en vista de gestores) */}
      {!canManageTradePortal && (
        <CommunityAdBannerSlot blocks={activeSettings?.adBannerTop} excludeInfluencerBanner />
      )}

      {/* 3. PROMOCIONES Y EVENTOS */}
      {renderSection('promociones')}
      {renderSection('eventos')}

      {/* 4. VIDRIERA PROMO SELECT */}
      <PromoSelectShowcase
        promoSelectLinks={promoSelectLinks}
        canSubmitPromoSelect={canSubmitPromoSelect}
        userRole={userRole}
        representations={representations.map((r) => ({
          id: r.id,
          label: r.brand || r.title,
        }))}
        onQuickCreate={canManageTradePortal ? () => setGestorModalKind('promo_select') : undefined}
      />

      {/* ESPACIO PUBLICITARIO 2 (INTERMEDIO — Coris y Arajet como banners externos en pestaña nueva; el banner de Influencer/Prensa se movió a Comunidad abierta) */}
      {externalBannerPartners.length > 0 && (
        <section
          aria-label="Alianzas destacadas: Coris y Arajet"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {externalBannerPartners.map((partner) => {
            const targetUrl = resolveExternalPartnerBannerUrl(partner);
            const isCoris = normDestText(partner.slug).includes('coris') || normDestText(partner.name).includes('coris');
            return (
              <a
                key={`ext-banner-${partner.slug}`}
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative overflow-hidden rounded-3xl p-5 sm:p-6 flex items-center justify-between gap-4 border transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 no-underline ${
                  isCoris
                    ? 'bg-gradient-to-r from-[#4d4e4f] to-[#1b87c7] text-white border-[#1b87c7]/30'
                    : 'bg-gradient-to-r from-[#113d5b] to-[#1b87c7] text-white border-[#1b87c7]/30'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-16 rounded-2xl bg-white p-2 flex items-center justify-center shrink-0 shadow-xs">
                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={partner.name}
                        loading="lazy"
                        className="max-h-12 max-w-full w-auto object-contain"
                      />
                    ) : (
                      <span className="font-baloo text-lg font-black text-[#4d4e4f]">
                        {partner.initials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider mb-1">
                      {partner.category || 'Alianza Estratégica'}
                    </span>
                    <h3 className="font-baloo text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                      {partner.name}
                    </h3>
                    {partner.description ? (
                      <p className="text-xs text-white/85 line-clamp-2 mt-0.5">
                        {partner.description}
                      </p>
                    ) : null}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white text-[#4d4e4f] text-xs font-bold shrink-0 group-hover:bg-[#f9f9f9] transition-colors">
                  <span>Abrir</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1b87c7]" />
                </span>
              </a>
            );
          })}
        </section>
      )}

      {canManageTradePortal ? (
        <GestorInfluencerBanner gestorName={userName} />
      ) : (
        <CommunityAdBannerSlot blocks={activeSettings?.adBannerMiddle} excludeInfluencerBanner />
      )}

      {/* 5. CATÁLOGO DE MARCAS / REPRESENTACIONES (sin íconos verdes, tags en blanco) */}
      {renderSection('representaciones')}

      {/* 6. MIS CONTRATOS (EXCLUSIVO ROL MAYORISTA / ADMIN) */}
      {isMayoristaOrAdmin && (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#f9f9f9] border border-slate-200 text-[#4d4e4f] flex items-center justify-center shrink-0">
              <FileSignature className="w-6 h-6 text-[#4d4e4f]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]">
                <Lock className="w-3 h-3 text-[#4d4e4f]" />
                <span>Exclusivo Operadores Mayoristas</span>
              </div>
              <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight">
                Mis Contratos y Acuerdos Comerciales
              </h2>
              <p className="text-xs sm:text-sm text-[#4d4e4f]/75 mt-0.5">
                Consultá la vigencia, condiciones operativas y PDFs de tus acuerdos asignados ({contractsCount}{' '}
                {contractsCount === 1 ? 'registro' : 'registros'}) o solicitá una actualización a tu ejecutivo.
              </p>
            </div>
          </div>

          <Link
            href="/comunidad/dashboard/contratos"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold shadow-sm no-underline transition-colors"
          >
            <FileText className="w-4 h-4 text-white" />
            <span>Ver Mis Contratos</span>
          </Link>
        </div>
      )}

      {/* 6B. CAPACITACIONES EN CÁPSULAS (~5 MIN) + MINI-TEST + INSIGNIAS */}
      <CommunityTrainingsSection
        trainings={trainings}
        initialProgress={trainingProgress}
        capsulePoints={scoringRules?.capsuleWatchPoints ?? 10}
        passPercent={scoringRules?.trainingPassPercent ?? 75}
        onPointsOrCertUpdated={({ totalPoints, earnedCertifications: nextCerts }) => {
          if (typeof totalPoints === 'number') setScoringPoints(totalPoints);
          if (Array.isArray(nextCerts)) setEarnedCertifications(nextCerts);
        }}
        onQuickCreate={canManageTradePortal ? () => setGestorModalKind('training') : undefined}
      />

      {/* 7. WEBINARS Y GUÍAS */}
      {renderSection('webinars')}
      {renderSection('blog')}

      {/* MODAL ÚNICO DE ENCUESTAS ENCADENADAS (Abierto exclusivamente desde "Hacer encuestas") */}
      <CommunityPollsModal
        open={pollsModalOpen}
        onClose={() => setPollsModalOpen(false)}
        polls={activePolls}
        completedPollsCount={completedPollsCount}
        currentTotalPoints={scoringPoints}
        pollBadgeThreshold={scoringRules?.pollBadgeThreshold ?? 5}
        pollBadgeName={scoringRules?.pollBadgeName || 'Amante de las Encuestas'}
        onPointsUpdated={(newTotal) => setScoringPoints(newTotal)}
        onBadgesUpdated={(nextBadges) => setUserBadges(nextBadges)}
        onPendingCountChange={(nextPending) => setPendingPollsCount(nextPending)}
      />

      {/* ESPACIO PUBLICITARIO 3 (INFERIOR) + CANAL DE WHATSAPP TRADE (En vista de gestores: Banner 2 con formulario + modal editable) */}
      {canManageTradePortal ? (
        <GestorWhatsAppInviteBanner
          gestorName={userName}
          whatsappChannelUrl={
            whatsapp?.whatsappUrl || 'https://chat.whatsapp.com/ISsIz0DNEFrEfnDwA3JLiR'
          }
          bgClass={whatsappBgClass}
          textClass={whatsappTextClass}
        />
      ) : (
        <>
          <CommunityAdBannerSlot blocks={activeSettings?.adBannerBottom} excludeInfluencerBanner />

          {/* CANAL DE WHATSAPP TRADE */}
          {whatsapp?.enabled !== false && whatsapp?.whatsappUrl && (
            <section
              className={`relative overflow-hidden rounded-3xl ${whatsappBgClass} ${whatsappTextClass} p-7 sm:p-9 shadow-xl`}
            >
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold uppercase tracking-wider mb-3">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Canal Directo Trade</span>
                  </div>
                  <h2
                    className={`font-baloo text-2xl sm:text-3xl font-extrabold mb-2 leading-tight ${whatsappTextClass}`}
                  >
                    {whatsapp.title || 'Sumate al Canal Oficial de WhatsApp Trade'}
                  </h2>
                  <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                    {whatsapp.description ||
                      'Recibí alertas instantáneas de promociones, cupos de Fam Tours, lanzamientos hoteleros y novedades comerciales directo en tu teléfono.'}
                  </p>
                </div>

                <a
                  href={whatsapp.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#266f39] font-bold text-sm shadow-lg hover:bg-[#f9f9f9] hover:scale-105 active:scale-95 transition-all shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{whatsapp.buttonLabel || 'Unirme por WhatsApp'}</span>
                </a>
              </div>
            </section>
          )}
        </>
      )}
      {/* MODAL RESPONSIVE DE CREACIÓN RÁPIDA (SOLO ROL GESTOR / ADMIN / PM) */}
      {canManageTradePortal && (
        <GestorQuickCreateModal
          kind={gestorModalKind}
          onClose={() => setGestorModalKind(null)}
          representations={representations.map((r) => ({
            id: r.id,
            label: r.brand || r.title,
          }))}
          onPointsUpdated={(newTotal) => setScoringPoints(newTotal)}
        />
      )}
    </div>
  );
}
