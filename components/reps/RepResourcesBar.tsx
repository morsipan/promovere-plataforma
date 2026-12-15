'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Download,
  ExternalLink,
  FileSignature,
  FileText,
  Film,
  Images,
  Lock,
  LogIn,
  Mail,
  PlayCircle,
} from 'lucide-react';

export interface RepResourcesBarProps {
  brandTitle: string;
  repSlug: string;
  isAuthenticated: boolean;
  imagesKitUrl: string;
  videosKitUrl: string;
  brochureUrl: string;
  latestTrainingUrl: string;
  latestTrainingTitle: string;
  contactHref: string;
  hasMayoristaContract: boolean;
}

interface ResourceActionItem {
  id: string;
  label: string;
  sublabel: string;
  href: string;
  isDownload?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

export default function RepResourcesBar({
  brandTitle,
  repSlug,
  isAuthenticated,
  imagesKitUrl,
  videosKitUrl,
  brochureUrl,
  latestTrainingUrl,
  latestTrainingTitle,
  contactHref,
  hasMayoristaContract,
}: RepResourcesBarProps) {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const loginHref = `/login?redirect=${encodeURIComponent(`/reps/${repSlug}`)}`;

  const resources: ResourceActionItem[] = [
    {
      id: 'images',
      label: 'Descargar Imágenes',
      sublabel: 'Banco fotográfico y kit visual',
      href: imagesKitUrl,
      icon: Images,
    },
    {
      id: 'videos',
      label: 'Descargar Videos',
      sublabel: 'Material audiovisual de la marca',
      href: videosKitUrl,
      icon: Film,
    },
    {
      id: 'factsheets',
      label: 'Descargar Factsheets / Brochure',
      sublabel: 'Fichas técnicas y presentación comercial',
      href: brochureUrl,
      isDownload: true,
      icon: FileText,
    },
    {
      id: 'training',
      label: 'Ver última capacitación',
      sublabel: latestTrainingTitle || 'Capacitación grabada de la marca',
      href: latestTrainingUrl,
      icon: PlayCircle,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5 font-roboto">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
          <Download className="w-4 h-4 text-[#1b87c7]" />
          <span>Recursos Descargables y Capacitación</span>
        </div>
        <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] mt-1">
          Materiales comerciales de {brandTitle}
        </h3>
        <p className="text-xs text-[#4d4e4f]/75 mt-1 leading-relaxed">
          {isAuthenticated
            ? 'Tu sesión de Comunidad está activa. Accedé directamente a los bancos visuales, fichas técnicas y capacitaciones de esta representación.'
            : 'Esta ficha comercial es de lectura pública. Para descargar imágenes, videos, factsheets o ver la última capacitación iniciá sesión en Comunidad Promovêre.'}
        </p>
      </div>

      {/* Aviso de acceso restringido cuando no hay sesión */}
      {!isAuthenticated ? (
        <div className="rounded-2xl border border-[#1b87c7]/25 bg-[#f9f9f9] p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#1b87c7] shrink-0 mt-0.5" />
            <div className="text-xs text-[#4d4e4f] leading-relaxed">
              <strong className="font-bold">Descargas protegidas por acceso Trade.</strong>{' '}
              {lockedNotice
                ? `Iniciá sesión para habilitar "${lockedNotice}".`
                : 'Iniciá sesión con tu cuenta de agencia o mayorista para desbloquear descargas y capacitaciones.'}
            </div>
          </div>
          <Link
            href={loginHref}
            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold no-underline transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-white" />
            <span>Iniciar sesión para descargar</span>
          </Link>
        </div>
      ) : null}

      {/* 4 Botones de Recursos y Capacitación */}
      <div className="flex flex-col gap-2.5">
        {resources.map((item) => {
          const Icon = item.icon;
          const hasResource = Boolean(item.href);

          if (!isAuthenticated) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLockedNotice(item.label)}
                className="w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 text-[#1b87c7] shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs sm:text-sm font-bold text-[#4d4e4f] truncate">
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-[#4d4e4f]/65 truncate">
                      {item.sublabel}
                    </span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#4d4e4f] shrink-0">
                  <Lock className="w-3 h-3 text-[#4d4e4f]" />
                  <span>Login</span>
                </span>
              </button>
            );
          }

          if (!hasResource) {
            return (
              <div
                key={item.id}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#f9f9f9] border border-slate-200/80 text-[#4d4e4f]/55"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 text-[#4d4e4f]/45 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs sm:text-sm font-bold truncate">
                      {item.label}
                    </span>
                    <span className="block text-[11px] truncate">
                      Próximamente disponible en el repositorio
                    </span>
                  </span>
                </span>
              </div>
            );
          }

          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              download={item.isDownload ? true : undefined}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white no-underline transition-colors shadow-xs"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 text-white shrink-0" />
                <span className="min-w-0">
                  <span className="block text-xs sm:text-sm font-bold text-white truncate">
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-white/80 truncate">
                    {item.sublabel}
                  </span>
                </span>
              </span>
              <ExternalLink className="w-4 h-4 text-white shrink-0" />
            </a>
          );
        })}

        {/* Contrato activo (exclusivo Mayorista logueado) */}
        {isAuthenticated && hasMayoristaContract ? (
          <Link
            href="/comunidad/dashboard/contratos"
            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#f9f9f9] hover:bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs sm:text-sm font-bold no-underline transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <FileSignature className="w-4 h-4 text-[#1b87c7]" />
              <span>Ver mi contrato vigente en esta marca</span>
            </span>
            <ExternalLink className="w-4 h-4 text-[#4d4e4f]" />
          </Link>
        ) : null}

        {/* Contacto comercial directo con equipo Promovêre */}
        <a
          href={contactHref}
          target={contactHref.startsWith('http') ? '_blank' : undefined}
          rel={contactHref.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] text-white text-xs sm:text-sm font-bold no-underline transition-colors mt-1"
        >
          <span className="inline-flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-white shrink-0" />
            <span>Consultar con equipo Promovêre</span>
          </span>
          <ExternalLink className="w-4 h-4 text-white shrink-0" />
        </a>
      </div>
    </div>
  );
}
