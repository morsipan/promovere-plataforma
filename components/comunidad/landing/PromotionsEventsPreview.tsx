import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Sparkles, MapPin, Lock, Tag } from 'lucide-react';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';
import { getMediaUrl } from '@/lib/media';
import { getPromoCategoryLabel } from '@/lib/communityTaxonomies';

export interface CommunityPromoPreviewItem {
  id: string | number;
  title: string;
  promoType?: string | null;
  benefitBadge?: string | null;
  description?: string | null;
  coverImage?: unknown;
  representationName?: string | null;
}

interface PromotionItem {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  location: string;
  description: string;
  image: string;
  spotsInfo: string;
}

const promoItems: PromotionItem[] = [
  {
    id: 'tarifas-agentes-preview',
    badge: 'Tarifas de agentes',
    badgeColor: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/20',
    title: 'Tarifas de agentes exclusivas en hoteles representados',
    location: 'Caribe Mexicano & Grecia',
    description:
      'Condiciones confidenciales exclusivas para profesionales validados. Iniciá sesión para consultar vigencias y disponibilidad.',
    image:
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
    spotsInfo: 'Acceso con login profesional',
  },
  {
    id: 'incentivos-preview',
    badge: 'Incentivos por ventas',
    badgeColor: 'bg-[#3cac59]/10 text-[#3cac59] border-[#3cac59]/20',
    title: 'Planes de incentivos por ventas de marcas aliadas',
    location: 'Brasil, Caribe & Europa',
    description:
      'Sumá beneficios y reconocimientos comerciales vendiendo las marcas y destinos de nuestro ecosistema.',
    image:
      'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?w=800&q=80',
    spotsInfo: 'Exclusivo Comunidad Trade',
  },
  {
    id: 'promociones-preview',
    badge: 'Promociones',
    badgeColor: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    title: 'Promociones y descuentos especiales de temporada',
    location: 'Destinos Internacionales',
    description:
      'Preventas, cupos y beneficios comerciales reservados para agencias minoristas y operadores mayoristas.',
    image:
      'https://images.unsplash.com/photo-1500759285222-a95626b934cb?w=800&q=80',
    spotsInfo: 'Sin tarifas públicas',
  },
];

interface PromotionsEventsPreviewProps {
  data?: {
    badge?: string;
    title?: string;
    subtitle?: string;
    appearance?: AppearanceData;
  };
  collectionPromotions?: CommunityPromoPreviewItem[] | null;
}

export default function PromotionsEventsPreview({
  data,
  collectionPromotions,
}: PromotionsEventsPreviewProps = {}) {
  const badge = data?.badge || 'Tarifas de agentes e Incentivos';
  const title = data?.title || 'Incentivos y promos exclusivas para agentes de viajes';
  const subtitle =
    data?.subtitle ||
    'Accedé a tarifas de agentes, planes de incentivos por ventas, descuentos especiales y promociones vigentes dentro del portal privado (sin publicar precios ni tarifas abiertas).';
  const app = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
    accentColor: 'verde',
    buttonColor: 'azul',
    badgeColor: 'azul',
  });

  const displayItems: PromotionItem[] =
    Array.isArray(collectionPromotions) && collectionPromotions.length > 0
      ? collectionPromotions.slice(0, 3).map((p, idx) => ({
          id: String(p.id),
          badge: getPromoCategoryLabel(p.promoType),
          badgeColor: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/20',
          title: p.title,
          location: p.representationName || 'Comunidad Promovêre',
          description:
            p.description ||
            'Beneficio comercial exclusivo para profesionales validados. Iniciá sesión para ver el detalle completo.',
          image: getMediaUrl(
            p.coverImage,
            promoItems[idx % promoItems.length].image
          ),
          spotsInfo: p.benefitBadge || 'Exclusivo agentes validados',
        }))
      : promoItems;

  return (
    <section id="incentivos" className={`scroll-mt-24 relative py-20 md:py-28 ${app.bgClass} border-b ${app.borderClass} overflow-hidden`}>
      <span id="promociones" className="sr-only" aria-hidden="true" />
      {app.backgroundImageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${app.backgroundImageUrl})` }}
          />
          {app.hasOverlay ? (
            <div
              className={`absolute inset-0 ${app.overlayClass}`}
              style={app.overlayStyle}
            />
          ) : null}
        </>
      )}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-[#4d4e4f] shadow-xs text-xs font-bold uppercase tracking-wider mb-4">
            <Calendar className="w-3.5 h-3.5 text-[#4d4e4f]" />
            {badge}
          </div>
          <h2 className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${app.titleClass}`}>
            {title}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed font-normal ${app.subtitleClass}`}>
            {subtitle}
          </p>
        </div>

        {/* Grilla de 3 Columnas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayItems.map((promo) => (
            <div
              key={promo.id}
              className="bg-[#f9f9f9] rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
            >
              <div>
                {/* Imagen con Badge Superpuesto */}
                <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-slate-100">
                  <Image
                    src={promo.image}
                    alt={promo.title}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border border-gray-200 bg-white text-[#4d4e4f] shadow-sm">
                      <Sparkles className="w-3 h-3 text-[#4d4e4f]" />
                      {promo.badge}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs text-white font-medium">
                    <MapPin className="w-3.5 h-3.5 text-white" />
                    <span>{promo.location}</span>
                  </div>
                </div>

                {/* Contenido de la Tarjeta */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#4d4e4f] mb-2 leading-tight group-hover:text-[#1b87c7] transition-colors font-heading">
                    {promo.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                    {promo.description}
                  </p>
                </div>
              </div>

              {/* Botón de Acción Azul que Redirige a Login */}
              <div className="p-6 pt-0">
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {promo.spotsInfo}
                  </span>
                  <Link
                    href="/comunidad/login"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#1571a8] text-white font-bold text-xs sm:text-sm shadow-md shadow-[#1b87c7]/20 transition-all hover:gap-2.5"
                  >
                    <span>Ver más</span>
                    <Lock className="w-3.5 h-3.5 text-white/80" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
