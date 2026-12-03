import { getMediaUrl } from '@/lib/media';

export type BlogBrandColor = 'azul' | 'verde' | 'grisOscuro';
export type BlogHeaderBackground = 'grisOscuro' | 'azul' | 'verde' | 'blancoHumo';
export type BlogHeaderTitleColor = 'blanco' | 'blancoHumo' | 'grisOscuro' | 'azul' | 'verde';
export type BlogBadgeStyle = 'soft' | 'solid' | 'outline';
export type BlogCardBorderStyle = 'subtle' | 'accent' | 'elevated';

export type BlogBannerPlacement = 'ambos' | 'prensa' | 'contenidos';

export interface BlogBannerItem {
  id?: string | null;
  enabled?: boolean | null;
  placement?: BlogBannerPlacement | string | null;
  order?: number | null;
  title?: string | null;
  image?: unknown;
  imageUrl?: string | null;
  mobileImage?: unknown;
  mobileImageUrl?: string | null;
  href?: string | null;
}

export interface ResolvedBlogBanner {
  id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl: string;
  hasDedicatedMobileImage: boolean;
  href: string | null;
  placement: BlogBannerPlacement;
}

export interface PromoNewsFeaturedBannerInput {
  enabled?: boolean | null;
  title?: string | null;
  image?: unknown;
  mobileImage?: unknown;
  imageUrl?: string | null;
  mobileImageUrl?: string | null;
  href?: string | null;
}

export interface EditorialSectionConfigInput {
  badge?: string | null;
  title?: string | null;
  subtitle?: string | null;
  showDate?: boolean | null;
  showOutletBadge?: boolean | null;
}

export interface ResolvedEditorialSectionConfig {
  badge: string;
  title: string;
  subtitle: string;
  showDate: boolean;
  showOutletBadge: boolean;
}

export interface ResolvedSectionHeaderConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  align: 'left' | 'center';
  theme: 'light' | 'dark';
  bgColor: string;
  bgImageUrl: string;
  overlayOpacity: number;
  overlayColor: string;
}

export interface BlogSettingsData {
  blogEyebrow?: string | null;
  blogTitle?: string | null;
  blogSubtitle?: string | null;
  blogHeaderAlign?: 'left' | 'center' | string | null;
  blogHeaderTheme?: 'light' | 'dark' | string | null;
  blogHeaderBgColor?: string | null;
  blogHeaderBgImage?: unknown;
  blogHeaderOverlayOpacity?: number | null;
  blogHeaderOverlayColor?: string | null;
  headerBackground?: BlogHeaderBackground | string | null;
  headerTitleColor?: BlogHeaderTitleColor | string | null;
  showDate?: boolean | null;
  showReadingTime?: boolean | null;
  showBrandFilter?: boolean | null;
  showSearch?: boolean | null;
  showCategory?: boolean | null;
  showBrand?: boolean | null;
  pressEyebrow?: string | null;
  pressTitle?: string | null;
  pressSubtitle?: string | null;
  pressHeaderAlign?: 'left' | 'center' | string | null;
  pressHeaderTheme?: 'light' | 'dark' | string | null;
  pressHeaderBgColor?: string | null;
  pressHeaderBgImage?: unknown;
  pressHeaderOverlayOpacity?: number | null;
  pressHeaderOverlayColor?: string | null;
  pressShowSearch?: boolean | null;
  pressShowMediaFilter?: boolean | null;
  pressShowDates?: boolean | null;
  pressBadgeColor?: string | null;
  pressExternalCtaLabel?: string | null;
  contentsEyebrow?: string | null;
  contentsTitle?: string | null;
  contentsSubtitle?: string | null;
  contentsHeaderAlign?: 'left' | 'center' | string | null;
  contentsHeaderTheme?: 'light' | 'dark' | string | null;
  contentsHeaderBgColor?: string | null;
  contentsHeaderBgImage?: unknown;
  contentsHeaderOverlayOpacity?: number | null;
  contentsHeaderOverlayColor?: string | null;
  contentsShowDates?: boolean | null;
  contentsShowOutletBadge?: boolean | null;
  pressConfig?: EditorialSectionConfigInput | null;
  contentsConfig?: EditorialSectionConfigInput | null;
  categoryColor?: BlogBrandColor | string | null;
  tagColor?: BlogBrandColor | string | null;
  badgeStyle?: BlogBadgeStyle | string | null;
  accentColor?: BlogBrandColor | string | null;
  cardBorderStyle?: BlogCardBorderStyle | string | null;
  promoNewsBanner1?: PromoNewsFeaturedBannerInput | null;
  promoNewsBanner2?: PromoNewsFeaturedBannerInput | null;
  showBannerBeforePagination?: boolean | null;
  prensaBanners?: BlogBannerItem[] | null;
  contenidosBanners?: BlogBannerItem[] | null;
  banners?: BlogBannerItem[] | null;
}

export interface ResolvedBlogSettings {
  blogTitle: string;
  blogSubtitle: string;
  blogHeader: ResolvedSectionHeaderConfig;
  pressHeader: ResolvedSectionHeaderConfig;
  contentsHeader: ResolvedSectionHeaderConfig;
  isLightHeader: boolean;
  headerBgClass: string;
  headerTitleClass: string;
  headerSubtitleClass: string;
  headerMetaTextClass: string;
  showDate: boolean;
  showReadingTime: boolean;
  showBrandFilter: boolean;
  showSearch: boolean;
  showCategory: boolean;
  showBrand: boolean;
  pressShowSearch: boolean;
  pressShowMediaFilter: boolean;
  pressShowDates: boolean;
  pressBadgeColor: string;
  pressExternalCtaLabel: string;
  pressConfig: ResolvedEditorialSectionConfig;
  contentsConfig: ResolvedEditorialSectionConfig;
  categoryHeaderBadgeClass: string;
  categoryListBadgeClass: string;
  tagHeaderBadgeClass: string;
  tagListBadgeClass: string;
  tagTextClass: string;
  accentTextClass: string;
  accentHoverTextClass: string;
  accentActivePageClass: string;
  accentPageHoverClass: string;
  accentButtonClass: string;
  articleCardClass: string;
  listCardBorderClass: string;
  promoNewsBanner1: ResolvedBlogBanner | null;
  promoNewsBanner2: ResolvedBlogBanner | null;
  showBannerBeforePagination: boolean;
  prensaBanners: ResolvedBlogBanner[];
  contenidosBanners: ResolvedBlogBanner[];
  banners: ResolvedBlogBanner[];
}

const DEFAULT_TITLE = 'Promo News';
const DEFAULT_SUBTITLE =
  'Novedades oficiales de Promovêre, lanzamientos, destinos y cadenas hoteleras representadas en América Latina.';

function normalizeBrandColor(val: unknown, fallback: BlogBrandColor): BlogBrandColor {
  if (val === 'azul' || val === 'verde' || val === 'grisOscuro') return val;
  return fallback;
}

function normalizeHeaderBg(val: unknown): BlogHeaderBackground {
  if (val === 'grisOscuro' || val === 'azul' || val === 'verde' || val === 'blancoHumo') {
    return val;
  }
  return 'grisOscuro';
}

function normalizeHeaderTitleColor(
  val: unknown,
  isLightHeader: boolean
): BlogHeaderTitleColor {
  if (
    val === 'blanco' ||
    val === 'blancoHumo' ||
    val === 'grisOscuro' ||
    val === 'azul' ||
    val === 'verde'
  ) {
    // Evitar texto blanco ilegible sobre fondo blancoHumo si no se cambió explícitamente
    if (isLightHeader && (val === 'blanco' || val === 'blancoHumo')) {
      return 'grisOscuro';
    }
    return val;
  }
  return isLightHeader ? 'grisOscuro' : 'blanco';
}

function normalizeBadgeStyle(val: unknown): BlogBadgeStyle {
  if (val === 'soft' || val === 'solid' || val === 'outline') return val;
  return 'soft';
}

function normalizeCardBorderStyle(val: unknown): BlogCardBorderStyle {
  if (val === 'subtle' || val === 'accent' || val === 'elevated') return val;
  return 'subtle';
}

function buildBadgeClasses(
  color: BlogBrandColor,
  style: BlogBadgeStyle,
  onDarkHeader: boolean
): string {
  if (style === 'solid') {
    if (color === 'verde') return 'bg-[#3cac59] border-[#3cac59] text-white';
    if (color === 'grisOscuro') return 'bg-[#4d4e4f] border-[#4d4e4f] text-white';
    return 'bg-[#1b87c7] border-[#1b87c7] text-white';
  }

  if (style === 'outline') {
    if (onDarkHeader) {
      if (color === 'verde') return 'bg-transparent border-[#3cac59] text-[#f9f9f9]';
      if (color === 'grisOscuro') return 'bg-transparent border-white/50 text-[#f9f9f9]';
      return 'bg-transparent border-[#1b87c7] text-[#f9f9f9]';
    }
    if (color === 'verde') return 'bg-white/95 border-[#3cac59] text-[#3cac59]';
    if (color === 'grisOscuro') return 'bg-white/95 border-[#4d4e4f] text-[#4d4e4f]';
    return 'bg-white/95 border-[#1b87c7] text-[#1b87c7]';
  }

  // soft (default)
  if (onDarkHeader) {
    if (color === 'verde') return 'bg-[#3cac59]/25 border-[#3cac59]/50 text-[#f9f9f9]';
    if (color === 'grisOscuro') return 'bg-white/15 border-white/30 text-[#f9f9f9]';
    return 'bg-[#1b87c7]/25 border-[#1b87c7]/50 text-[#f9f9f9]';
  }

  if (color === 'verde') return 'bg-[#3cac59]/12 border-[#3cac59]/30 text-[#3cac59]';
  if (color === 'grisOscuro') return 'bg-[#4d4e4f]/10 border-[#4d4e4f]/25 text-[#4d4e4f]';
  return 'bg-[#1b87c7]/12 border-[#1b87c7]/30 text-[#1b87c7]';
}

function buildListOverlayBadgeClasses(color: BlogBrandColor, style: BlogBadgeStyle): string {
  if (style === 'solid') {
    if (color === 'verde') return 'bg-[#3cac59] border-[#3cac59] text-white';
    if (color === 'grisOscuro') return 'bg-[#4d4e4f] border-[#4d4e4f] text-white';
    return 'bg-[#1b87c7] border-[#1b87c7] text-white';
  }
  if (style === 'outline') {
    if (color === 'verde') return 'bg-white/95 border-[#3cac59] text-[#3cac59]';
    if (color === 'grisOscuro') return 'bg-white/95 border-[#4d4e4f] text-[#4d4e4f]';
    return 'bg-white/95 border-[#1b87c7] text-[#1b87c7]';
  }
  // soft on image overlay: legible white surface + brand text
  if (color === 'verde') return 'bg-white/95 border-[#3cac59]/30 text-[#3cac59]';
  if (color === 'grisOscuro') return 'bg-white/95 border-[#4d4e4f]/25 text-[#4d4e4f]';
  return 'bg-white/95 border-[#1b87c7]/30 text-[#1b87c7]';
}

export function resolveBlogSettings(raw?: BlogSettingsData | null): ResolvedBlogSettings {
  const headerBg = normalizeHeaderBg(raw?.headerBackground);
  const isLightHeader = headerBg === 'blancoHumo';
  const headerTitleColor = normalizeHeaderTitleColor(raw?.headerTitleColor, isLightHeader);
  const categoryColor = normalizeBrandColor(raw?.categoryColor, 'azul');
  const tagColor = normalizeBrandColor(raw?.tagColor, 'verde');
  const badgeStyle = normalizeBadgeStyle(raw?.badgeStyle);
  const accentColor = normalizeBrandColor(raw?.accentColor, 'azul');
  const cardBorderStyle = normalizeCardBorderStyle(raw?.cardBorderStyle);

  const headerBgMap: Record<BlogHeaderBackground, string> = {
    grisOscuro: 'bg-[#4d4e4f] text-white',
    azul: 'bg-[#1b87c7] text-white',
    verde: 'bg-[#3cac59] text-white',
    blancoHumo: 'bg-[#f9f9f9] text-[#4d4e4f] border-b border-gray-200',
  };

  const headerTitleMap: Record<BlogHeaderTitleColor, string> = {
    blanco: 'text-white',
    blancoHumo: 'text-[#f9f9f9]',
    grisOscuro: 'text-[#4d4e4f]',
    azul: 'text-[#1b87c7]',
    verde: 'text-[#3cac59]',
  };

  const tagTextMap: Record<BlogBrandColor, string> = {
    verde: 'text-[#3cac59]',
    azul: 'text-[#1b87c7]',
    grisOscuro: 'text-[#4d4e4f]',
  };

  const accentTextMap: Record<BlogBrandColor, string> = {
    azul: 'text-[#1b87c7]',
    verde: 'text-[#3cac59]',
    grisOscuro: 'text-[#4d4e4f]',
  };

  const accentHoverTextMap: Record<BlogBrandColor, string> = {
    azul: 'hover:text-[#1b87c7]',
    verde: 'hover:text-[#3cac59]',
    grisOscuro: 'hover:text-[#4d4e4f]',
  };

  const accentActivePageMap: Record<BlogBrandColor, string> = {
    azul: 'bg-[#1b87c7] text-white shadow-md shadow-[#1b87c7]/25',
    verde: 'bg-[#3cac59] text-white shadow-md shadow-[#3cac59]/25',
    grisOscuro: 'bg-[#4d4e4f] text-white shadow-md shadow-[#4d4e4f]/25',
  };

  const accentPageHoverMap: Record<BlogBrandColor, string> = {
    azul: 'hover:border-[#1b87c7] hover:text-[#1b87c7]',
    verde: 'hover:border-[#3cac59] hover:text-[#3cac59]',
    grisOscuro: 'hover:border-[#4d4e4f] hover:text-[#4d4e4f]',
  };

  const accentButtonMap: Record<BlogBrandColor, string> = {
    azul: 'bg-[#1b87c7] hover:bg-[#156d9f] text-white',
    verde: 'bg-[#3cac59] hover:bg-[#31904a] text-white',
    grisOscuro: 'bg-[#4d4e4f] hover:bg-[#38393a] text-white',
  };

  const accentBorderMap: Record<BlogBrandColor, string> = {
    azul: 'border-[#1b87c7]/45',
    verde: 'border-[#3cac59]/45',
    grisOscuro: 'border-[#4d4e4f]/40',
  };

  const articleCardClass =
    cardBorderStyle === 'accent'
      ? `bg-white rounded-3xl border-2 ${accentBorderMap[accentColor]} shadow-sm overflow-hidden`
      : cardBorderStyle === 'elevated'
      ? 'bg-white rounded-3xl border border-gray-200/70 shadow-xl shadow-[#4d4e4f]/10 overflow-hidden'
      : 'bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden';

  const listCardBorderClass =
    cardBorderStyle === 'accent'
      ? `border-2 ${accentBorderMap[accentColor]}`
      : cardBorderStyle === 'elevated'
      ? 'shadow-lg shadow-[#4d4e4f]/10'
      : '';

  const mapBannerList = (
    list: BlogBannerItem[] | null | undefined,
    forcedPlacement?: BlogBannerPlacement,
    prefix = 'blog-banner',
  ): ResolvedBlogBanner[] => {
    const arr = Array.isArray(list) ? list : [];
    return arr
      .map((b, idx) => {
        const imgUrl = getMediaUrl(b?.image, (b?.imageUrl || '').trim());
        const dedicatedMobileUrl = getMediaUrl(b?.mobileImage, (b?.mobileImageUrl || '').trim());
        const effectiveDesktopUrl = imgUrl || dedicatedMobileUrl;
        const effectiveMobileUrl = dedicatedMobileUrl || imgUrl;
        const rawHref = (b?.href || '').trim();
        const href =
          rawHref.length > 0
            ? /^https?:\/\//i.test(rawHref) || rawHref.startsWith('/')
              ? rawHref
              : `https://${rawHref}`
            : null;
        const placement: BlogBannerPlacement =
          forcedPlacement ||
          (b?.placement === 'prensa' || b?.placement === 'contenidos' ? b.placement : 'ambos');
        return {
          id: b?.id || `${prefix}-${idx}`,
          enabled: b?.enabled !== false,
          placement,
          order: typeof b?.order === 'number' && !Number.isNaN(b.order) ? b.order : idx,
          origIndex: idx,
          title: (b?.title || '').trim() || 'Banner Promovêre',
          imageUrl: effectiveDesktopUrl,
          mobileImageUrl: effectiveMobileUrl,
          hasDedicatedMobileImage: Boolean(dedicatedMobileUrl),
          href,
        };
      })
      .filter((b) => b.enabled && b.imageUrl.length > 0)
      .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.origIndex - b.origIndex))
      .map(({ id, title, imageUrl, mobileImageUrl, hasDedicatedMobileImage, href, placement }) => ({
        id,
        title,
        imageUrl,
        mobileImageUrl,
        hasDedicatedMobileImage,
        href,
        placement,
      }));
  };

  const legacyBanners = mapBannerList(raw?.banners, undefined, 'legacy-banner');
  const dedicatedPrensaBanners = mapBannerList(raw?.prensaBanners, 'prensa', 'prensa-banner');
  const dedicatedContenidosBanners = mapBannerList(
    raw?.contenidosBanners,
    'contenidos',
    'contenidos-banner',
  );

  const resolvedPrensaBanners =
    dedicatedPrensaBanners.length > 0
      ? dedicatedPrensaBanners
      : legacyBanners
          .filter((b) => b.placement === 'prensa' || b.placement === 'ambos')
          .map((b) => ({ ...b, placement: 'prensa' as BlogBannerPlacement }));

  const resolvedContenidosBanners =
    dedicatedContenidosBanners.length > 0
      ? dedicatedContenidosBanners
      : legacyBanners
          .filter((b) => b.placement === 'contenidos' || b.placement === 'ambos')
          .map((b) => ({ ...b, placement: 'contenidos' as BlogBannerPlacement }));

  const resolvedBanners: ResolvedBlogBanner[] = [
    ...resolvedPrensaBanners,
    ...resolvedContenidosBanners,
  ];

  const resolveSingleFeaturedBanner = (
    input: PromoNewsFeaturedBannerInput | null | undefined,
    id: string
  ): ResolvedBlogBanner | null => {
    if (!input || input.enabled !== true) return null;
    const imgUrl = getMediaUrl(input.image, (input.imageUrl || '').trim());
    const dedicatedMobileUrl = getMediaUrl(
      input.mobileImage,
      (input.mobileImageUrl || '').trim()
    );
    const effectiveDesktopUrl = imgUrl || dedicatedMobileUrl;
    if (!effectiveDesktopUrl) return null;
    const rawHref = (input.href || '').trim();
    const href =
      rawHref.length > 0
        ? /^https?:\/\//i.test(rawHref) || rawHref.startsWith('/')
          ? rawHref
          : `https://${rawHref}`
        : null;
    return {
      id,
      title: (input.title || '').trim() || 'Banner Promo News',
      imageUrl: effectiveDesktopUrl,
      mobileImageUrl: dedicatedMobileUrl || effectiveDesktopUrl,
      hasDedicatedMobileImage: Boolean(dedicatedMobileUrl),
      href,
      placement: 'ambos',
    };
  };

  const promoNewsBanner1 = resolveSingleFeaturedBanner(raw?.promoNewsBanner1, 'promo-news-banner-1');
  const promoNewsBanner2 = resolveSingleFeaturedBanner(raw?.promoNewsBanner2, 'promo-news-banner-2');

  const clampOverlay = (v: unknown, def = 50): number => {
    const n = typeof v === 'number' && Number.isFinite(v) ? v : def;
    return Math.max(0, Math.min(95, Math.round(n)));
  };

  const legacyBgToHex: Record<BlogHeaderBackground, string> = {
    grisOscuro: '#4d4e4f',
    azul: '#1b87c7',
    verde: '#3cac59',
    blancoHumo: '#f9f9f9',
  };

  const blogHeader: ResolvedSectionHeaderConfig = {
    eyebrow: (raw?.blogEyebrow || '').trim() || 'PROMO NEWS • ACTUALIDAD DEL TRADE',
    title: (raw?.blogTitle || '').trim() || 'Novedades y Guías del Sector Turístico',
    subtitle: (raw?.blogSubtitle || '').trim() || DEFAULT_SUBTITLE,
    align: raw?.blogHeaderAlign === 'center' ? 'center' : 'left',
    theme: raw?.blogHeaderTheme === 'dark' ? 'dark' : 'light',
    bgColor: (raw?.blogHeaderBgColor || '').trim() || legacyBgToHex[headerBg] || '#f9f9f9',
    bgImageUrl: getMediaUrl(raw?.blogHeaderBgImage, ''),
    overlayOpacity: clampOverlay(raw?.blogHeaderOverlayOpacity, 50),
    overlayColor: (raw?.blogHeaderOverlayColor || '').trim() || '#4d4e4f',
  };

  const pressHeader: ResolvedSectionHeaderConfig = {
    eyebrow:
      (raw?.pressEyebrow || '').trim() ||
      (raw?.pressConfig?.badge || '').trim() ||
      'PRENSA Y APARICIONES EN MEDIOS',
    title:
      (raw?.pressTitle || '').trim() ||
      (raw?.pressConfig?.title || '').trim() ||
      'Promovêre en los Medios Especializados',
    subtitle:
      (raw?.pressSubtitle || '').trim() ||
      (raw?.pressConfig?.subtitle || '').trim() ||
      'Coberturas, lanzamientos y presencia de nuestras marcas representadas en los principales medios de turismo de Latinoamérica.',
    align: raw?.pressHeaderAlign === 'center' ? 'center' : 'left',
    theme: raw?.pressHeaderTheme === 'light' ? 'light' : 'dark',
    bgColor: (raw?.pressHeaderBgColor || '').trim() || '#4d4e4f',
    bgImageUrl: getMediaUrl(raw?.pressHeaderBgImage, ''),
    overlayOpacity: clampOverlay(raw?.pressHeaderOverlayOpacity, 50),
    overlayColor: (raw?.pressHeaderOverlayColor || '').trim() || '#4d4e4f',
  };

  const contentsHeader: ResolvedSectionHeaderConfig = {
    eyebrow:
      (raw?.contentsEyebrow || '').trim() ||
      (raw?.contentsConfig?.badge || '').trim() ||
      'ENTREVISTAS Y COBERTURAS',
    title:
      (raw?.contentsTitle || '').trim() ||
      (raw?.contentsConfig?.title || '').trim() ||
      'Entrevistas, Ferias y Coberturas Audiovisuales',
    subtitle:
      (raw?.contentsSubtitle || '').trim() ||
      (raw?.contentsConfig?.subtitle || '').trim() ||
      'Reviví nuestras entrevistas en medios, programas especiales de destinos y coberturas audiovisuales de la industria turística.',
    align: raw?.contentsHeaderAlign === 'center' ? 'center' : 'left',
    theme: raw?.contentsHeaderTheme === 'dark' ? 'dark' : 'light',
    bgColor: (raw?.contentsHeaderBgColor || '').trim() || '#f9f9f9',
    bgImageUrl: getMediaUrl(raw?.contentsHeaderBgImage, ''),
    overlayOpacity: clampOverlay(raw?.contentsHeaderOverlayOpacity, 50),
    overlayColor: (raw?.contentsHeaderOverlayColor || '').trim() || '#4d4e4f',
  };

  const pressShowDates =
    raw?.pressShowDates !== undefined
      ? raw.pressShowDates !== false
      : raw?.pressConfig?.showDate !== false;

  const pressConfig: ResolvedEditorialSectionConfig = {
    badge: pressHeader.eyebrow,
    title: pressHeader.title,
    subtitle: pressHeader.subtitle,
    showDate: pressShowDates,
    showOutletBadge: raw?.pressConfig?.showOutletBadge !== false,
  };

  const contentsShowDates =
    raw?.contentsShowDates !== undefined
      ? raw.contentsShowDates !== false
      : raw?.contentsConfig?.showDate !== false;

  const contentsShowOutletBadge =
    raw?.contentsShowOutletBadge !== undefined
      ? raw.contentsShowOutletBadge !== false
      : raw?.contentsConfig?.showOutletBadge !== false;

  const contentsConfig: ResolvedEditorialSectionConfig = {
    badge: contentsHeader.eyebrow,
    title: contentsHeader.title,
    subtitle: contentsHeader.subtitle,
    showDate: contentsShowDates,
    showOutletBadge: contentsShowOutletBadge,
  };

  return {
    blogTitle: blogHeader.title,
    blogSubtitle: blogHeader.subtitle,
    blogHeader,
    pressHeader,
    contentsHeader,
    isLightHeader,
    headerBgClass: headerBgMap[headerBg],
    headerTitleClass: headerTitleMap[headerTitleColor],
    headerSubtitleClass: isLightHeader ? 'text-[#4d4e4f]/80' : 'text-[#f9f9f9]/85',
    headerMetaTextClass: isLightHeader ? 'text-[#4d4e4f]/75' : 'text-[#f9f9f9]/80',
    showDate: raw?.showDate !== false,
    showReadingTime: raw?.showReadingTime !== false,
    showBrandFilter: raw?.showBrandFilter !== false,
    showSearch: raw?.showSearch !== false,
    showCategory: raw?.showCategory !== false,
    showBrand: raw?.showBrand !== false,
    pressShowSearch: raw?.pressShowSearch !== false,
    pressShowMediaFilter: raw?.pressShowMediaFilter !== false,
    pressShowDates,
    pressBadgeColor: (raw?.pressBadgeColor || '').trim() || '#1b87c7',
    pressExternalCtaLabel: (raw?.pressExternalCtaLabel || '').trim() || 'Leer nota en el medio',
    pressConfig,
    contentsConfig,
    categoryHeaderBadgeClass: buildBadgeClasses(categoryColor, badgeStyle, !isLightHeader),
    categoryListBadgeClass: buildListOverlayBadgeClasses(categoryColor, badgeStyle),
    tagHeaderBadgeClass: buildBadgeClasses(tagColor, badgeStyle, !isLightHeader),
    tagListBadgeClass: buildBadgeClasses(tagColor, badgeStyle, false),
    tagTextClass: tagTextMap[tagColor],
    accentTextClass: accentTextMap[accentColor],
    accentHoverTextClass: accentHoverTextMap[accentColor],
    accentActivePageClass: accentActivePageMap[accentColor],
    accentPageHoverClass: accentPageHoverMap[accentColor],
    accentButtonClass: accentButtonMap[accentColor],
    articleCardClass,
    listCardBorderClass,
    promoNewsBanner1,
    promoNewsBanner2,
    showBannerBeforePagination: raw?.showBannerBeforePagination !== false,
    prensaBanners: resolvedPrensaBanners,
    contenidosBanners: resolvedContenidosBanners,
    banners: resolvedBanners,
  };
}
