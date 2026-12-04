'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  MapPin,
  Pause,
  Play,
  Sparkles,
  Timer,
} from 'lucide-react';

const LIVE_INTERBLOG_SLIDES = [
  {
    id: 'rio',
    badge: 'Instancia 1 de 2 · Brasil',
    destination: 'Río de Janeiro',
    title: 'Río de Janeiro para agencias LATAM: conectividad directa y hotelería frente al mar',
    description:
      'Propuesta destacada dentro del microespacio interblog para potenciar escapadas urbanas, playas icónicas y producto corporativo.',
    ctaLabel: 'Explorar destino Brasil · Río',
    href: '/comunidad',
    gradient: 'from-[#1b87c7] via-[#1778b3] to-[#125d8c]',
    pillColor: 'bg-[#1b87c7]',
  },
  {
    id: 'salvador',
    badge: 'Instancia 2 de 2 · Brasil',
    destination: 'Salvador',
    title: 'Salvador de Bahía: resorts all-inclusive, cultura bahiana y experiencias exclusivas',
    description:
      'Segunda instancia automática a los 5 segundos en el mismo espacio editorial, con mensaje, enfoque comercial y enlace propio.',
    ctaLabel: 'Explorar destino Brasil · Salvador',
    href: '/comunidad',
    gradient: 'from-[#3cac59] via-[#32964c] to-[#277a3c]',
    pillColor: 'bg-[#3cac59]',
  },
];

export default function KitComercialLiveExamples() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const effectivelyPaused = isPaused || isInteracting;

  useEffect(() => {
    if (effectivelyPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % LIVE_INTERBLOG_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [effectivelyPaused]);

  const currentSlide = LIVE_INTERBLOG_SLIDES[activeSlide];

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] flex flex-col overflow-x-hidden">
      {/* Barra superior limpia */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/SVG/logo-principal.svg"
              alt="Promovêre"
              className="h-7 sm:h-8 w-auto"
            />
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
            <span className="text-xs font-semibold text-[#1b87c7] bg-[#1b87c7]/10 px-2.5 py-1 rounded-full">
              Muestras en Vivo · Escala Real
            </span>
          </div>

          <Link
            href="/kit-comercial"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-[#f9f9f9] text-xs sm:text-sm font-semibold text-[#4d4e4f] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Kit Comercial</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
        {/* ============================================================
            MUESTRA 1: MINI BANNER DE ALTO IMPACTO (MITAD DE ALTO)
           ============================================================ */}
        <section id="mini-banner" className="scroll-mt-24 space-y-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#3cac59]/12 text-[#2f8f47] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Ejemplo en vivo · Escala real
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#4d4e4f]">
              Mini Banner de Alto Impacto (Mitad de Alto)
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Visualización a tamaño real de la franja compacta (~50% de altura respecto al banner de
              alto impacto estándar), diseñada mobile-first para mantener legibilidad y conversión en
              cualquier pantalla.
            </p>
          </div>

          {/* Bloque real a escala completa */}
          <div className="rounded-2xl overflow-hidden shadow-md bg-gradient-to-r from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white">
            <div className="px-5 sm:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider text-white/95">
                  Espacio Destacado · Formato Compacto
                </span>
                <h2 className="font-heading text-lg sm:text-xl font-bold leading-snug text-white">
                  Impulsá tu marca o destino ante la red de agencias de Comunidad Promovêre
                </h2>
                <p className="text-xs sm:text-sm text-white/90">
                  Franja de alto contraste a mitad de altura: visibilidad inmediata sin interrumpir el
                  flujo de lectura.
                </p>
              </div>

              <Link
                href="/#contacto"
                target="_blank"
                rel="noopener noreferrer"
                className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs sm:text-sm font-bold shadow-sm transition-colors"
              >
                <span>Conocer propuesta</span>
                <ArrowUpRight className="w-4 h-4 text-[#1b87c7]" />
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            MUESTRA 2: ESPACIO COMERCIAL INTERBLOG (DOBLE INSTANCIA · 5s)
           ============================================================ */}
        <section id="interblog-5s" className="scroll-mt-24 space-y-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1b87c7]/12 text-[#1b87c7] text-xs font-bold">
              <Timer className="w-3.5 h-3.5" />
              Ejemplo en vivo · Rotación real cada 5 segundos
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#4d4e4f]">
              Espacio Comercial Interblog (Doble Instancia cada 5s)
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Simulación a escala real dentro de una nota editorial temática (ej. Caribe / Grecia)
              alternando automáticamente cada 5 segundos entre <strong>Río de Janeiro</strong> y{' '}
              <strong>Salvador</strong> dentro de <strong>Brasil</strong>.
            </p>
          </div>

          {/* Artículo editorial realista */}
          <article className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="px-2.5 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] font-bold">
                  Promo News · Caribe &amp; Grecia
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Tendencias de Temporada LATAM
                </span>
              </div>
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#4d4e4f]">
                Claves comerciales de los destinos de playa más demandados por agencias en 2026
              </h3>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Los operadores mayoristas y agencias minoristas de América Latina continúan diversificando
              sus propuestas de sol y playa entre circuitos del Caribe, islas de Grecia y escapadas
              regionales de alta conectividad. La diferenciación por experiencias curadas y hotelería
              especializada marca el ritmo de consulta en el canal B2B.
            </p>

            {/* ESPACIO INTERBLOG EN VIVO A ESCALA REAL */}
            <div
              onMouseEnter={() => setIsInteracting(true)}
              onMouseLeave={() => setIsInteracting(false)}
              onTouchStart={() => setIsInteracting(true)}
              onTouchEnd={() => setIsInteracting(false)}
              className="rounded-2xl border border-slate-200 bg-[#f9f9f9] p-3.5 sm:p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Espacio Destacado Interblog
                  </span>
                  <span className="text-[11px] font-semibold text-[#1b87c7]">
                    · {effectivelyPaused ? 'En pausa' : 'Rotación automática 5s'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {LIVE_INTERBLOG_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        idx === activeSlide
                          ? `${slide.pillColor} text-white`
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}. {slide.destination}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? 'Reanudar rotación cada 5s' : 'Pausar rotación'}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[#4d4e4f] cursor-pointer"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5 text-[#3cac59]" /> : <Pause className="w-3.5 h-3.5 text-[#1b87c7]" />}
                  </button>
                </div>
              </div>

              <div
                className={`rounded-xl bg-gradient-to-r ${currentSlide.gradient} text-white p-4 sm:p-6 transition-all duration-300`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold uppercase tracking-wider">
                      <MapPin className="w-3 h-3" />
                      {currentSlide.badge}
                    </span>
                    <h4 className="font-heading text-lg sm:text-xl font-bold leading-snug text-white">
                      {currentSlide.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                      {currentSlide.description}
                    </p>
                  </div>

                  <Link
                    href={currentSlide.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#4d4e4f] hover:bg-[#f9f9f9] text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <span>{currentSlide.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#1b87c7]" />
                  </Link>
                </div>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Integrar un microespacio comercial con doble instancia dentro de la lectura permite
              acompañar el interés del profesional turístico con dos propuestas complementarias en un
              mismo lugar, sin perder foco editorial ni legibilidad en dispositivos móviles.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
