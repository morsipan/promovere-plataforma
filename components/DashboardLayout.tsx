'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, Building2 } from 'lucide-react';
import type { User } from '@/payload-types';
import Sidebar from './comunidad/Sidebar';
import { getEmailActivationStatus } from '@/lib/accountActivation';
import {
  ActivationPendingBanner,
  PanelActivationInfoIcon,
} from './comunidad/ActivationPendingNotice';

export interface DashboardLayoutProps {
  children: React.ReactNode;
  user?: Partial<User> | any | null;
  loading?: boolean;
}

export default function DashboardLayout({
  children,
  user,
  loading,
}: DashboardLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const activationStatus = getEmailActivationStatus(user);

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] flex"
    >
      {/* Barra lateral / Sidebar con UserProfileItem y Cerrar Sesión en el footer absoluto */}
      <Sidebar
        user={user}
        loading={loading}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Área de contenido principal */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        {/* Barra superior minimalista solo en mobile (< 768px); en desktop vive en el encabezado del sidebar sin duplicación */}
        <header
          suppressHydrationWarning
          className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs px-3 sm:px-6 h-16 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Botón menú móvil (< 768px) */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[#4d4e4f] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="w-5 h-5 text-[#1b87c7]" />
              <span className="text-xs font-bold text-[#4d4e4f]">Menú</span>
            </button>

            {/* Marca + Título unificado: Promovêre · Promovêre Portal Trade */}
            <Link
              href="/comunidad/dashboard"
              className="flex items-center gap-2.5 min-w-0 no-underline group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#1b87c7] to-[#3cac59] flex items-center justify-center text-white shadow-xs shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
                <span className="font-baloo font-extrabold text-[#4d4e4f] text-base sm:text-lg leading-tight truncate">
                  Promovêre
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-[#1b87c7] uppercase tracking-wider truncate leading-tight">
                  Promovêre Portal Trade
                </span>
              </div>
            </Link>
            <PanelActivationInfoIcon status={activationStatus} userEmail={user?.email} />
          </div>
        </header>

        {/* Contenido inyectado */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <ActivationPendingBanner status={activationStatus} userEmail={user?.email} />
          {children}
        </main>
      </div>
    </div>
  );
}
