'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowLeft,
  Sparkles,
  UserPlus,
  LogIn,
  LayoutDashboard,
} from 'lucide-react';
import { navLinks, siteConfig } from '@/data/content';
import { getMediaUrl } from '@/lib/media';
import type { EmailActivationStatus } from '@/lib/accountActivation';
import { PanelActivationInfoIcon } from '@/components/comunidad/ActivationPendingNotice';

interface NavbarSessionState {
  authenticated: boolean;
  role?: string | null;
  email?: string | null;
  panelHref: string;
  activationStatus?: EmailActivationStatus | null;
}

// Caché en memoria de navegación SPA para evitar parpadeos a estado invitado al cambiar de ruta
let cachedNavbarSession: NavbarSessionState | null = null;

export interface NavItem {
  id?: string;
  label: string;
  href: string;
  newTab?: boolean;
}

export interface CommunityNavConfig {
  backToSiteLabel?: string | null;
  backToSiteUrl?: string | null;
  communityLinks?: Array<{ id?: string | null; label: string; href: string }> | null;
  secondaryActionLabel?: string | null;
  secondaryActionUrl?: string | null;
  primaryCtaLabel?: string | null;
  primaryCtaUrl?: string | null;
}

export interface NavbarProps {
  data?: {
    logoText?: string;
    tagline?: string;
    logoImage?: any;
    logoTypeImage?: any;
    logoImageTransparent?: any;
    logoTypeImageTransparent?: any;
    navItems?: NavItem[];
    ctaLabel?: string;
    ctaHref?: string;
    ctaShowIcon?: boolean;
    communityNav?: CommunityNavConfig | null;
  } | null;
}

const DEFAULT_COMMUNITY_LINKS = [
  { label: 'Herramientas', href: '#herramientas' },
  { label: 'Incentivos', href: '#incentivos' },
  { label: 'Destinos', href: '#destinos' },
  { label: 'Capacitaciones', href: '#capacitaciones' },
  { label: 'Guías y novedades', href: '#novedades' },
];

export default function Navbar({ data }: NavbarProps) {
  const pathname = usePathname() || '/';
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<NavbarSessionState | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let active = true;
    // Aplicar inmediatamente el último estado conocido tras hidratación para evitar reset visual
    if (cachedNavbarSession) {
      setSession(cachedNavbarSession);
    }

    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        const next: NavbarSessionState = data?.authenticated
          ? {
              authenticated: true,
              role: typeof data.role === 'string' ? data.role : null,
              email: typeof data.email === 'string' ? data.email : null,
              panelHref:
                typeof data.panelHref === 'string' && data.panelHref.startsWith('/')
                  ? data.panelHref
                  : '/comunidad/dashboard',
              activationStatus: data.activationStatus || null,
            }
          : {
              authenticated: false,
              panelHref: '/comunidad/dashboard',
              activationStatus: null,
            };
        cachedNavbarSession = next;
        if (active) setSession(next);
      } catch {
        // Silencioso: no romper navegación pública ante errores de red puntuales
      }
    };

    void checkSession();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void checkSession();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [pathname]);

  const isAuthenticated = Boolean(session?.authenticated);
  const panelHref = session?.panelHref || '/comunidad/dashboard';

  const isCommunityRoute =
    pathname.startsWith('/comunidad') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register');

  const isCommunityLanding = pathname === '/comunidad';

  const logoText = data?.logoText || siteConfig.name;
  const rawTagline = data?.tagline || 'Marketing Turístico';
  const tagline = rawTagline.toLowerCase() === 'turismo latam' ? 'Marketing Turístico' : rawTagline;
  const isotypeImageUrl = getMediaUrl(data?.logoImage, '');
  const logoTypeImageUrl = getMediaUrl(data?.logoTypeImage, '');
  const isotypeTransparentUrl = getMediaUrl(data?.logoImageTransparent, '');
  const logoTypeTransparentUrl = getMediaUrl(data?.logoTypeImageTransparent, '');

  // Logotipo e isotipo dinámicos: negativo (blanco) arriba sobre Hero, corporativo al hacer scroll
  const activeLogoTypeUrl = !scrolled
    ? logoTypeTransparentUrl || '/assets/SVG/logo-footer.svg'
    : logoTypeImageUrl || '/assets/SVG/logo-principal.svg';
  const activeIsotypeUrl = !scrolled && isotypeTransparentUrl ? isotypeTransparentUrl : isotypeImageUrl;

  const rawItems: Array<{ id?: string; label: string; href: string; newTab?: boolean | null }> =
    data?.navItems && data.navItems.length > 0 ? data.navItems : navLinks;

  // Las Preguntas Frecuentes (FAQs) se ubican exclusivamente en el Footer (AEO)
  // Además normalizamos cualquier ancla relativa (`#...`) a `/#...` para que funcione desde /nosotros, /prensa, etc.
  const items = rawItems
    .filter((item) => {
      const hrefLower = (item.href || '').toLowerCase();
      const labelLower = (item.label || '').toLowerCase();
      const isFaqHref = hrefLower === '/faq' || hrefLower === '#faq' || hrefLower.endsWith('/faq');
      const isFaqLabel =
        labelLower === 'faq' ||
        labelLower === 'faqs' ||
        labelLower.includes('preguntas frecuentes');
      return !isFaqHref && !isFaqLabel;
    })
    .map((item) => ({
      ...item,
      href: item.href?.startsWith('#') ? `/${item.href}` : item.href,
    }));
  const ctaLabel = data?.ctaLabel || 'Comunidad';
  const rawCtaHref = data?.ctaHref || '/comunidad';
  const ctaHref = rawCtaHref === '/comunidad/login' ? '/comunidad' : rawCtaHref;

  // Configuración contextual de Comunidad
  const communityNav = data?.communityNav;
  const backToSiteLabel = communityNav?.backToSiteLabel || 'Volver al sitio';
  const backToSiteUrl = communityNav?.backToSiteUrl || '/';
  const rawCommunityLinks =
    Array.isArray(communityNav?.communityLinks) && communityNav.communityLinks.length > 0
      ? communityNav.communityLinks
      : DEFAULT_COMMUNITY_LINKS;

  const communityLinks = rawCommunityLinks.map((lnk) => ({
    ...lnk,
    resolvedHref:
      lnk.href.startsWith('#') && !isCommunityLanding ? `/comunidad${lnk.href}` : lnk.href,
  }));

  const secondaryActionLabel = communityNav?.secondaryActionLabel || 'Acceder';
  const secondaryActionUrl = communityNav?.secondaryActionUrl || '/login';
  const primaryCtaLabel = communityNav?.primaryCtaLabel || 'Registrarme';
  const primaryCtaUrl = communityNav?.primaryCtaUrl || '/register';

  return (
    <header
      suppressHydrationWarning
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100'
        : 'bg-transparent'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-3">
          {/* Logo & Marca */}
          <Link
            href={isCommunityRoute ? '/comunidad' : '/'}
            suppressHydrationWarning
            className="flex items-center gap-2.5 sm:gap-3 group no-underline hover:no-underline shrink-0"
          >
            {activeIsotypeUrl ? (
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <Image
                  src={activeIsotypeUrl}
                  alt={logoText || 'Promovêre Isotipo'}
                  fill
                  unoptimized
                  className="object-contain"
                  priority
                />
              </div>
            ) : null}

            {activeLogoTypeUrl ? (
              <div className={`relative h-8 sm:h-9 w-36 sm:w-44 transition-all duration-300 ${!scrolled ? 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]' : ''}`}>
                <Image
                  src={activeLogoTypeUrl}
                  alt={logoText || 'Promovêre'}
                  fill
                  unoptimized
                  className="object-contain object-left"
                  priority
                />
              </div>
            ) : (
              <div suppressHydrationWarning className="flex flex-col leading-tight">
                <span
                  suppressHydrationWarning
                  className={`font-heading font-black text-xl tracking-tight transition-colors ${
                    scrolled ? 'text-[#4d4e4f]' : 'text-white'
                  }`}
                >
                  {logoText}
                </span>
                {tagline ? (
                  <span
                    suppressHydrationWarning
                    className="text-[10px] font-bold uppercase tracking-widest transition-colors text-[#3cac59]"
                  >
                    {tagline}
                  </span>
                ) : null}
              </div>
            )}
          </Link>

          {/* Desktop Nav: Variante Contextual Comunidad vs Institucional */}
          {isCommunityRoute ? (
            <>
              <nav suppressHydrationWarning className="hidden lg:flex items-center gap-1">
                <Link
                  href={backToSiteUrl}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 no-underline ${
                    scrolled
                      ? 'text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#1b87c7]/5'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{backToSiteLabel}</span>
                </Link>

                <span
                  aria-hidden="true"
                  className={`h-4 w-px mx-1 ${scrolled ? 'bg-gray-200' : 'bg-white/25'}`}
                />

                {communityLinks.map((link) => (
                  <a
                    key={`${link.label}-${link.href}`}
                    href={link.resolvedHref}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 no-underline ${
                      scrolled
                        ? 'text-[#4d4e4f] hover:text-[#3cac59] hover:bg-[#3cac59]/5'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="hidden lg:flex items-center gap-2 shrink-0">
                {isAuthenticated ? (
                  <>
                    <Link
                      href={panelHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#1571a8] text-white font-bold text-sm shadow-lg shadow-[#1b87c7]/25 hover:-translate-y-0.5 transition-all duration-200 no-underline"
                    >
                      <LayoutDashboard className="w-4 h-4 text-white" />
                      <span>Mi panel</span>
                    </Link>
                    {session?.activationStatus?.isPending ? (
                      <PanelActivationInfoIcon
                        status={session.activationStatus}
                        userEmail={session.email || null}
                        size="md"
                      />
                    ) : null}
                  </>
                ) : (
                  <>
                    <a
                      href={secondaryActionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 no-underline ${
                        scrolled
                          ? 'text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-gray-100'
                          : 'text-white hover:bg-white/15 border border-white/25'
                      }`}
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{secondaryActionLabel}</span>
                    </a>

                    <a
                      href={primaryCtaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-sm shadow-lg shadow-[#3cac59]/25 hover:-translate-y-0.5 transition-all duration-200 no-underline"
                    >
                      <UserPlus className="w-4 h-4 text-white" />
                      <span>{primaryCtaLabel}</span>
                    </a>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <nav suppressHydrationWarning className="hidden md:flex items-center gap-1 lg:gap-2">
                {items.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target={link.newTab ? '_blank' : undefined}
                    rel={link.newTab ? 'noopener noreferrer' : undefined}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${scrolled
                      ? 'text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#1b87c7]/5'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {/* CTA Comunidad / Mi panel si hay sesión activa */}
              <div className="hidden md:flex items-center gap-2">
                {isAuthenticated ? (
                  <>
                    <Link
                      href={panelHref}
                      suppressHydrationWarning
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1b87c7] text-white font-bold text-sm hover:bg-[#1571a8] active:bg-[#0f5b89] shadow-lg shadow-[#1b87c7]/25 hover:-translate-y-0.5 transition-all duration-200 no-underline"
                    >
                      <LayoutDashboard className="w-4 h-4 text-white" />
                      <span>Mi panel</span>
                    </Link>
                    {session?.activationStatus?.isPending ? (
                      <PanelActivationInfoIcon
                        status={session.activationStatus}
                        userEmail={session.email || null}
                        size="md"
                      />
                    ) : null}
                  </>
                ) : (
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    suppressHydrationWarning
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1b87c7] text-white font-bold text-sm hover:bg-[#1571a8] active:bg-[#0f5b89] shadow-lg shadow-[#1b87c7]/25 hover:-translate-y-0.5 transition-all duration-200 no-underline"
                  >
                    {data?.ctaShowIcon !== false && (
                      <Sparkles className="w-4 h-4 text-white" />
                    )}
                    <span suppressHydrationWarning>{ctaLabel}</span>
                  </a>
                )}
              </div>
            </>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            suppressHydrationWarning
            className={`${isCommunityRoute ? 'lg:hidden' : 'md:hidden'} p-2 rounded-lg transition-colors ${scrolled
              ? 'text-[#4d4e4f] hover:bg-gray-100'
              : 'text-white hover:bg-white/10'
              }`}
            aria-label="Abrir menú"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`${isCommunityRoute ? 'lg:hidden' : 'md:hidden'} transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-[480px] opacity-100' : 'max-h-0 opacity-0'
          }`}
      >
        <div className="bg-[#f9f9f9] border-t border-gray-200 px-4 py-4 space-y-1 shadow-xl">
          {isCommunityRoute ? (
            <>
              <Link
                href={backToSiteUrl}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-[#1b87c7] hover:bg-white transition-colors no-underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backToSiteLabel}</span>
              </Link>
              {communityLinks.map((link) => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.resolvedHref}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-sm font-semibold text-[#4d4e4f] hover:text-[#3cac59] hover:bg-white transition-colors no-underline"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-gray-200 flex flex-col gap-2">
                {isAuthenticated ? (
                  <div className="flex items-center gap-2">
                    <Link
                      href={panelHref}
                      onClick={() => setIsOpen(false)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1b87c7] text-white font-bold text-sm shadow-md shadow-[#1b87c7]/30 no-underline"
                    >
                      <LayoutDashboard className="w-4 h-4 text-white" />
                      <span>Mi panel</span>
                    </Link>
                    {session?.activationStatus?.isPending ? (
                      <PanelActivationInfoIcon
                        status={session.activationStatus}
                        userEmail={session.email || null}
                        size="md"
                      />
                    ) : null}
                  </div>
                ) : (
                  <>
                    <a
                      href={secondaryActionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-gray-200 text-[#4d4e4f] font-bold text-sm no-underline"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{secondaryActionLabel}</span>
                    </a>
                    <a
                      href={primaryCtaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#3cac59] text-white font-bold text-sm shadow-md shadow-[#3cac59]/30 no-underline"
                    >
                      <UserPlus className="w-4 h-4 text-white" />
                      <span>{primaryCtaLabel}</span>
                    </a>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              {items.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target={link.newTab ? '_blank' : undefined}
                  rel={link.newTab ? 'noopener noreferrer' : undefined}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-2.5 rounded-lg text-sm font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-gray-200 flex flex-col gap-2">
                {isAuthenticated ? (
                  <div className="flex items-center gap-2">
                    <Link
                      href={panelHref}
                      onClick={() => setIsOpen(false)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1b87c7] text-white font-bold text-sm shadow-md shadow-[#1b87c7]/30 no-underline"
                    >
                      <LayoutDashboard className="w-4 h-4 text-white" />
                      <span>Mi panel</span>
                    </Link>
                    {session?.activationStatus?.isPending ? (
                      <PanelActivationInfoIcon
                        status={session.activationStatus}
                        userEmail={session.email || null}
                        size="md"
                      />
                    ) : null}
                  </div>
                ) : (
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1b87c7] text-white font-bold text-sm shadow-md shadow-[#1b87c7]/30 no-underline"
                  >
                    {data?.ctaShowIcon !== false && (
                      <Sparkles className="w-4 h-4 text-white" />
                    )}
                    <span>{ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
