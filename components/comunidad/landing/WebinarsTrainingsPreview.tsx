'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, GraduationCap, Lock, PlayCircle, Video } from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';

export interface CommunityWebinarPreviewItem {
  id: string | number;
  title: string;
  modality?: string | null;
  eventDate?: string | null;
  speaker?: string | null;
  description?: string | null;
  coverImage?: unknown;
  representationName?: string | null;
}

interface WebinarsTrainingsPreviewProps {
  data?: {
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    appearance?: AppearanceData;
  };
  collectionWebinars?: CommunityWebinarPreviewItem[] | null;
}

const FALLBACK_WEBINARS: CommunityWebinarPreviewItem[] = [
  {
    id: 'fb-web-1',
    title: 'Webinar Grabado: Varadero, Cayos y La Habana con Gaviota Hoteles',
    modality: 'on_demand',
    description:
      'Claves de producto, destinos combinados y argumentos comerciales para potenciar tus ventas al Caribe.',
  },
  {
    id: 'fb-web-2',
    title: 'Masterclass: Hotelería de Lujo Handcrafted Hospitality en Playa Mujeres',
    modality: 'on_demand',
    description:
      'Descubrí diferenciales de servicio, gastronomía de autor y perfil ideal de pasajero solo adultos.',
  },
  {
    id: 'fb-web-3',
    title: 'Webinar: Cómo vender Islas Caimán al segmento de lujo LATAM',
    modality: 'webinar',
    description:
      'Capacitación comercial enfocada en Seven Mile Beach, experiencias náuticas y conectividad.',
  },
];

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function formatDateEs(dateStr?: string | null): string {
  if (!dateStr) return 'Disponible on-demand';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Disponible on-demand';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS_ES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export default function WebinarsTrainingsPreview({
  data,
  collectionWebinars,
}: WebinarsTrainingsPreviewProps) {
  const badge = data?.badge || 'CAPACITACIÓN CONTINUA';
  const title = data?.title || 'Webinars, eventos y capacitaciones on demand';
  const subtitle =
    data?.subtitle ||
    'Formate con presentaciones oficiales de nuestros destinos, cadenas hoteleras y DMCs. Accedé en vivo o reviví cada sesión cuando lo necesites desde tu panel.';

  const app = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
    accentColor: 'azul',
    buttonColor: 'verde',
    badgeColor: 'azul',
  });

  const realWebinars = Array.isArray(collectionWebinars) ? collectionWebinars : [];
  const items = [
    ...realWebinars,
    ...FALLBACK_WEBINARS.filter(
      (fb) => !realWebinars.some((rw) => rw.title.toLowerCase() === fb.title.toLowerCase())
    ),
  ].slice(0, 3);

  return (
    <section
      id="capacitaciones"
      className={`scroll-mt-24 relative py-20 md:py-24 ${app.bgClass} border-b ${app.borderClass} overflow-hidden font-sans`}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gray-200 bg-[#f9f9f9] text-[#4d4e4f] shadow-xs text-xs font-bold uppercase tracking-wider mb-4">
            <GraduationCap className="w-3.5 h-3.5 text-[#4d4e4f]" />
            <span>{badge}</span>
          </div>
          <h2
            className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${app.titleClass}`}
          >
            {title}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed ${app.subtitleClass}`}>{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item) => {
            const imgUrl = getMediaUrl(item.coverImage, '');
            const isOnDemand = item.modality === 'on_demand';
            return (
              <article
                key={String(item.id)}
                className="group rounded-3xl bg-[#f9f9f9] border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] flex items-center justify-center">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-white/90">
                        <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center">
                          <PlayCircle className="w-7 h-7" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest">
                          {isOnDemand ? 'On Demand' : 'Webinar Trade'}
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#4d4e4f] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      <Video className="w-3 h-3 text-[#1b87c7]" />
                      <span>{isOnDemand ? 'On Demand' : 'Webinar'}</span>
                    </span>
                  </div>

                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1b87c7]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDateEs(item.eventDate)}</span>
                    </div>
                    <h3 className="font-heading text-lg font-extrabold text-[#4d4e4f] leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    {item.description ? (
                      <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-slate-200/80">
                  <Link
                    href="/comunidad/login"
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white text-xs font-bold transition-colors no-underline"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Ver webinar en Comunidad</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
