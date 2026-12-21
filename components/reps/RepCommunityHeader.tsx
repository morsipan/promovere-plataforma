import Link from 'next/link';
import { ArrowUpRight, LayoutDashboard, LogIn } from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { buildAuthHref } from '@/lib/safeRedirect';
import type { EmailActivationStatus } from '@/lib/accountActivation';
import { PanelActivationInfoIcon } from '@/components/comunidad/ActivationPendingNotice';

interface RepCommunityHeaderProps {
  headerData?: {
    logoImage?: unknown;
    logoTypeImage?: unknown;
    logoText?: string;
  } | null;
  isAuthenticated: boolean;
  currentRepSlug: string;
  activationStatus?: EmailActivationStatus | null;
  userEmail?: string | null;
}

/**
 * Header contextual de Comunidad para las landings de cada REP (/reps/[slug]).
 * Mantiene la navegación contenida dentro del ecosistema de Comunidad sin alterar Navbar.tsx.
 */
export default function RepCommunityHeader({
  headerData,
  isAuthenticated,
  currentRepSlug,
  activationStatus,
  userEmail,
}: RepCommunityHeaderProps) {
  const logoTypeUrl =
    getMediaUrl(headerData?.logoTypeImage, '') || '/assets/SVG/logo-principal.svg';
  const loginHref = buildAuthHref('/comunidad/login', `/reps/${currentRepSlug}`);

  return (
    <nav
      aria-label="Navegación de Comunidad Promovêre"
      className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs font-roboto"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Identidad contenida en Comunidad */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={isAuthenticated ? '/comunidad/dashboard' : '/comunidad'}
            className="inline-flex items-center gap-2.5 no-underline shrink-0"
          >
            <img
              src={logoTypeUrl}
              alt="Promovêre Comunidad"
              className="h-7 sm:h-8 w-auto object-contain"
            />
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#f9f9f9] border border-slate-200 text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]">
              Comunidad B2B
            </span>
          </Link>
        </div>

        {/* Enlaces relativos dentro de Comunidad */}
        <div className="hidden md:flex items-center gap-6 text-xs font-bold text-[#4d4e4f]">
          <Link
            href={isAuthenticated ? '/comunidad/dashboard#marcas' : '/comunidad/marcas'}
            className="hover:text-[#1b87c7] transition-colors no-underline"
          >
            Catálogo de REPS
          </Link>
          <Link
            href="/comunidad"
            className="hover:text-[#1b87c7] transition-colors no-underline"
          >
            Portal Comunidad
          </Link>
          <Link
            href="/blog"
            className="hover:text-[#1b87c7] transition-colors no-underline"
          >
            Promo News
          </Link>
        </div>

        {/* CTA de sesión / acceso al panel */}
        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <div className="inline-flex items-center gap-1.5">
              <Link
                href="/comunidad/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold no-underline transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-white" />
                <span>Mi Panel</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white" />
              </Link>
              {activationStatus ? (
                <PanelActivationInfoIcon
                  status={activationStatus}
                  userEmail={userEmail}
                  size="md"
                />
              ) : null}
            </div>
          ) : (
            <Link
              href={loginHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold no-underline transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-white" />
              <span>Ingresar a Comunidad</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
