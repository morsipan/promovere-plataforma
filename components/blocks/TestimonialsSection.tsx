'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveAppearance, AppearanceData } from '@/lib/appearance';
import { getMediaUrl, getMediaAlt } from '@/lib/media';

interface TestimonialItem {
  id?: string | null;
  quote: string;
  author: string;
  role: string;
  company: string;
  rating?: number | null;
  photo?: unknown;
  avatar?: unknown;
}

interface TestimonialsSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string;
    title?: string;
    subtitle?: string;
    items?: TestimonialItem[];
  };
}

export default function TestimonialsSection({ data }: TestimonialsSectionProps) {
  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
  });

  const badge = data?.badge || 'Testimonios & Casos de Éxito';
  const title = data?.title || 'La confianza de los líderes del turismo en LATAM';
  const subtitle =
    data?.subtitle ||
    'Lo que dicen directivos hoteleros, ejecutivos de aerolíneas y turoperadores mayoristas sobre trabajar junto a Promovêre.';

  const defaultItems: TestimonialItem[] = [
    {
      quote:
        'Promovêre ha sido un aliado fundamental en el Cono Sur y ha superado todas nuestras expectativas. Su acompañamiento fue de 0 a 100%; nos sentimos muy respaldados y orientados en todo momento. Hasta ahora, la experiencia ha sido maravillosa.',
      author: 'Triana Lantigua',
      role: 'Marketing Manager',
      company: 'Lifestyle Holidays Hotels & Resorts',
    },
    {
      quote:
        'Es una confianza total estar en manos de un experto en los mercados argentino y mexicano. Hemos generado una sinergia magnífica y una comunicación directa con grandes frutos. En una sola palabra, trabajar con Promovêre representa confianza.',
      author: 'Marcela Maldonado',
      role: 'Corporate Leisure Sales Director',
      company: 'ATELIER de Hoteles',
    },
    {
      quote:
        'Encontrar a Promovêre fue una grandísima oportunidad; su experiencia en promoción turística en el Cono Sur ha sido clave. Destacamos su paciencia, dedicación y atención personalizada para mantenernos siempre informados y aconsejados. La experiencia ha sido totalmente satisfactoria.',
      author: 'Diego Girialdi',
      role: 'Director General',
      company: 'Hoteles Solaris',
    },
    {
      quote:
        'Trabajamos con Promovêre hace cinco años y han sido un apoyo fundamental para establecernos en el mercado argentino. Gracias a su gestión constante, logramos crecer paso a paso y darle mucha mayor visibilidad al destino en otros países.',
      author: 'Tracy Chavez',
      role: 'Tourism Services Supervisor',
      company: 'Islas Caimán',
    },
    {
      quote:
        'Trabajar con Promovêre está siendo una experiencia increíble. Nos brindan un respaldo fundamental en todo el mercado del Cono Sur, algo clave para nuestra cadena, permitiéndonos potenciar la fuerza de nuestra marca en la región con total confianza.',
      author: 'Bruna Farias',
      role: 'Relationship Sales Manager',
      company: 'Vila Galé',
    },
    {
      quote:
        'Estamos sumamente orgullosos de ser la única empresa de asistencia partner de Promovêre desde hace más de tres años. Juntos desarrollamos muchísimas acciones estratégicas que nos permiten crecer en equipo y potenciarnos mutuamente en el sector turístico.',
      author: 'Silvana Carbonell',
      role: 'Gerente Comercial Interior',
      company: 'Coris Asistencia al Viajero',
    },
    {
      quote:
        'Sabemos que Promovêre reúne a más de 18.000 profesionales de turismo asociados y ofrece una calidad excelente en cada evento que organiza. Ese es exactamente el tipo de partner con el que buscamos trabajar, acorde a nuestro producto.',
      author: 'Elizabeth Giraldo Rendón',
      role: 'Gerente Regional',
      company: 'Arajet',
    },
  ];

  const items = useMemo(
    () => (Array.isArray(data?.items) && data.items.length > 0 ? data.items : defaultItems),
    [data?.items],
  );

  // Cantidad de tarjetas visibles por viewport: 1 mobile, 2 tablet, 3 desktop
  const [slidesPerView, setSlidesPerView] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 768) setSlidesPerView(1);
      else if (w < 1024) setSlidesPerView(2);
      else setSlidesPerView(3);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const effectivePerView = Math.min(slidesPerView, Math.max(1, items.length));
  const maxIndex = Math.max(0, items.length - effectivePerView);
  const isSliderMode = items.length > effectivePerView;

  // Asegurar que currentIndex nunca quede fuera de rango al editar en Live Preview
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const gridColsClass =
    items.length === 1
      ? 'grid-cols-1 max-w-xl mx-auto'
      : items.length === 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
      : 'grid-cols-1 md:grid-cols-3';

  const renderCard = (item: TestimonialItem, index: number) => {
    const photoUrl = getMediaUrl(item.photo, '') || getMediaUrl(item.avatar, '');
    const photoAlt = getMediaAlt(item.photo, item.author || 'Testimonio Promovêre');
    const showPhoto = Boolean(photoUrl) && !brokenUrls[photoUrl];

    const numericRating =
      typeof item.rating === 'number' && Number.isFinite(item.rating)
        ? Math.min(5, Math.max(0, Math.round(item.rating)))
        : 0;

    return (
      <article
        key={item.id || `testimonial-${index}`}
        className={`rounded-3xl p-8 border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between h-full min-h-[290px] group ${sectionAppearance.cardClass}`}
      >
        <div>
          {/* Estrellas condicionales: solo si existe calificación válida > 0 */}
          {numericRating > 0 ? (
            <div
              className="flex items-center gap-1 mb-5 text-amber-400"
              aria-label={`Calificación: ${numericRating} de 5 estrellas`}
            >
              {Array.from({ length: numericRating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
          ) : null}

          {/* Cita */}
          <p
            className={`text-sm sm:text-base leading-relaxed italic mb-8 font-sans ${sectionAppearance.cardSubtextClass}`}
          >
            &ldquo;{item.quote}&rdquo;
          </p>
        </div>

        {/* Pie del autor con foto desde Media o inicial de respaldo */}
        <div className={`pt-6 border-t ${sectionAppearance.borderClass} flex items-center gap-4`}>
          {showPhoto ? (
            <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-gray-200/80 bg-white shrink-0 shadow-sm">
              <img
                src={photoUrl}
                alt={photoAlt}
                loading="lazy"
                onError={() =>
                  setBrokenUrls((prev) => (prev[photoUrl] ? prev : { ...prev, [photoUrl]: true }))
                }
                className="w-full h-full object-cover object-center block"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1b87c7] to-[#3cac59] text-white font-black text-lg flex items-center justify-center shrink-0 shadow-sm font-heading">
              {(item.author || 'P').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <h4
              className={`text-sm font-bold leading-tight truncate font-heading ${sectionAppearance.cardTitleClass}`}
            >
              {item.author}
            </h4>
            {item.role ? (
              <p className={`text-xs font-semibold mt-0.5 truncate font-sans ${sectionAppearance.accentTextClass}`}>
                {item.role}
              </p>
            ) : null}
            {item.company ? (
              <p className={`text-[11px] font-medium opacity-75 truncate font-sans ${sectionAppearance.cardSubtextClass}`}>
                {item.company}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="testimonios"
      className={`py-20 md:py-28 relative overflow-hidden ${sectionAppearance.bgClass}`}
    >
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo Testimonios"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          {sectionAppearance.hasOverlay ? (
            <div
              className={`absolute inset-0 ${sectionAppearance.overlayClass}`}
              style={sectionAppearance.overlayStyle}
            />
          ) : null}
        </div>
      ) : null}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          {badge ? (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 font-sans ${sectionAppearance.badgeClass}`}
            >
              <Quote className={`w-3.5 h-3.5 ${sectionAppearance.badgeIconClass}`} />
              {badge}
            </div>
          ) : null}
          {title ? (
            <h2
              className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight ${sectionAppearance.titleClass}`}
            >
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p
              className={`text-base sm:text-lg leading-relaxed font-normal font-sans ${sectionAppearance.subtitleClass}`}
            >
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Modo Grilla (hasta 3 ítems en desktop) o Slider responsivo (> 3 ítems o mobile) */}
        {!isSliderMode ? (
          <div className={`grid ${gridColsClass} gap-6 lg:gap-8`}>
            {items.map((item, idx) => renderCard(item, idx))}
          </div>
        ) : (
          <div>
            <div className="overflow-hidden -mx-3 py-2">
              <div
                className="flex items-stretch transition-transform duration-500 ease-out"
                style={{
                  transform: `translate3d(-${(currentIndex * 100) / effectivePerView}%, 0, 0)`,
                }}
              >
                {items.map((item, idx) => (
                  <div
                    key={item.id || `slide-${idx}`}
                    className="shrink-0 px-3 flex flex-col"
                    style={{ width: `${100 / effectivePerView}%` }}
                  >
                    {renderCard(item, idx)}
                  </div>
                ))}
              </div>
            </div>

            {/* Controles del Slider */}
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Testimonio anterior"
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  sectionAppearance.isDark
                    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    : 'border-gray-200 bg-white text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] shadow-xs'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Paginación de testimonios">
                {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => {
                  const isActive = dotIdx === currentIndex;
                  return (
                    <button
                      key={`dot-${dotIdx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Ver posición ${dotIdx + 1} de ${maxIndex + 1}`}
                      onClick={() => setCurrentIndex(dotIdx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        isActive
                          ? 'w-7 bg-[#1b87c7]'
                          : sectionAppearance.isDark
                          ? 'w-2.5 bg-white/35 hover:bg-white/60'
                          : 'w-2.5 bg-[#4d4e4f]/25 hover:bg-[#3cac59]'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Siguiente testimonio"
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  sectionAppearance.isDark
                    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    : 'border-gray-200 bg-white text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] shadow-xs'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
