'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Compass,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  LogOut,
  MapPin,
  Phone,
  Settings,
  Shield,
  Sparkles,
  Store,
  Tag,
  User as UserIcon,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { User } from '@/payload-types';
import UserProfileItem, { formatRole } from './UserProfileItem';
import { getEmailActivationStatus } from '@/lib/accountActivation';
import { PanelActivationInfoIcon } from './ActivationPendingNotice';

export interface SidebarProps {
  user?: Partial<User> | any | null;
  loading?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

interface SidebarSubItem {
  label: string;
  href: string;
  external?: boolean;
  badge?: string;
}

interface SidebarNavEntry {
  id: string;
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  comingSoon?: boolean;
  action?: 'open_polls';
  children?: SidebarSubItem[];
}

const TOOLS_SUBITEMS: SidebarSubItem[] = [
  { label: 'Itinerarios', href: '/comunidad/dashboard/herramientas/itinerarios' },
  { label: 'Contenido para redes', href: '/comunidad/dashboard/herramientas/redes' },
  { label: 'Diseñador de flyers', href: '/comunidad/dashboard/herramientas/piezas' },
  { label: 'Flightaware', href: 'https://es.flightaware.com/', external: true },
  { label: 'Passport index', href: 'https://www.passportindex.org/', external: true },
  {
    label: 'Perfit',
    href: 'https://www.myperfit.com/',
    external: true,
    badge: 'Promovêre',
  },
];

const DESTINATIONS_SUBITEMS: SidebarSubItem[] = [
  { label: 'Ver todos los destinos', href: '/comunidad/dashboard#representaciones' },
  { label: 'América del Sur', href: '/comunidad/dashboard#representaciones' },
  { label: 'Caribe', href: '/comunidad/dashboard#representaciones' },
  { label: 'América del Norte', href: '/comunidad/dashboard#representaciones' },
  { label: 'Europa', href: '/comunidad/dashboard#representaciones' },
];

const PROMOTIONS_SUBITEMS: SidebarSubItem[] = [
  { label: 'Todas las promociones', href: '/comunidad/dashboard#promociones' },
  { label: 'Tarifas de agentes', href: '/comunidad/dashboard?promoCat=tarifas_agentes#promociones' },
  { label: 'Descuentos especiales', href: '/comunidad/dashboard?promoCat=descuento#promociones' },
  { label: 'Promociones', href: '/comunidad/dashboard?promoCat=promociones#promociones' },
  { label: 'Incentivos por ventas', href: '/comunidad/dashboard?promoCat=incentivo#promociones' },
];

function buildNavEntries(role?: string | null): SidebarNavEntry[] {
  const normalizedRole = String(role || 'minorista').toLowerCase();

  const herramientasGroup: SidebarNavEntry = {
    id: 'herramientas',
    name: 'Herramientas',
    href: '/comunidad/dashboard/herramientas',
    icon: Sparkles,
    children: TOOLS_SUBITEMS,
  };

  const destinosGroup: SidebarNavEntry = {
    id: 'destinos',
    name: 'Destinos y catálogos',
    icon: Compass,
    children: DESTINATIONS_SUBITEMS,
  };

  const webinarsItem: SidebarNavEntry = {
    id: 'webinars-eventos',
    name: 'Webinars y calendario de eventos',
    href: '/comunidad/dashboard#eventos',
    icon: Calendar,
  };

  const promocionesGroup: SidebarNavEntry = {
    id: 'promociones',
    name: 'Promociones e incentivos',
    icon: Tag,
    children: PROMOTIONS_SUBITEMS,
  };

  const partnersItem: SidebarNavEntry = {
    id: 'partners-campanas',
    name: 'Partners y campañas',
    href: '/comunidad/dashboard/partners',
    icon: Building2,
  };

  const accesoProductosItem: SidebarNavEntry = {
    id: 'acceso-productos',
    name: 'Acceso a productos',
    href: '/comunidad/dashboard#promo-select',
    icon: Store,
  };

  const misProductosItem: SidebarNavEntry = {
    id: 'mis-productos',
    name: 'Mis Productos',
    href: '/comunidad/dashboard#promo-select',
    icon: Store,
  };

  const contratosItem: SidebarNavEntry = {
    id: 'contratos',
    name: 'Contratos activos',
    href: '/comunidad/dashboard/contratos',
    icon: Shield,
  };

  const guiasItem: SidebarNavEntry = {
    id: 'guias',
    name: 'Guías prácticas y novedades',
    href: '/comunidad/dashboard#herramientas-importantes',
    icon: BookOpen,
  };

  const capacitacionesItem: SidebarNavEntry = {
    id: 'capacitaciones',
    name: 'Capacitaciones on demand',
    href: '/comunidad/dashboard#capacitaciones-capsulas',
    icon: GraduationCap,
  };

  const certificacionesItem: SidebarNavEntry = {
    id: 'certificaciones',
    name: 'Certificaciones',
    badge: 'Próximamente',
    comingSoon: true,
    icon: Award,
  };

  const perfilItem: SidebarNavEntry = {
    id: 'perfil',
    name: 'Mi perfil',
    href: '/comunidad/dashboard/perfil',
    icon: Settings,
  };

  const encuestasItem: SidebarNavEntry = {
    id: 'encuestas',
    name: 'Encuestas con scoring',
    href: '/comunidad/dashboard',
    action: 'open_polls',
    icon: BarChart3,
  };

  // Perfil Mayorista
  if (normalizedRole === 'mayorista') {
    return [
      contratosItem,
      misProductosItem,
      partnersItem,
      webinarsItem,
      destinosGroup,
      promocionesGroup,
      guiasItem,
      capacitacionesItem,
      herramientasGroup,
      perfilItem,
      encuestasItem,
    ];
  }

  // Perfil Minorista
  if (normalizedRole === 'minorista') {
    return [
      herramientasGroup,
      partnersItem,
      destinosGroup,
      webinarsItem,
      promocionesGroup,
      accesoProductosItem,
      guiasItem,
      capacitacionesItem,
      certificacionesItem,
      perfilItem,
      encuestasItem,
    ];
  }

  // Vista unificada para Gestor / Admin / Editor
  return [
    ...(normalizedRole === 'admin' ? [contratosItem] : []),
    herramientasGroup,
    partnersItem,
    destinosGroup,
    webinarsItem,
    promocionesGroup,
    accesoProductosItem,
    guiasItem,
    capacitacionesItem,
    certificacionesItem,
    perfilItem,
    ...(normalizedRole !== 'gestor' ? [encuestasItem] : []),
  ];
}

export default function Sidebar({
  user,
  loading,
  isOpen = false,
  onClose,
  className = '',
}: SidebarProps) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    herramientas: false,
    destinos: false,
    promociones: false,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
      });
      window.location.assign('/comunidad/login');
    } catch {
      window.location.assign('/comunidad/login');
    }
  };

  const navEntries = buildNavEntries(user?.role);
  const isAdminOrEditor = user?.role === 'admin' || user?.role === 'editor';
  const activationStatus = getEmailActivationStatus(user);

  const sidebarContent = (
    <div
      suppressHydrationWarning
      className="flex flex-col h-full bg-white text-[#4d4e4f] select-none"
    >
      {/* 1. Header del Sidebar */}
      <div className="p-5 border-b border-gray-100 flex items-center justify-between shrink-0">
        <Link
          href="/comunidad/dashboard"
          onClick={onClose}
          className="flex items-center gap-3 group transition-transform active:scale-95 no-underline"
        >
          <img
            src="/assets/PNG/apple-touch-icon.png"
            alt="Logo Vê Promovêre"
            onError={(e) => {
              if (!e.currentTarget.dataset.fbApplied) {
                e.currentTarget.dataset.fbApplied = '1';
                e.currentTarget.src = '/assets/PNG/favicon.ico.png';
              }
            }}
            className="w-10 h-10 rounded-full object-contain shadow-sm group-hover:scale-105 transition-transform shrink-0"
          />
          <div>
            <span className="font-baloo text-lg font-black text-[#4d4e4f] tracking-tight block leading-tight">
              Promovêre
            </span>
            <span className="text-[10px] font-bold text-[#1b87c7] uppercase tracking-wider block">
              Portal Trade
            </span>
          </div>
        </Link>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Cerrar menú lateral"
          >
            <X className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {/* 2. Cuerpo de Navegación Agrupado por Acordeón (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <span className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Navegación Privada
          </span>
          <nav className="space-y-1" aria-label="Menú principal del Portal Trade">
            {navEntries.map((entry) => {
              const Icon = entry.icon;

              // Grupo colapsable (Acordeón; si tiene `href`, el texto navega y el chevron despliega)
              if (entry.children && entry.children.length > 0) {
                const isExpanded = Boolean(openGroups[entry.id]);
                return (
                  <div key={entry.id} className="rounded-xl overflow-hidden">
                    {entry.href ? (
                      <div
                        className={`w-full flex items-center gap-1 pr-1.5 rounded-xl transition-all group ${
                          isExpanded
                            ? 'bg-[#f0f7fc] text-[#1b87c7]'
                            : 'text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f9f9f9]'
                        }`}
                      >
                        <Link
                          href={entry.href}
                          onClick={() => {
                            setOpenGroups((prev) => ({ ...prev, [entry.id]: true }));
                            onClose?.();
                          }}
                          className="flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-semibold text-inherit no-underline"
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isExpanded
                                ? 'bg-[#1b87c7]/15 text-[#1b87c7]'
                                : 'bg-slate-100 text-slate-500 group-hover:bg-[#1b87c7]/10 group-hover:text-[#1b87c7]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="flex-1 truncate leading-tight">{entry.name}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleGroup(entry.id)}
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? 'Contraer' : 'Desplegar'} ${entry.name}`}
                          className="p-1.5 rounded-lg hover:bg-white/70 text-slate-400 hover:text-[#1b87c7] transition-colors cursor-pointer shrink-0"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-[#1b87c7]" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleGroup(entry.id)}
                        aria-expanded={isExpanded}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold transition-all cursor-pointer group ${
                          isExpanded
                            ? 'bg-[#f0f7fc] text-[#1b87c7]'
                            : 'text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f9f9f9]'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isExpanded
                              ? 'bg-[#1b87c7]/15 text-[#1b87c7]'
                              : 'bg-slate-100 text-slate-500 group-hover:bg-[#1b87c7]/10 group-hover:text-[#1b87c7]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="flex-1 truncate leading-tight">{entry.name}</span>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 shrink-0 text-[#1b87c7]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-[#1b87c7]" />
                        )}
                      </button>
                    )}

                    {isExpanded ? (
                      <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-0.5 pb-1">
                        {entry.children.map((sub) =>
                          sub.external ? (
                            <a
                              key={sub.label}
                              href={sub.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={onClose}
                              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#4d4e4f]/85 hover:text-[#1b87c7] hover:bg-[#f9f9f9] transition-colors no-underline"
                            >
                              <span className="truncate">{sub.label}</span>
                              <span className="inline-flex items-center gap-1 shrink-0">
                                {sub.badge ? (
                                  <span className="px-1.5 py-0.5 rounded bg-[#3cac59]/12 text-[#266f39] text-[9px] font-bold uppercase">
                                    {sub.badge}
                                  </span>
                                ) : null}
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                              </span>
                            </a>
                          ) : (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              onClick={onClose}
                              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-[#4d4e4f]/85 hover:text-[#1b87c7] hover:bg-[#f9f9f9] transition-colors no-underline"
                            >
                              <span className="truncate">{sub.label}</span>
                            </Link>
                          )
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              }

              // Ítem "Próximamente" (ej. Certificaciones)
              if (entry.comingSoon) {
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#4d4e4f]/65 bg-[#f9f9f9]/70 border border-dashed border-slate-200/80 cursor-default"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="flex-1 truncate leading-tight">{entry.name}</span>
                    {entry.badge ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-200/80 text-[#4d4e4f] text-[9px] font-bold uppercase tracking-wider shrink-0">
                        {entry.badge}
                      </span>
                    ) : null}
                  </div>
                );
              }

              // Ítem acción de Encuestas con scoring
              if (entry.action === 'open_polls') {
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      onClose?.();
                      if (
                        typeof window !== 'undefined' &&
                        window.location.pathname === '/comunidad/dashboard'
                      ) {
                        window.dispatchEvent(new Event('promovere:open-polls'));
                      } else if (typeof window !== 'undefined') {
                        window.location.assign('/comunidad/dashboard?polls=1');
                      }
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f0f7fc] transition-all group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-[#1b87c7]/10 flex items-center justify-center text-slate-500 group-hover:text-[#1b87c7] transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="flex-1 truncate leading-tight">{entry.name}</span>
                  </button>
                );
              }

              // Ítem "Mi perfil" (con ícono informativo `(i)` si falta activar el correo)
              if (entry.id === 'perfil') {
                return (
                  <div key={entry.id} className="flex items-center gap-1 pr-1">
                    <Link
                      href={entry.href || '/comunidad/dashboard/perfil'}
                      onClick={onClose}
                      className="flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f0f7fc] transition-all group no-underline"
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-[#1b87c7]/10 flex items-center justify-center text-slate-500 group-hover:text-[#1b87c7] transition-colors shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="flex-1 truncate leading-tight">{entry.name}</span>
                    </Link>
                    <PanelActivationInfoIcon status={activationStatus} userEmail={user?.email} />
                  </div>
                );
              }

              // Enlace directo estándar
              return (
                <Link
                  key={entry.id}
                  href={entry.href || '/comunidad/dashboard'}
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f0f7fc] transition-all group no-underline"
                >
                  <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-[#1b87c7]/10 flex items-center justify-center text-slate-500 group-hover:text-[#1b87c7] transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="flex-1 truncate leading-tight">{entry.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Acceso interno CMS únicamente para admin / editor */}
        {isAdminOrEditor ? (
          <div>
            <Link
              href="/admin"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#1b87c7] bg-[#1b87c7]/10 hover:bg-[#1b87c7]/15 border border-[#1b87c7]/25 transition-colors no-underline"
            >
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#1b87c7]" />
                Panel Payload CMS
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1b87c7] text-white font-bold uppercase">
                Admin
              </span>
            </Link>
          </div>
        ) : null}
      </div>

      {/* 3. Footer Absoluto: Perfil de Usuario (UserProfileItem) */}
      <div className="mt-auto shrink-0 relative bg-white border-t border-gray-100">
        <UserProfileItem
          user={user}
          loading={loading}
          showChevron={true}
          onClick={() => setShowProfileModal(true)}
        />
      </div>

      {/* Modal / Detalle de Perfil Interactivo al hacer clic en el UserProfileItem */}
      {showProfileModal ? (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-[#4d4e4f] animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-[#1b87c7]" />
                <h3 className="font-bold text-sm text-[#4d4e4f]">Detalle de Cuenta</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Cerrar modal de perfil"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div className="flex items-center gap-3">
                <UserProfileItem
                  user={user}
                  loading={loading}
                  className="border-t-0 p-0 hover:bg-transparent cursor-default"
                />
              </div>

              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                {user?.company ? (
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span suppressHydrationWarning className="truncate">{user.company}</span>
                  </div>
                ) : null}
                {user?.phone ? (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span suppressHydrationWarning>{user.phone}</span>
                  </div>
                ) : null}
                {user?.country ? (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span suppressHydrationWarning>{user.country}</span>
                  </div>
                ) : null}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3cac59] shrink-0" />
                  <span suppressHydrationWarning className="font-semibold text-slate-700">
                    {`Cuenta Verificada Trade (${formatRole(user?.role)})`}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors active:scale-[0.98] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      {/* Sidebar fijo en escritorio y tablets (>= 768px) */}
      <aside
        suppressHydrationWarning
        className={`hidden md:flex flex-col w-64 lg:w-72 h-screen sticky top-0 bg-white border-r border-gray-200 shadow-xs z-30 shrink-0 ${className}`}
      >
        {sidebarContent}
      </aside>

      {/* Drawer móvil con overlay (< 768px) */}
      {isOpen ? (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
