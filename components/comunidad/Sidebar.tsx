'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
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

interface SidebarNavEntry {
  id: string;
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  comingSoon?: boolean;
  action?: 'open_polls';
}

function buildNavEntries(role?: string | null): SidebarNavEntry[] {
  const normalizedRole = String(role || 'minorista').toLowerCase();

  const herramientasItem: SidebarNavEntry = {
    id: 'herramientas',
    name: 'Herramientas',
    href: '/comunidad/dashboard/herramientas',
    icon: Sparkles,
  };

  const destinosItem: SidebarNavEntry = {
    id: 'destinos',
    name: 'Destinos y catálogos',
    href: '/comunidad/dashboard#representaciones',
    icon: Compass,
  };

  const webinarsItem: SidebarNavEntry = {
    id: 'webinars-eventos',
    name: 'Webinars y calendario de eventos',
    href: '/comunidad/dashboard#eventos',
    icon: Calendar,
  };

  const promocionesItem: SidebarNavEntry = {
    id: 'promociones',
    name: 'Promociones e incentivos',
    href: '/comunidad/dashboard#promociones',
    icon: Tag,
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

  // Perfil Mayorista — navegación directa sin desplegables internos ni Partners separado
  if (normalizedRole === 'mayorista') {
    return [
      contratosItem,
      misProductosItem,
      webinarsItem,
      destinosItem,
      promocionesItem,
      guiasItem,
      capacitacionesItem,
      herramientasItem,
      perfilItem,
      encuestasItem,
    ];
  }

  // Perfil Minorista — navegación directa sin desplegables internos ni Partners separado
  if (normalizedRole === 'minorista') {
    return [
      herramientasItem,
      destinosItem,
      webinarsItem,
      promocionesItem,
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
    herramientasItem,
    destinosItem,
    webinarsItem,
    promocionesItem,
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

      {/* 2. Cuerpo de Navegación Directa (Scrollable, sin acordeones) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <span className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Navegación Privada
          </span>
          <nav className="space-y-1" aria-label="Menú principal del Portal Trade">
            {navEntries.map((entry) => {
              const Icon = entry.icon;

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
                      if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('promovere:open-polls'));
                      }
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f0f7fc] transition-all cursor-pointer group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-[#1b87c7]/10 flex items-center justify-center text-slate-500 group-hover:text-[#1b87c7] transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="flex-1 truncate leading-tight">{entry.name}</span>
                  </button>
                );
              }

              // Ítem enlace directo
              return (
                <Link
                  key={entry.id}
                  href={entry.href || '/comunidad/dashboard'}
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#4d4e4f] hover:text-[#1b87c7] hover:bg-[#f0f7fc] transition-all no-underline group"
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

        {/* Enlace rápido al Panel Admin (Solo admin/editor) */}
        {isAdminOrEditor ? (
          <div>
            <span className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Administración
            </span>
            <Link
              href="/admin"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors border border-amber-200/60 no-underline"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                <FolderOpen className="w-4 h-4" />
              </div>
              <span className="flex-1">Panel Payload CMS</span>
            </Link>
          </div>
        ) : null}
      </div>

      {/* 3. Footer del Sidebar (Fijo al fondo) */}
      <div className="border-t border-gray-100 p-3 space-y-2 shrink-0 bg-white">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowProfileModal(true)}
            className="flex-1 min-w-0 text-left rounded-xl hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1b87c7] p-1 cursor-pointer"
            title="Ver datos de mi perfil"
          >
            <UserProfileItem
              user={user}
              loading={loading}
              className="border-t-0 p-0 hover:bg-transparent"
            />
          </button>
          <PanelActivationInfoIcon
            status={activationStatus}
            userEmail={user?.email || null}
            size="md"
          />
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:text-white bg-red-50 hover:bg-red-600 border border-red-200/80 transition-all cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" />
          <span>{loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:flex flex-col w-72 h-screen sticky top-0 border-r border-gray-200 bg-white shrink-0 z-30 ${className}`}
      >
        {sidebarContent}
      </aside>

      {isOpen ? (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative flex flex-col w-72 max-w-[85vw] h-full bg-white shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {showProfileModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label="Mi Perfil"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 relative border border-gray-100">
            <button
              type="button"
              onClick={() => setShowProfileModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Cerrar modal de perfil"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1b87c7] to-[#3cac59] text-white font-black text-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
                {user?.name?.charAt(0)?.toUpperCase() || <UserIcon className="w-7 h-7" />}
              </div>
              <h3 className="font-baloo text-2xl font-black text-[#4d4e4f]">
                {user?.name || 'Agente Comercial'}
              </h3>
              <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold bg-[#1b87c7]/10 text-[#1b87c7]">
                {formatRole(user?.role)}
              </span>
            </div>

            <div className="space-y-3 bg-[#f9f9f9] p-4 rounded-2xl border border-gray-100 mb-6 text-sm text-[#4d4e4f]">
              <div className="flex items-center gap-3">
                <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{user?.email || 'Sin correo registrado'}</span>
              </div>
              {user?.phone ? (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{user.phone}</span>
                </div>
              ) : null}
              {user?.country ? (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{user.country}</span>
                </div>
              ) : null}
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#3cac59] shrink-0" />
                <span className="font-medium text-emerald-700">Cuenta verificada y activa</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/comunidad/dashboard/perfil"
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 text-[#4d4e4f] border border-slate-200 font-bold text-sm transition-colors flex items-center justify-center gap-2 no-underline"
              >
                <Settings className="w-4 h-4 text-[#1b87c7]" />
                <span>Abrir Mi Perfil Completo</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{loggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] font-bold text-sm transition-colors cursor-pointer"
              >
                Volver al Panel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
