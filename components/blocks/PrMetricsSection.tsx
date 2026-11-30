'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Radio, TrendingUp, CalendarCheck2, Sparkles, ArrowRight, Newspaper, PlayCircle } from 'lucide-react';
import { resolveAppearance, type AppearanceData } from '@/lib/appearance';
import { getMediaUrl } from '@/lib/media';

export interface PrMetricItemCMS {
  id?: string | null;
  metricKey?: 'alcance' | 'ad_value' | 'eventos' | string | null;
  label: string;
  value: string;
  description?: string | null;
}

export interface PrMetricsPressPreviewItem {
  title?: string;
  mediaOutlet?: string;
  coverImage?: unknown;
  coverImageUrl?: string | null;
  image?: string | null;
  format?: 'nota' | 'video';
}

export interface PrMetricsSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string | null;
    title?: string | null;
    subtitle?: string | null;
    metrics?: PrMetricItemCMS[] | null;
  };
  pressItems?: PrMetricsPressPreviewItem[] | null;
}

const DEFAULT_PR_METRICS: PrMetricItemCMS[] = [
  {
    metricKey: 'alcance',
    label: 'Alcance total (impactos)',
    value: '+800.000.000',
    description:
      'Impacto editorial acumulado en prensa especializada del trade, medios masivos y audiencias digitales en LATAM.',
  },
  {
    metricKey: 'ad_value',
    label: 'Ad Value generado',
    value: 'USD +4.500.000',
    description:
      'Valorización publicitaria equivalente (AVE) generada a través de notas, entrevistas y menciones orgánicas.',
  },
  {
    metricKey: 'eventos',
    label: 'Notas y entrevistas en medios de B2B y B2C en Latam',
    value: '+500',
    description:
      'Coberturas en prensa del trade, medios masivos, entrevistas audiovisuales y activaciones de relaciones públicas.',
  },
];

function getMetricIcon(metricKey?: string | null) {
  switch (metricKey) {
    case 'ad_value':
      return TrendingUp;
    case 'eventos':
      return CalendarCheck2;
    case 'alcance':
    default:
      return Radio;
  }
}

interface ParsedMetricNumber {
  prefix: string;
  target: number;
  suffix: string;
  decimals: number;
  decimalChar: '.' | ',';
  thousandsSep: '.' | ',' | '';
}

function parseMetricValue(raw: string): ParsedMetricNumber | null {
  const match = /^([^0-9]*)(\d[\d.,]*)(.*)$/.exec(raw.trim());
  if (!match) return null;

  const [, prefix, numToken, suffix] = match;
  const lastDot = numToken.lastIndexOf('.');
  const lastComma = numToken.lastIndexOf(',');

  let decimals = 0;
  let decimalChar: '.' | ',' = '.';
  let thousandsSep: '.' | ',' | '' = '';
  let normalized = numToken;

  if (lastDot !== -1 && lastComma !== -1) {
    // Ambos separadores presentes: el último es decimal
    if (lastComma > lastDot) {
      decimalChar = ',';
      thousandsSep = '.';
      decimals = numToken.length - lastComma - 1;
      normalized = numToken.replace(/\./g, '').replace(',', '.');
    } else {
      decimalChar = '.';
      thousandsSep = ',';
      decimals = numToken.length - lastDot - 1;
      normalized = numToken.replace(/,/g, '');
    }
  } else if (lastDot !== -1) {
    const afterLen = numToken.length - lastDot - 1;
    if (afterLen === 3 && numToken.indexOf('.') === lastDot) {
      thousandsSep = '.';
      normalized = numToken.replace(/\./g, '');
    } else if (afterLen === 3) {
      thousandsSep = '.';
      normalized = numToken.replace(/\./g, '');
    } else {
      decimalChar = '.';
      decimals = afterLen;
    }
  } else if (lastComma !== -1) {
    const afterLen = numToken.length - lastComma - 1;
    if (afterLen === 3) {
      thousandsSep = ',';
      normalized = numToken.replace(/,/g, '');
    } else {
      decimalChar = ',';
      decimals = afterLen;
      normalized = numToken.replace(',', '.');
    }
  }

  const target = Number(normalized);
  if (!Number.isFinite(target)) return null;

  return { prefix, target, suffix, decimals, decimalChar, thousandsSep };
}

function formatAnimatedNumber(value: number, spec: ParsedMetricNumber): string {
  const fixed = value.toFixed(spec.decimals);
  const [intPart, decPart] = fixed.split('.');
  const groupedInt = spec.thousandsSep
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, spec.thousandsSep)
    : intPart;
  const body = decPart !== undefined ? `${groupedInt}${spec.decimalChar}${decPart}` : groupedInt;
  return `${spec.prefix}${body}${spec.suffix}`;
}

function AnimatedMetricValue({
  rawValue,
  inView,
  reduceMotion,
}: {
  rawValue: string;
  inView: boolean;
  reduceMotion: boolean;
}) {
  const parsed = parseMetricValue(rawValue);
  const [display, setDisplay] = useState<string>(rawValue);

  useEffect(() => {
    if (!parsed || reduceMotion) {
      setDisplay(rawValue);
      return;
    }
    if (!inView) {
      setDisplay(formatAnimatedNumber(0, parsed));
      return;
    }

    let rafId = 0;
    const durationMs = 1100;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      setDisplay(progress >= 1 ? rawValue : formatAnimatedNumber(current, parsed));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [rawValue, inView, reduceMotion]);

  return <span className="tabular-nums">{display}</span>;
}

export default function PrMetricsSection({ data, pressItems }: PrMetricsSectionProps = {}) {
  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blancoHumo',
    theme: 'light',
    accentColor: 'azul',
    buttonColor: 'azul',
    badgeColor: 'verde',
  });

  const badge = data?.badge || 'Impacto de Relaciones Públicas (PR)';
  const title = data?.title || 'Métricas de PR en América Latina';
  const subtitle =
    data?.subtitle ||
    'Medimos el impacto real de cada acción de prensa, relaciones públicas y posicionamiento editorial en los mercados clave de LATAM.';

  const metrics =
    data?.metrics && data.metrics.length > 0 ? data.metrics : DEFAULT_PR_METRICS;

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 'some' });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [fallbackVisible, setFallbackVisible] = useState(false);

  // Respaldo de visibilidad para iframes (Live Preview) o viewports donde IntersectionObserver demore
  useEffect(() => {
    if (isInView || prefersReducedMotion) {
      setFallbackVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setFallbackVisible(true), 450);
    return () => window.clearTimeout(timer);
  }, [isInView, prefersReducedMotion]);

  const shouldReveal = prefersReducedMotion || isInView || fallbackVisible;

  const dividerClass = sectionAppearance.isDark
    ? 'md:divide-white/15 border-white/15'
    : 'md:divide-[#4d4e4f]/15 border-[#4d4e4f]/12';

  return (
    <section
      id="metricas-pr"
      ref={sectionRef}
      className={`py-20 md:py-28 relative overflow-hidden font-sans border-t ${dividerClass} ${sectionAppearance.bgClass}`}
    >
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo Métricas de PR"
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

      {/* Acento editorial sutil de fondo (sin cajas) */}
      {!sectionAppearance.backgroundImageUrl ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[#1b87c7]/[0.05] blur-3xl"
        />
      ) : null}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Cabecera Editorial Asimétrica */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.01, y: 14 }}
          animate={shouldReveal ? { opacity: 1, y: 0 } : { opacity: 0.01, y: 14 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end pb-10 mb-12 border-b border-current/10"
        >
          <div className="lg:col-span-7">
            {badge ? (
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-4 ${sectionAppearance.badgeClass}`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${sectionAppearance.badgeIconClass}`} />
                <span>{badge}</span>
              </div>
            ) : null}

            {title ? (
              <h2
                className={`font-heading text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.08] ${sectionAppearance.titleClass}`}
              >
                {title}
              </h2>
            ) : null}
          </div>

          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end gap-4">
            {subtitle ? (
              <p
                className={`text-sm sm:text-base leading-relaxed lg:text-right ${sectionAppearance.subtitleClass}`}
              >
                {subtitle}
              </p>
            ) : null}
          </div>
        </motion.div>

        {/* Banda Editorial de Datos Fácticos (sin tarjetas ni cajas repetitivas) */}
        <div
          className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 ${dividerClass}`}
        >
          {metrics.map((metric, idx) => {
            const Icon = getMetricIcon(metric.metricKey);
            const isGreen = idx % 2 === 1;
            const accentHex = isGreen ? '#3cac59' : '#1b87c7';
            const valueColorClass = isGreen
              ? 'text-[#3cac59]'
              : sectionAppearance.isDark
              ? 'text-white'
              : 'text-[#1b87c7]';
            const isNumeric = Boolean(parseMetricValue(metric.value || ''));

            return (
              <motion.div
                key={metric.id || `pr-metric-${idx}`}
                initial={prefersReducedMotion ? false : { opacity: 0.01, y: 18 }}
                animate={shouldReveal ? { opacity: 1, y: 0 } : { opacity: 0.01, y: 18 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  ease: 'easeOut',
                }}
                className={`py-8 md:py-4 ${
                  idx === 0
                    ? 'md:pr-8 lg:pr-10'
                    : idx === metrics.length - 1
                    ? 'md:pl-8 lg:pl-10'
                    : 'md:px-8 lg:px-10'
                } flex flex-col justify-between`}
              >
                <div>
                  {/* Línea superior de acento + metadato editorial */}
                  <div className="flex items-center gap-3 mb-5">
                    <span
                      className="h-1 w-9 rounded-full shrink-0"
                      style={{ backgroundColor: accentHex }}
                    />
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
                        sectionAppearance.isDark ? 'text-white/55' : 'text-[#4d4e4f]/55'
                      }`}
                    >
                      PR · 0{idx + 1}
                    </span>
                  </div>

                  {/* Cifra / Indicador Monumental en Baloo Da 2 */}
                  <div
                    className={`font-heading font-black tracking-tight leading-none mb-4 ${
                      isNumeric
                        ? 'text-5xl sm:text-6xl lg:text-[4rem]'
                        : 'text-3xl sm:text-4xl lg:text-[2.75rem]'
                    } ${valueColorClass}`}
                  >
                    <AnimatedMetricValue
                      rawValue={metric.value || 'A definir'}
                      inView={shouldReveal}
                      reduceMotion={prefersReducedMotion}
                    />
                  </div>

                  {/* Etiqueta del Indicador */}
                  <h3
                    className={`font-heading text-xl sm:text-2xl font-bold mb-2.5 leading-snug ${sectionAppearance.titleClass}`}
                  >
                    {metric.label}
                  </h3>

                  {/* Descripción en Roboto */}
                  {metric.description ? (
                    <p
                      className={`text-sm leading-relaxed font-sans ${sectionAppearance.bodyClass}`}
                    >
                      {metric.description}
                    </p>
                  ) : null}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Barra visual compacta con miniatura multimedia hacia Prensa y Apariciones */}
        {(() => {
          const featuredPress = Array.isArray(pressItems) && pressItems.length > 0 ? pressItems[0] : null;
          const thumbUrl = featuredPress
            ? getMediaUrl(
                featuredPress.coverImage,
                featuredPress.coverImageUrl || featuredPress.image || '',
              )
            : '';

          return (
            <div className="mt-12 pt-8 border-t border-current/10">
              <Link
                href="/prensa"
                className={`group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 p-4 sm:p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 no-underline ${
                  sectionAppearance.isDark
                    ? 'bg-white/10 border-white/15 hover:bg-white/15 text-white'
                    : 'bg-white border-gray-200/90 hover:border-[#1b87c7]/40 shadow-xs hover:shadow-md text-[#4d4e4f]'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-24 h-16 sm:w-28 sm:h-16 rounded-xl overflow-hidden bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] shrink-0 shadow-xs">
                    {thumbUrl ? (
                      <Image
                        src={thumbUrl}
                        alt={featuredPress?.title || 'Prensa y Apariciones Promovêre'}
                        fill
                        unoptimized
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white">
                        <Newspaper className="w-6 h-6" />
                      </div>
                    )}
                    <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center">
                      <PlayCircle className="w-3.5 h-3.5 text-white" />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1b87c7] mb-0.5 font-sans">
                      <Newspaper
                        className={`w-3.5 h-3.5 ${
                          sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
                        }`}
                      />
                      <span>Prensa y Apariciones</span>
                    </span>
                    <h4
                      className={`font-heading text-base sm:text-lg font-bold leading-snug truncate ${
                        sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
                      }`}
                    >
                      Notas en medios especializados, entrevistas y coberturas audiovisuales
                    </h4>
                    {featuredPress?.title ? (
                      <p
                        className={`text-xs truncate mt-0.5 font-sans ${
                          sectionAppearance.isDark ? 'text-white/75' : 'text-[#4d4e4f]/70'
                        }`}
                      >
                        Destacado: {featuredPress.title}
                      </p>
                    ) : null}
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1b87c7] group-hover:bg-[#156d9f] text-white text-xs sm:text-sm font-bold shrink-0 shadow-sm transition-colors font-sans">
                  <span>Ver Prensa y Apariciones</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
