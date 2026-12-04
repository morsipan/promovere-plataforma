'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Megaphone,
  Monitor,
  Pause,
  Play,
  Search,
  Smartphone,
  Sparkles,
  Target,
  Timer,
  X,
} from 'lucide-react';

type TabId = 'all' | 'banners-espacios' | 'banners-impacto' | 'representaciones' | 'campanas';

type MockupType =
  | 'banner-comunidad-news'
  | 'mini-banner-impact'
  | 'interblog-rotator'
  | 'banner-promo-news'
  | 'impact-banner'
  | 'rep-card'
  | 'campaign-card';

interface CommercialSpaceItem {
  id: string;
  tabs: Array<Exclude<TabId, 'all'>>;
  categoryLabel: string;
  badgeColor: 'blue' | 'green' | 'anthracite';
  title: string;
  subtitle: string;
  mockupType: MockupType;
  supportsViewportToggle?: boolean;
  secondaryViewLabel?: [string, string];
  location: {
    ecosystem: string;
    placement: string;
  };
  specs: {
    desktop: string;
    mobile: string;
    formats: string;
    behavior: string;
  };
  customizable: string[];
  strategicValue: {
    audience: string;
    rationale: string;
  };
  liveExampleUrl: string;
  liveExampleHint: string;
  keywords: string[];
}

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'all', label: 'Todos', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'banners-espacios', label: 'Banners y Espacios', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'banners-impacto', label: 'Banners de Impacto', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'representaciones', label: 'Representaciones', icon: <Layers className="w-4 h-4" /> },
  { id: 'campanas', label: 'Campañas', icon: <Megaphone className="w-4 h-4" /> },
];

const COMMERCIAL_SPACES: CommercialSpaceItem[] = [
  {
    id: 'full-width-banner',
    tabs: ['banners-espacios'],
    categoryLabel: 'Banners y Espacios',
    badgeColor: 'blue',
    title: 'Banner Ancho Completo (Full-Width Banner)',
    subtitle:
      'Presencia de alto impacto a todo el ancho del contenedor en Comunidad (3 slots configurables) y en Prensa / Contenidos (News), con versión desktop y responsive/mobile.',
    mockupType: 'banner-comunidad-news',
    supportsViewportToggle: true,
    location: {
      ecosystem:
        'Comunidad (/comunidad y Portal Trade) · Prensa (/prensa) · Contenidos (/entrevistas-y-coberturas)',
      placement:
        'Hasta 3 slots independientes en Comunidad y espacios destacados en la cabecera o entre bloques de Prensa y Contenidos.',
    },
    specs: {
      desktop: '1200 × 150 px (o ancho completo de contenedor con altura 100% natural sin recorte)',
      mobile: '720 × 240 px (o 768 × 320 px / proporción vertical adaptada, con respaldo automático)',
      formats: 'JPG, PNG, WEBP, GIF — Carga directa en Biblioteca Multimedia',
      behavior: 'Enlace externo clicable con apertura en pestaña nueva (target="_blank")',
    },
    customizable: [
      'Pieza gráfica principal para Desktop (con modo altura natural sin recortes)',
      'Pieza gráfica dedicada para Mobile / Responsive (diseñada mobile-first para legibilidad en 375px–390px)',
      'URL de destino comercial y etiqueta accesible (alt)',
      'Activación y orden por slot desde /admin (Comunidad y Configuración Prensa/Contenidos)',
    ],
    strategicValue: {
      audience:
        'Agencias minoristas, operadores mayoristas y tomadores de decisión del trade turístico',
      rationale:
        'Acompaña la lectura diaria de novedades del trade y la navegación de herramientas comerciales con visibilidad limpia y sin fricción.',
    },
    liveExampleUrl: '/prensa',
    liveExampleHint: 'Prensa / News en vivo',
    keywords: [
      'banner',
      'imagen',
      'full width',
      'ancho completo',
      'comunidad',
      'prensa',
      'contenidos',
      'news',
      'desktop',
      'mobile',
      'webp',
      'gif',
    ],
  },
  {
    id: 'mini-banner-high-impact',
    tabs: ['banners-espacios', 'banners-impacto'],
    categoryLabel: 'Mini Banner · Mitad de Alto',
    badgeColor: 'green',
    title: 'Mini Banner de Alto Impacto (Mitad de Alto)',
    subtitle:
      'Variante compacta de los banners de alto impacto, concebida con aproximadamente la mitad de altura respecto al formato estándar, preservando presencia visual de marca y legibilidad mobile-first.',
    mockupType: 'mini-banner-impact',
    supportsViewportToggle: true,
    location: {
      ecosystem: 'Web Institucional (/) · Comunidad (/comunidad y Portal Trade) · Secciones News',
      placement:
        'Franja intermedia de transición entre bloques de contenido donde se busca impacto directo sin desplazar el foco editorial.',
    },
    specs: {
      desktop: 'Ancho completo con ~50% de altura respecto al banner estándar (ref. 1200 × 80–90 px o franja compacta)',
      mobile: 'Proporción horizontal compacta optimizada para 375px–390px sin recorte de texto ni botón',
      formats: 'Módulo nativo compacto (ImpactBanner altura reducida) o pieza gráfica WEBP/PNG/JPG',
      behavior: 'CTA directo de lectura instantánea con apertura en pestaña nueva o navegación interna',
    },
    customizable: [
      'Logotipo compacto o badge de marca anunciante',
      'Titular corto de una línea y bajada concisa adaptada a mobile',
      'Fondo sólido corporativo, degradado o imagen con overlay controlado',
      'Botón CTA único de alta visibilidad y URL de destino',
    ],
    strategicValue: {
      audience: 'Profesionales del trade turístico que escanean novedades y herramientas desde celular o escritorio',
      rationale:
        'Ofrece presencia de marca continua y no intrusiva a mitad de altura, ideal para recordatorios de campañas, fechas clave o lanzamientos rápidos.',
    },
    liveExampleUrl: '/kit-comercial/ejemplos#mini-banner',
    liveExampleHint: 'Muestra a escala real (mitad de alto)',
    keywords: [
      'mini banner',
      'mitad de alto',
      'alto impacto',
      'compacto',
      'franja',
      'mobile-first',
      'impactbanner',
      'comparativa',
    ],
  },
  {
    id: 'interblog-double-instance',
    tabs: ['banners-espacios'],
    categoryLabel: 'Interblog · Doble Instancia 5s',
    badgeColor: 'blue',
    title: 'Espacio Comercial Interblog (Microespacio Editorial · Doble Instancia cada 5s)',
    subtitle:
      'Microespacio integrado dentro del flujo editorial (por ejemplo en notas o bloques vinculados a Caribe o Grecia) con rotación automática cada 5 segundos entre dos instancias o mensajes en un mismo lugar.',
    mockupType: 'interblog-rotator',
    supportsViewportToggle: true,
    location: {
      ecosystem: 'Promo News / Blog (/blog y notas temáticas como Caribe o Grecia)',
      placement:
        'Insertado orgánicamente dentro del listado o cuerpo editorial entre párrafos/bloques temáticos de afinidad directa.',
    },
    specs: {
      desktop: 'Formato reducido horizontal integrado al ancho de columna editorial (ref. 728 × 90 px o tarjeta compacta)',
      mobile: 'Tarjeta fluida 100% mobile-first (375px–390px) sin recortes, con controles táctiles accesibles',
      formats: 'Doble instancia nativa o gráfica (WEBP/PNG/JPG) con ciclo automático de 5 segundos',
      behavior: 'Alterna automáticamente 2 instancias cada 5s (ej. Río de Janeiro y Salvador dentro de Brasil) con pausa al hover/toque y botón Play/Pausa',
    },
    customizable: [
      'Dos instancias independientes en un mismo espacio (ej. Instancia 1: Río de Janeiro · Instancia 2: Salvador dentro de Brasil)',
      'Titular, subtítulo breve, etiqueta de destino y miniatura/logo por cada instancia',
      'URL de destino propia para cada instancia (permite derivar a landings distintas)',
      'Segmentación por afinidad temática en notas de destinos (ej. Caribe, Grecia, Brasil)',
    ],
    strategicValue: {
      audience: 'Agentes de viajes y lectores especializados consumiendo notas de destino con alta intención comercial',
      rationale:
        'Duplica la capacidad comunicacional de un microespacio sin saturar la lectura: permite mostrar dos destinos, hoteles o beneficios de una misma marca en ciclos limpios de 5 segundos.',
    },
    liveExampleUrl: '/kit-comercial/ejemplos#interblog-5s',
    liveExampleHint: 'Demo en vivo con rotación real cada 5s',
    keywords: [
      'interblog',
      'microespacio',
      'editorial',
      'doble instancia',
      '5 segundos',
      'rotacion',
      'rotación',
      'caribe',
      'grecia',
      'brasil',
      'rio de janeiro',
      'salvador',
    ],
  },
  {
    id: 'promo-news-modular-banner',
    tabs: ['banners-espacios'],
    categoryLabel: 'Banners y Espacios',
    badgeColor: 'blue',
    title: 'Banner Modular en Secuencia Editorial (Promo News / Blog)',
    subtitle:
      'Inserción orgánica dentro del flujo de lectura de Promo News: intercalado tras el 1.er destacado y tras el 2.do destacado.',
    mockupType: 'banner-promo-news',
    supportsViewportToggle: true,
    location: {
      ecosystem: 'Promo News / Blog (/blog)',
      placement:
        'Posición 1 inmediatamente después de la nota destacada principal y Posición 2 tras el segundo bloque destacado editorial.',
    },
    specs: {
      desktop: '1200 × 150 px (ancho de grilla editorial con opción de altura natural)',
      mobile: '720 × 240 px (versión adaptada mobile-first para lectura en celular)',
      formats: 'JPG, PNG, WEBP, GIF — Gestionado desde Configuración Blog List',
      behavior:
        'Clic directo a landing de marca, campaña o destino en nueva pestaña (target="_blank")',
    },
    customizable: [
      'Creatividad Desktop y creatividad Mobile diferenciadas por slot',
      'Selección de posición dentro de la secuencia editorial (Slot 1 y Slot 2)',
      'URL de destino con seguimiento UTM y texto alternativo',
      'Encendido o pausa inmediata sin modificar las notas editoriales',
    ],
    strategicValue: {
      audience:
        'Lectores especializados de la industria turística, prensa del sector y profesionales B2B',
      rationale:
        'Captura la atención en el pico de lectura editorial, integrando la marca en contexto de noticias de alto interés para el trade.',
    },
    liveExampleUrl: '/blog',
    liveExampleHint: 'Promo News / Blog en vivo',
    keywords: [
      'promo news',
      'blog',
      'secuencia editorial',
      'destacado',
      'banner modular',
      'news',
      'desktop',
      'mobile',
    ],
  },
  {
    id: 'impact-banner-native',
    tabs: ['banners-impacto'],
    categoryLabel: 'Banners de Impacto',
    badgeColor: 'green',
    title: 'ImpactBanner — Módulo Nativo Personalizable',
    subtitle:
      'Bloque promocional de alto contraste armado 100% desde la plataforma, sin necesidad de diseñar una pieza gráfica estática externa.',
    mockupType: 'impact-banner',
    supportsViewportToggle: true,
    location: {
      ecosystem:
        'Web Institucional (/) · Páginas de Servicios · Landing de Comunidad (/comunidad)',
      placement:
        'Franja destacada de conversión entre secciones estratégicas, adaptable en layout centrado o dividido (split).',
    },
    specs: {
      desktop: 'Ancho completo adaptable (altura natural, compacta, media o amplia)',
      mobile:
        'Diseño fluido 100% mobile-first con reordenamiento automático de textos, logo y botones',
      formats:
        'Módulo nativo CMS (sin depender de banner estático; admite fondo SVG, foto o video + logo PNG/SVG)',
      behavior: 'Hasta doble CTA (botón principal + botón secundario) con enlaces internos o externos',
    },
    customizable: [
      'Estilo de fondo: degradado institucional, color sólido de marca, preset SVG o imagen con overlay configurable (0 a 95)',
      'Badge superior de categoría o campaña',
      'Titular principal (Baloo Da 2) y bajada comercial (Roboto)',
      'Gráfico secundario o logotipo de la marca anunciante',
      'Hasta 2 botones CTA diferenciados (primario y secundario)',
    ],
    strategicValue: {
      audience:
        'Marcas turísticas, cadenas hoteleras, destinos y agencias visitantes del ecosistema Promovêre',
      rationale:
        'Permite lanzar acciones comerciales, invitaciones a eventos o lanzamientos en minutos con tipografía nítida en cualquier pantalla y excelente legibilidad móvil.',
    },
    liveExampleUrl: '/comunidad',
    liveExampleHint: 'Landing Comunidad en vivo',
    keywords: [
      'impact banner',
      'impactbanner',
      'nativo',
      'overlay',
      'cta',
      'degradado',
      'badge',
      'personalizable',
      'doble cta',
    ],
  },
  {
    id: 'rep-card-modal',
    tabs: ['representaciones'],
    categoryLabel: 'Cards de REPs',
    badgeColor: 'anthracite',
    title: 'Card de Representación (REPs) + Pop-up Comercial + Landing Comunidad',
    subtitle:
      'Presencia integral para marcas y destinos representados: vidriera institucional, ficha desplegable en modal y espacio dedicado en Comunidad.',
    mockupType: 'rep-card',
    secondaryViewLabel: ['Card en Vidriera', 'Pop-up Comercial'],
    location: {
      ecosystem:
        'Web Institucional (/ · sección Representaciones) y Comunidad (/comunidad/marcas/[slug])',
      placement:
        'Grilla principal de Representaciones en portada, modal comercial al hacer clic y landing dedicada dentro del ecosistema Comunidad.',
    },
    specs: {
      desktop: 'Card modular en grilla responsive + Modal comercial centrado + Landing completa',
      mobile: 'Tarjeta apilada 100% táctil y modal adaptado a pantalla móvil (375px–390px) sin desbordes',
      formats:
        'Logotipo oficial (SVG/PNG transparente) + fotografía destacada (WebP/JPG) + datos estructurados',
      behavior:
        'Despliegue inmediato de pop-up comercial y navegación hacia la landing de marca en Comunidad',
    },
    customizable: [
      'Etiqueta de servicio y etiqueta diferencial de posicionamiento',
      'Nombre de marca/destino, ubicación geográfica y descripción comercial',
      'Métricas y contadores destacados (propiedades, habitaciones, alcance, hitos)',
      'Logotipo oficial, imagen principal y enlace a su landing dedicada en Comunidad',
    ],
    strategicValue: {
      audience:
        'Operadores mayoristas, agencias minoristas, prensa y marcas B2B que buscan aliados estratégicos',
      rationale:
        'Combina reconocimiento instantáneo de marca en la Home con profundidad informativa en un clic, conectando directamente con las herramientas comerciales de Comunidad.',
    },
    liveExampleUrl: '/#representaciones',
    liveExampleHint: 'Vidriera de REPs en vivo',
    keywords: [
      'rep',
      'reps',
      'representaciones',
      'card',
      'modal',
      'popup',
      'vidriera',
      'metricas',
      'landing',
      'marcas',
    ],
  },
  {
    id: 'campaign-card-ecosystem',
    tabs: ['campanas'],
    categoryLabel: 'Campañas y Marcas',
    badgeColor: 'green',
    title: 'Cards de Campañas + Banco de Piezas + Vidriera Promo Select',
    subtitle:
      'Formato pensado para activaciones de temporada, lanzamientos y presencia comercial conectada con las herramientas de venta de las agencias.',
    mockupType: 'campaign-card',
    secondaryViewLabel: ['Card de Campaña', 'Banco de Piezas y Promo Select'],
    location: {
      ecosystem:
        'Web Institucional (sección Campañas) y Portal Trade Comunidad (/comunidad/dashboard)',
      placement:
        'Grilla de Campañas activas + distribución de placas descargables en Banco de Piezas y accesos destacados en Promo Select.',
    },
    specs: {
      desktop: 'Card con logo 100% del ancho arriba + galería de placas y accesos Promo Select',
      mobile: 'Tarjeta vertical limpia optimizada para consulta rápida desde celular',
      formats:
        'Logo horizontal superior (SVG/PNG) + piezas descargables para redes y WhatsApp (JPG/PNG/PDF)',
      behavior:
        'Exposición institucional y descarga directa de materiales listos para que las agencias vendan',
    },
    customizable: [
      'Logo de marca/campaña a 100% del ancho en la cabecera de la card',
      'Título de marca o campaña, subtítulo de categoría y descripción comercial',
      'Placas y piezas listas para compartir en el Banco de Piezas de Comunidad',
      'Enlaces directos y destacados en la vidriera Promo Select dentro del Portal Trade',
    ],
    strategicValue: {
      audience:
        'Agencias minoristas y operadores mayoristas activos en el Portal Trade de Comunidad',
      rationale:
        'No solo genera recordación de marca: entrega materiales listos para publicar y vender, multiplicando el alcance de la campaña a través de la red de agencias.',
    },
    liveExampleUrl: '/servicios/marketing-turistico',
    liveExampleHint: 'Campañas y activaciones en vivo',
    keywords: [
      'campañas',
      'campanas',
      'marcas',
      'banco de piezas',
      'placas',
      'promo select',
      'logo',
      'comunidad',
      'trade',
    ],
  },
];

const INTERBLOG_INSTANCES = [
  {
    id: 'rio',
    country: 'Brasil',
    destination: 'Río de Janeiro',
    badge: 'Instancia 1 de 2 · Brasil',
    headline: 'Río de Janeiro: conectividad directa y hotelería icónica frente al mar',
    copy: 'Propuesta comercial enfocada en escapadas urbanas, playas emblemáticas y experiencias culturales para el trade LATAM.',
    accentBg: 'from-[#1b87c7] to-[#156ea3]',
    pillBg: 'bg-[#1b87c7]',
    cta: 'Explorar Río',
  },
  {
    id: 'salvador',
    country: 'Brasil',
    destination: 'Salvador',
    badge: 'Instancia 2 de 2 · Brasil',
    headline: 'Salvador de Bahía: resorts all-inclusive, historia y cultura bahiana',
    copy: 'Segunda propuesta en el mismo espacio editorial para ampliar cobertura regional con mensaje y enlace propio.',
    accentBg: 'from-[#3cac59] to-[#2e8b46]',
    pillBg: 'bg-[#3cac59]',
    cta: 'Explorar Salvador',
  },
];

function InterblogRotatorWireframe({ viewport }: { viewport: 'desktop' | 'mobile' }) {
  const isMobile = viewport === 'mobile';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoveredOrTouched, setIsHoveredOrTouched] = useState(false);

  const effectivelyPaused = isPaused || isHoveredOrTouched;

  useEffect(() => {
    if (effectivelyPaused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % INTERBLOG_INSTANCES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [effectivelyPaused]);

  const current = INTERBLOG_INSTANCES[activeIndex];

  return (
    <div
      className={`mx-auto transition-all duration-300 ${isMobile ? 'max-w-[290px]' : 'w-full'}`}
    >
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
          <span className="font-semibold truncate">Flujo Editorial · Notas Caribe / Grecia</span>
          <span className="inline-flex items-center gap-1 font-mono text-[9.5px] text-white/85 shrink-0">
            <Timer className="w-3 h-3 text-[#3cac59]" />
            Ciclo 5s
          </span>
        </div>

        <div className="p-3 space-y-2.5 bg-[#f9f9f9]">
          {/* Contexto nota editorial superior */}
          <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                Nota editorial · Caribe / Grecia
              </span>
              <span className="text-[9px] text-slate-400">Promo News</span>
            </div>
            <div className="h-2 w-4/5 rounded bg-slate-300" />
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-3/4 rounded bg-slate-100" />
          </div>

          {/* Microespacio Interblog con doble instancia a 5s */}
          <div
            onMouseEnter={() => setIsHoveredOrTouched(true)}
            onMouseLeave={() => setIsHoveredOrTouched(false)}
            onTouchStart={() => setIsHoveredOrTouched(true)}
            onTouchEnd={() => setIsHoveredOrTouched(false)}
            className="rounded-xl border-2 border-dashed border-[#1b87c7] bg-white p-2.5 shadow-xs space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[9.5px] font-bold uppercase tracking-wide">
                Espacio Interblog · 2 Instancias (5s)
              </span>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Reanudar rotación cada 5 segundos' : 'Pausar rotación'}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 bg-[#f9f9f9] hover:bg-slate-100 text-[10px] font-semibold text-[#4d4e4f] cursor-pointer"
              >
                {isPaused ? <Play className="w-3 h-3 text-[#3cac59]" /> : <Pause className="w-3 h-3 text-[#1b87c7]" />}
                <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
              </button>
            </div>

            {/* Tarjeta activa de la instancia */}
            <div
              className={`rounded-lg bg-gradient-to-r ${current.accentBg} text-white p-3 transition-all duration-300`}
            >
              <div
                className={`flex gap-2.5 ${
                  isMobile ? 'flex-col' : 'items-center justify-between'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-white/20 text-[9.5px] font-bold uppercase tracking-wider">
                    {current.badge}
                  </span>
                  <div className="font-heading text-xs sm:text-sm font-bold leading-snug">
                    {current.headline}
                  </div>
                  <p className="text-[10.5px] text-white/90 leading-relaxed">{current.copy}</p>
                </div>

                <span className="self-start sm:self-center shrink-0 px-2.5 py-1.5 rounded-lg bg-white text-[#4d4e4f] text-[10.5px] font-bold shadow-xs">
                  {current.cta} →
                </span>
              </div>
            </div>

            {/* Selector manual de instancias + estado de pausa */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1.5">
                {INTERBLOG_INSTANCES.map((inst, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                        selected
                          ? `${inst.pillBg} text-white`
                          : 'bg-[#f9f9f9] text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}. {inst.destination}
                    </button>
                  );
                })}
              </div>
              <span className="text-[9.5px] text-slate-500">
                {effectivelyPaused ? 'En pausa (hover/control)' : 'Rotando cada 5s'}
              </span>
            </div>
          </div>

          {/* Contexto nota editorial inferior */}
          <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1 opacity-75">
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-5/6 rounded bg-slate-200" />
            <div className="h-1.5 w-2/3 rounded bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SpaceWireframe({
  type,
  viewport,
  secondaryMode,
}: {
  type: MockupType;
  viewport: 'desktop' | 'mobile';
  secondaryMode: boolean;
}) {
  const isMobile = viewport === 'mobile';

  if (type === 'interblog-rotator') {
    return <InterblogRotatorWireframe viewport={viewport} />;
  }

  if (type === 'mini-banner-impact') {
    return (
      <div
        className={`mx-auto transition-all duration-300 ${
          isMobile ? 'max-w-[290px]' : 'w-full'
        }`}
      >
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
            <span className="font-semibold">Comparativa de Altura · Estándar vs. Mini</span>
            <span className="font-mono text-[9.5px] text-white/75">
              {isMobile ? '375px Mobile-First' : '1200px Desktop'}
            </span>
          </div>

          <div className="p-3.5 space-y-3 bg-[#f9f9f9]">
            {/* Referencia estándar (100% alto) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                <span>Referencia: Banner de Alto Impacto Estándar</span>
                <span>100% alto</span>
              </div>
              <div
                className={`rounded-lg bg-slate-200/80 border border-slate-300 flex items-center justify-center text-[11px] font-medium text-slate-500 ${
                  isMobile ? 'h-28 px-3 text-center' : 'h-24 px-4'
                }`}
              >
                Bloque de Alto Impacto Estándar (altura completa)
              </div>
            </div>

            {/* Mini Banner (Mitad de alto ~50%) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#2f8f47]">
                <span>Mini Banner de Alto Impacto</span>
                <span>~50% alto (Mitad)</span>
              </div>
              <div
                className={`rounded-lg border-2 border-dashed border-[#3cac59] bg-gradient-to-r from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white flex ${
                  isMobile
                    ? 'flex-col items-start gap-2 p-3'
                    : 'items-center justify-between gap-3 px-4 py-3'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-white/85">
                    Marca / Campaña · Formato Compacto
                  </div>
                  <div className="font-heading text-xs sm:text-sm font-bold leading-snug">
                    Presencia de alto impacto en la mitad de altura
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-md bg-white text-[#4d4e4f] text-[10.5px] font-bold">
                  Ver más →
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'banner-comunidad-news') {
    return (
      <div
        className={`mx-auto transition-all duration-300 ${
          isMobile ? 'max-w-[290px]' : 'w-full'
        }`}
      >
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
            </div>
            <span className="font-mono text-[9.5px] text-white/75 truncate">
              promovere.com.ar/comunidad · /prensa
            </span>
          </div>

          <div className="p-3.5 space-y-3 bg-[#f9f9f9]">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1.5 flex-1">
                <div className="h-2.5 w-24 rounded bg-slate-300" />
                <div className="h-2 w-40 max-w-full rounded bg-slate-200" />
              </div>
              {!isMobile && <div className="h-6 w-20 rounded-md bg-slate-200" />}
            </div>

            <div className="relative rounded-lg border-2 border-dashed border-[#1b87c7] bg-gradient-to-r from-[#1b87c7]/15 via-[#1b87c7]/10 to-[#3cac59]/15 p-3 text-center">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1b87c7] text-white text-[9.5px] font-bold uppercase tracking-wider mb-1.5">
                Espacio Comercial · Full-Width
              </span>
              <div
                className={`flex items-center justify-center rounded-md bg-white/90 border border-[#1b87c7]/30 text-[#1b87c7] font-semibold ${
                  isMobile ? 'h-20 px-2 text-[11px]' : 'h-14 px-4 text-xs'
                }`}
              >
                {isMobile
                  ? 'Banner Mobile 720 × 240 px (Mobile-First)'
                  : 'Banner Desktop 1200 × 150 px (Ancho Completo · Altura Natural)'}
              </div>
              <div className="mt-1.5 text-[10px] text-[#4d4e4f]/75">
                3 slots en Comunidad · Slots dedicados en Prensa y Contenidos
              </div>
            </div>

            <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {[1, 2, 3].slice(0, isMobile ? 2 : 3).map((n) => (
                <div
                  key={n}
                  className="rounded-lg bg-white border border-slate-200 p-2 space-y-1.5"
                >
                  <div className="h-8 rounded bg-slate-100" />
                  <div className="h-2 w-3/4 rounded bg-slate-200" />
                  <div className="h-1.5 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'banner-promo-news') {
    return (
      <div
        className={`mx-auto transition-all duration-300 ${
          isMobile ? 'max-w-[290px]' : 'w-full'
        }`}
      >
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
            </div>
            <span className="font-mono text-[9.5px] text-white/75">promovere.com.ar/blog</span>
          </div>

          <div className="p-3.5 space-y-2.5 bg-[#f9f9f9]">
            <div className="rounded-lg bg-white border border-slate-200 p-2.5 flex items-center gap-2.5">
              <div className="w-14 h-10 rounded bg-slate-200 shrink-0" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="text-[9.5px] font-bold uppercase text-slate-400">
                  1.er Destacado Editorial
                </div>
                <div className="h-2 w-4/5 rounded bg-slate-300" />
                <div className="h-1.5 w-3/5 rounded bg-slate-200" />
              </div>
            </div>

            <div className="rounded-lg border-2 border-dashed border-[#1b87c7] bg-[#1b87c7]/10 px-3 py-2 text-center">
              <div className="text-[10px] font-bold text-[#1b87c7] uppercase tracking-wide">
                Slot 1 · Banner tras 1.er Destacado
              </div>
              <div className="text-[10px] text-[#4d4e4f]/75 mt-0.5">
                {isMobile ? '720 × 240 px Mobile' : '1200 × 150 px Desktop'}
              </div>
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-2.5 flex items-center gap-2.5">
              <div className="w-14 h-10 rounded bg-slate-200 shrink-0" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="text-[9.5px] font-bold uppercase text-slate-400">
                  2.do Destacado Editorial
                </div>
                <div className="h-2 w-3/4 rounded bg-slate-300" />
                <div className="h-1.5 w-1/2 rounded bg-slate-200" />
              </div>
            </div>

            <div className="rounded-lg border-2 border-dashed border-[#3cac59] bg-[#3cac59]/10 px-3 py-2 text-center">
              <div className="text-[10px] font-bold text-[#2f8f47] uppercase tracking-wide">
                Slot 2 · Banner tras 2.do Destacado
              </div>
              <div className="text-[10px] text-[#4d4e4f]/75 mt-0.5">
                {isMobile ? '720 × 240 px Mobile' : '1200 × 150 px Desktop'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'impact-banner') {
    return (
      <div
        className={`mx-auto transition-all duration-300 ${
          isMobile ? 'max-w-[290px]' : 'w-full'
        }`}
      >
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white/30" />
              <span className="w-2 h-2 rounded-full bg-white/30" />
            </div>
            <span className="font-mono text-[9.5px] text-white/75">
              Bloque ImpactBanner · Overlay 0–95
            </span>
          </div>

          <div className="p-3.5 bg-[#f9f9f9]">
            <div
              className={`relative rounded-xl overflow-hidden border-2 border-dashed border-[#3cac59] bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white ${
                isMobile ? 'p-4 text-center' : 'p-5'
              }`}
            >
              <div
                className={`flex gap-4 ${
                  isMobile ? 'flex-col items-center' : 'items-center justify-between'
                }`}
              >
                <div className={isMobile ? 'space-y-2' : 'space-y-2 max-w-[65%]'}>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[9.5px] font-bold uppercase tracking-wider">
                    Badge Personalizable
                  </span>
                  <div className="font-heading text-base font-bold leading-snug">
                    Titular de alto impacto editable desde /admin
                  </div>
                  <p className="text-[11px] text-white/90 leading-relaxed">
                    Bajada comercial con contraste garantizado mediante overlay configurable (0 a
                    95).
                  </p>
                  <div
                    className={`flex flex-wrap gap-2 pt-1 ${
                      isMobile ? 'justify-center' : 'justify-start'
                    }`}
                  >
                    <span className="px-3 py-1 rounded-lg bg-[#3cac59] text-white text-[10.5px] font-bold shadow-sm">
                      CTA Principal
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-white/15 border border-white/40 text-white text-[10.5px] font-semibold">
                      CTA Secundario
                    </span>
                  </div>
                </div>

                <div className="shrink-0 w-24 h-20 rounded-lg bg-white/15 border border-white/30 flex flex-col items-center justify-center p-2 text-center">
                  <Sparkles className="w-5 h-5 text-white mb-1" />
                  <span className="text-[9.5px] font-semibold text-white/90 leading-tight">
                    Logo / Gráfico Secundario
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'rep-card') {
    return (
      <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
          <span className="font-semibold truncate">
            {secondaryMode ? 'Pop-up / Modal Comercial REP' : 'Vidriera Institucional · REPs'}
          </span>
          <span className="font-mono text-[9.5px] text-white/75 shrink-0">
            {secondaryMode ? 'Clic → Modal' : '/#representaciones'}
          </span>
        </div>

        <div className="p-3.5 sm:p-4 bg-[#f9f9f9]">
          {!secondaryMode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border-2 border-[#1b87c7] bg-white p-3.5 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[9.5px] font-bold uppercase">
                    Vê REPS®
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#3cac59]/10 text-[#2f8f47] text-[9.5px] font-bold">
                    Diferencial
                  </span>
                </div>
                <div className="h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[11px] font-bold text-[#4d4e4f]">
                  Logo Oficial Marca / Destino
                </div>
                <div>
                  <div className="text-xs font-bold text-[#4d4e4f]">Nombre de la Representación</div>
                  <div className="text-[10.5px] text-slate-500">
                    Ubicación · Región LATAM / Caribe
                  </div>
                </div>
                <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-[#1b87c7]">
                  <span>Ver ficha comercial</span>
                  <span>→</span>
                </div>
              </div>

              <div className="hidden sm:block rounded-xl border border-slate-200 bg-white/70 p-3.5 space-y-2.5 opacity-60">
                <div className="flex items-center justify-between">
                  <div className="h-3.5 w-14 rounded-full bg-slate-200" />
                  <div className="h-3.5 w-14 rounded-full bg-slate-200" />
                </div>
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="space-y-1">
                  <div className="h-2.5 w-3/4 rounded bg-slate-200" />
                  <div className="h-2 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-[#1b87c7] bg-white p-3.5 sm:p-4 shadow-md space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#1b87c7] text-white text-[9.5px] font-bold uppercase">
                    Servicio REP
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#3cac59]/15 text-[#2f8f47] text-[9.5px] font-bold">
                    Etiqueta Diferencial
                  </span>
                </div>
                <span className="text-[10px] text-slate-500">Ubicación destacada</span>
              </div>
              <div className="space-y-1">
                <div className="font-heading text-sm font-bold text-[#4d4e4f]">
                  Ficha Comercial en Pop-up + Landing en Comunidad
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Descripción comercial completa de la marca o destino, propuesta de valor para el
                  trade y contadores de impacto.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['Propiedades', 'Habitaciones', 'Alcance B2B'].map((metric) => (
                  <div
                    key={metric}
                    className="rounded-lg bg-[#f9f9f9] border border-slate-200 p-2 text-center"
                  >
                    <div className="text-xs font-bold text-[#1b87c7]">+ KPI</div>
                    <div className="text-[9.5px] text-slate-500 truncate">{metric}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1 text-[10.5px] font-semibold text-[#3cac59]">
                <span className="truncate">+ Landing en /comunidad/marcas/[slug]</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-[#4d4e4f] text-white/80 text-[10px]">
        <span className="font-semibold truncate">
          {secondaryMode ? 'Comunidad · Banco de Piezas y Promo Select' : 'Grilla de Campañas'}
        </span>
        <span className="font-mono text-[9.5px] text-white/75 shrink-0">
          {secondaryMode ? '/comunidad/dashboard' : '/#campanas'}
        </span>
      </div>

      <div className="p-3.5 sm:p-4 bg-[#f9f9f9]">
        {!secondaryMode ? (
          <div className="max-w-sm mx-auto rounded-xl border-2 border-[#3cac59] bg-white overflow-hidden shadow-sm">
            <div className="h-20 bg-gradient-to-r from-[#4d4e4f]/5 via-[#1b87c7]/10 to-[#3cac59]/10 border-b border-slate-200 flex items-center justify-center px-4 text-center">
              <span className="text-xs font-bold text-[#4d4e4f] tracking-wide uppercase">
                Logo 100% del Ancho Arriba
              </span>
            </div>
            <div className="p-3.5 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#3cac59]">
                Subtítulo de Categoría
              </div>
              <div className="font-heading text-sm font-bold text-[#4d4e4f]">
                Nombre de Marca / Campaña
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Descripción comercial enfocada en el objetivo de la activación y su propuesta para
                el mercado latinoamericano.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border-2 border-[#1b87c7] bg-white p-3.5 space-y-2">
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[9.5px] font-bold uppercase">
                Banco de Piezas / Placas
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="h-14 rounded-md bg-[#1b87c7]/15 border border-[#1b87c7]/30 flex items-center justify-center text-[9.5px] font-semibold text-[#1b87c7] text-center px-1">
                  Placa IG / Feed
                </div>
                <div className="h-14 rounded-md bg-[#3cac59]/15 border border-[#3cac59]/30 flex items-center justify-center text-[9.5px] font-semibold text-[#2f8f47] text-center px-1">
                  Placa Story / WA
                </div>
              </div>
              <p className="text-[10.5px] text-slate-600">
                Materiales descargables para que agencias minoristas promocionen tu marca.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#3cac59] bg-white p-3.5 space-y-2">
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#3cac59]/10 text-[#2f8f47] text-[9.5px] font-bold uppercase">
                Vidriera Promo Select
              </span>
              <div className="space-y-1.5">
                <div className="rounded-md bg-[#f9f9f9] border border-slate-200 px-2.5 py-1.5 text-[10.5px] font-semibold text-[#4d4e4f] flex items-center justify-between gap-2">
                  <span className="truncate">Acceso destacado de campaña</span>
                  <ExternalLink className="w-3 h-3 text-[#3cac59] shrink-0" />
                </div>
                <div className="rounded-md bg-[#f9f9f9] border border-slate-200 px-2.5 py-1.5 text-[10.5px] font-semibold text-[#4d4e4f] flex items-center justify-between gap-2">
                  <span className="truncate">Catálogo / Landing promocional</span>
                  <ExternalLink className="w-3 h-3 text-[#3cac59] shrink-0" />
                </div>
              </div>
              <p className="text-[10.5px] text-slate-600">
                Ubicación curada dentro del Portal Trade de Comunidad Promovêre.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function KitComercialClient() {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  // Mobile-First: arrancamos priorizando vista Mobile en dispositivos móviles y permitiendo alternar Mobile / Desktop
  const [viewportByCard, setViewportByCard] = useState<Record<string, 'desktop' | 'mobile'>>({});
  const [secondaryViewByCard, setSecondaryViewByCard] = useState<Record<string, boolean>>({});

  const filteredSpaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMMERCIAL_SPACES.filter((space) => {
      if (activeTab !== 'all' && !space.tabs.includes(activeTab)) return false;
      if (!q) return true;
      const searchable = [
        space.title,
        space.subtitle,
        space.categoryLabel,
        space.location.ecosystem,
        space.location.placement,
        space.specs.desktop,
        space.specs.mobile,
        space.specs.formats,
        space.specs.behavior,
        space.strategicValue.audience,
        space.strategicValue.rationale,
        ...space.customizable,
        ...space.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [activeTab, searchQuery]);

  const countsByTab = useMemo(() => {
    const counts: Record<TabId, number> = {
      all: COMMERCIAL_SPACES.length,
      'banners-espacios': 0,
      'banners-impacto': 0,
      representaciones: 0,
      campanas: 0,
    };
    for (const s of COMMERCIAL_SPACES) {
      for (const t of s.tabs) {
        counts[t] += 1;
      }
    }
    return counts;
  }, []);

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard no disponible
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] flex flex-col overflow-x-hidden">
      {/* Cabecera ejecutiva mobile-first (sin alterar Navbar global) */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <img
              src="/assets/SVG/logo-principal.svg"
              alt="Promovêre"
              className="h-7 sm:h-9 w-auto"
            />
            <span className="hidden sm:inline-block h-6 w-px bg-slate-200" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] sm:text-xs font-semibold">
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span>Kit Comercial</span>
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-[#f9f9f9] text-xs sm:text-sm font-medium text-[#4d4e4f] transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-[#3cac59]" />
                  <span className="text-[#2f8f47]">Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>

            <Link
              href="/#contacto"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#33974d] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
            >
              <span>Contacto comercial</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero ejecutivo */}
      <section className="relative overflow-hidden bg-[#4d4e4f] text-white">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 25%, #1b87c7 0%, transparent 45%), radial-gradient(circle at 82% 75%, #3cac59 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-semibold tracking-wide text-white/90">
              Guía interactiva Mobile-First · Anunciantes y equipo comercial
            </span>
            <h1 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-white">
              Espacios Comerciales en el Ecosistema Promovêre
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Explorá en contexto todos los formatos disponibles en la web institucional, News y
              Comunidad Trade — incluyendo el Mini Banner de mitad de alto y el Espacio Interblog
              con doble instancia cada 5 segundos.
            </p>
          </div>
        </div>
      </section>

      {/* Barra sticky de Tabs + Buscador */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Categorías de espacios comerciales"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1b87c7] text-white shadow-sm'
                      : 'bg-[#f9f9f9] text-[#4d4e4f] hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {countsByTab[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Buscador rápido */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar formato, interblog, mini banner…"
              aria-label="Buscar espacios comerciales"
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:outline-none focus:border-[#1b87c7] text-sm text-[#4d4e4f]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#4d4e4f] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Catálogo de Espacios en Contexto */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6 sm:space-y-8">
        {filteredSpaces.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-10 text-center space-y-2">
            <h2 className="font-heading text-xl font-bold text-[#4d4e4f]">
              No encontramos espacios para esa búsqueda
            </h2>
            <p className="text-sm text-slate-500">
              Probá limpiando el filtro o cambiando de pestaña para ver todos los formatos
              disponibles.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
              }}
              className="mt-2 inline-flex items-center px-4 py-2 rounded-xl bg-[#1b87c7] text-white text-sm font-semibold cursor-pointer"
            >
              Ver todos los espacios
            </button>
          </div>
        ) : (
          filteredSpaces.map((space) => {
            const viewport = viewportByCard[space.id] || 'mobile';
            const secondaryMode = Boolean(secondaryViewByCard[space.id]);
            const badgeStyle =
              space.badgeColor === 'green'
                ? 'bg-[#3cac59]/12 text-[#2f8f47] border-[#3cac59]/25'
                : space.badgeColor === 'anthracite'
                  ? 'bg-[#4d4e4f]/10 text-[#4d4e4f] border-[#4d4e4f]/20'
                  : 'bg-[#1b87c7]/12 text-[#1b87c7] border-[#1b87c7]/25';

            return (
              <article
                key={space.id}
                className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Card Header */}
                <div className="px-4 sm:px-7 py-4 sm:py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3.5">
                  <div className="space-y-1.5 min-w-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}
                    >
                      {space.categoryLabel}
                    </span>
                    <h2 className="font-heading text-lg sm:text-2xl font-bold text-[#4d4e4f] leading-snug">
                      {space.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
                      {space.subtitle}
                    </p>
                  </div>

                  {/* Controles de vista en contexto (Mobile primero por enfoque Mobile-First) */}
                  {space.supportsViewportToggle ? (
                    <div className="inline-flex self-start rounded-xl border border-slate-200 bg-[#f9f9f9] p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setViewportByCard((prev) => ({ ...prev, [space.id]: 'mobile' }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          viewport === 'mobile'
                            ? 'bg-white text-[#1b87c7] shadow-xs'
                            : 'text-slate-500 hover:text-[#4d4e4f]'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>Mobile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setViewportByCard((prev) => ({ ...prev, [space.id]: 'desktop' }))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          viewport === 'desktop'
                            ? 'bg-white text-[#1b87c7] shadow-xs'
                            : 'text-slate-500 hover:text-[#4d4e4f]'
                        }`}
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>Desktop</span>
                      </button>
                    </div>
                  ) : space.secondaryViewLabel ? (
                    <div className="inline-flex flex-wrap self-start rounded-xl border border-slate-200 bg-[#f9f9f9] p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSecondaryViewByCard((prev) => ({ ...prev, [space.id]: false }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          !secondaryMode
                            ? 'bg-white text-[#1b87c7] shadow-xs'
                            : 'text-slate-500 hover:text-[#4d4e4f]'
                        }`}
                      >
                        {space.secondaryViewLabel[0]}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSecondaryViewByCard((prev) => ({ ...prev, [space.id]: true }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          secondaryMode
                            ? 'bg-white text-[#1b87c7] shadow-xs'
                            : 'text-slate-500 hover:text-[#4d4e4f]'
                        }`}
                      >
                        {space.secondaryViewLabel[1]}
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* Body: Mockup En Contexto + Ficha Técnica */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 p-4 sm:p-7">
                  {/* Mockup interactivo */}
                  <div className="lg:col-span-5 flex flex-col justify-center bg-[#f9f9f9] rounded-xl border border-slate-200/80 p-3.5 sm:p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                      Vista en contexto
                    </div>
                    <SpaceWireframe
                      type={space.mockupType}
                      viewport={viewport}
                      secondaryMode={secondaryMode}
                    />
                  </div>

                  {/* Ficha Técnica */}
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 p-4 space-y-1.5">
                      <h3 className="font-heading text-sm font-bold text-[#1b87c7] uppercase tracking-wide">
                        Ubicación exacta
                      </h3>
                      <p className="text-xs font-semibold text-[#4d4e4f]">
                        {space.location.ecosystem}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {space.location.placement}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 p-4 space-y-1.5">
                      <h3 className="font-heading text-sm font-bold text-[#1b87c7] uppercase tracking-wide">
                        Medidas, altura y comportamiento
                      </h3>
                      <div className="space-y-1 text-xs text-slate-600 leading-relaxed">
                        <p>
                          <strong className="text-[#4d4e4f]">Desktop:</strong> {space.specs.desktop}
                        </p>
                        <p>
                          <strong className="text-[#4d4e4f]">Mobile:</strong> {space.specs.mobile}
                        </p>
                        <p>
                          <strong className="text-[#4d4e4f]">Formatos:</strong> {space.specs.formats}
                        </p>
                        <p>
                          <strong className="text-[#4d4e4f]">Comportamiento:</strong>{' '}
                          {space.specs.behavior}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 p-4 space-y-2">
                      <h3 className="font-heading text-sm font-bold text-[#3cac59] uppercase tracking-wide">
                        Qué puede intervenir el anunciante / equipo
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                        {space.customizable.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#3cac59] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 p-4 space-y-2">
                      <h3 className="font-heading text-sm font-bold text-[#4d4e4f] uppercase tracking-wide">
                        Valor comercial
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="text-[#4d4e4f]">Audiencia:</strong>{' '}
                        {space.strategicValue.audience}.
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {space.strategicValue.rationale}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pie de tarjeta: acceso directo "Ver ejemplo en vivo" */}
                <div className="px-4 sm:px-7 py-3.5 bg-[#f9f9f9]/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <span className="text-xs text-slate-500">
                    Inspeccioná este formato funcionando fuera de la maqueta:{' '}
                    <strong className="text-[#4d4e4f]">{space.liveExampleHint}</strong>
                  </span>
                  <a
                    href={space.liveExampleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#1673aa] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs shrink-0"
                  >
                    <span>Ver ejemplo en vivo</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </article>
            );
          })
        )}
      </main>

      {/* Pie discreto comercial */}
      <footer className="bg-white border-t border-slate-200 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/SVG/logo-principal.svg"
              alt="Promovêre"
              className="h-6 w-auto opacity-85"
            />
            <span>· Documento de uso comercial · No indexable</span>
          </div>
          <Link href="/#contacto" className="font-semibold text-[#1b87c7] hover:underline">
            Solicitar propuesta personalizada al equipo de Promovêre →
          </Link>
        </div>
      </footer>
    </div>
  );
}
