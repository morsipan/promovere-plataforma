'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Hash,
  Loader2,
  MessageSquare,
  RefreshCw,
  Share2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type {
  SocialCopyGenerationResult,
  SocialPlatform,
} from '@/app/api/ai/social-copy/route';

export interface SavedSocialCopyItem {
  id: string | number;
  destination: string;
  travelProfile?: string | null;
  interests?: string | null;
  includedServices?: string | null;
  resultJson?: SocialCopyGenerationResult | null;
  resultText?: string | null;
  createdAt?: string;
}

interface SocialCopyGeneratorClientProps {
  userName: string;
  initialUsage: {
    used: number;
    limit: number;
    remaining: number;
  };
  initialHistory: SavedSocialCopyItem[];
}

const OFFICIAL_REPS = [
  'Visit Mendoza',
  'Visit Chile',
  'PromPerú',
  'Visit Buenos Aires',
  'Visit Brasil',
  'Visit Colombia',
  'Visit Uruguay',
  'Visit Paraguay',
];

const OBJECTIVE_OPTIONS = [
  { value: 'consultas', label: 'Generar consultas / Mensajes directos' },
  { value: 'inspiracion', label: 'Inspiración y descubrimiento de destino' },
  { value: 'promocion', label: 'Promoción puntual / Cupos / Salida confirmada' },
  { value: 'posicionamiento', label: 'Diferencial de servicio / Autoridad de la agencia' },
];

const TONE_OPTIONS = [
  { value: 'cercano', label: 'Cercano y cálido' },
  { value: 'aspiracional', label: 'Aspiracional / Lujo y experiencias' },
  { value: 'urgencia', label: 'Dinámico / Oportunidad comercial' },
  { value: 'informativo', label: 'Claro y asesor profesional' },
];

const ANGLE_OPTIONS = [
  { value: 'auto', label: 'Automático variado (recomendado)' },
  { value: 'pregunta_disparadora', label: 'Pregunta disparadora' },
  { value: 'dato_curioso', label: 'Dato curioso del destino' },
  { value: 'storytelling', label: 'Storytelling de experiencia' },
  { value: 'checklist_tips', label: 'Checklist / Tips para el viajero' },
  { value: 'beneficio_diferencial', label: 'Beneficio diferencial del servicio' },
];

const PLATFORM_META: Record<
  SocialPlatform,
  {
    label: string;
    shortDesc: string;
    badgeBg: string;
    badgeText: string;
    borderAccent: string;
  }
> = {
  instagram: {
    label: 'Instagram',
    shortDesc: 'Post / Reel / Carrusel + hashtags',
    badgeBg: 'bg-pink-50',
    badgeText: 'text-pink-700',
    borderAccent: 'border-pink-200',
  },
  whatsapp: {
    label: 'WhatsApp',
    shortDesc: 'Difusión o Estado (breve, sin hashtags)',
    badgeBg: 'bg-[#3cac59]/10',
    badgeText: 'text-[#2c8a44]',
    borderAccent: 'border-[#3cac59]/30',
  },
  linkedin: {
    label: 'LinkedIn',
    shortDesc: 'Corporativo / B2B / Incentivos',
    badgeBg: 'bg-[#1b87c7]/10',
    badgeText: 'text-[#156ea3]',
    borderAccent: 'border-[#1b87c7]/30',
  },
  facebook: {
    label: 'Facebook',
    shortDesc: 'Comunidad, familias y grupos',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    borderAccent: 'border-blue-200',
  },
};

const ALL_PLATFORMS: SocialPlatform[] = ['instagram', 'whatsapp', 'linkedin', 'facebook'];

export default function SocialCopyGeneratorClient({
  userName,
  initialUsage,
  initialHistory,
}: SocialCopyGeneratorClientProps) {
  const [destinationSelect, setDestinationSelect] = useState<string>(OFFICIAL_REPS[0]);
  const [customDestination, setCustomDestination] = useState<string>('');
  const [objective, setObjective] = useState<string>('consultas');
  const [tone, setTone] = useState<string>('cercano');
  const [angle, setAngle] = useState<string>('auto');
  const [keyInfo, setKeyInfo] = useState<string>('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['instagram']);

  const [usage, setUsage] = useState(initialUsage);
  const [history, setHistory] = useState<SavedSocialCopyItem[]>(initialHistory);
  const [activeResult, setActiveResult] = useState<SocialCopyGenerationResult | null>(
    initialHistory[0]?.resultJson ?? null,
  );
  const [activeDestination, setActiveDestination] = useState<string>(
    initialHistory[0]?.destination ?? '',
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const effectiveDestination = useMemo(() => {
    if (destinationSelect === '__other__') {
      return customDestination.trim();
    }
    return destinationSelect;
  }, [destinationSelect, customDestination]);

  const togglePlatform = (platform: SocialPlatform) => {
    setSelectedPlatforms((prev) => {
      if (prev.includes(platform)) {
        return prev.filter((p) => p !== platform);
      }
      return [...prev, platform];
    });
  };

  const runGeneration = async (opts?: { excludeAngle?: string }) => {
    setErrorMsg(null);

    if (!effectiveDestination) {
      setErrorMsg('Indicá el destino o servicio sobre el que querés publicar.');
      return;
    }

    if (selectedPlatforms.length === 0) {
      setErrorMsg('Seleccioná al menos una red social para generar el copy.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ai/social-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: effectiveDestination,
          objective,
          tone,
          angle: opts?.excludeAngle ? 'auto' : angle,
          excludeAngle: opts?.excludeAngle,
          keyInfo: keyInfo.trim(),
          platforms: selectedPlatforms,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'No se pudo generar el copy. Intentá nuevamente.');
        if (data?.usage) setUsage(data.usage);
        return;
      }

      const generated: SocialCopyGenerationResult = data.result;
      setActiveResult(generated);
      setActiveDestination(effectiveDestination);
      if (data.usage) {
        setUsage(data.usage);
      }

      const newHistoryItem: SavedSocialCopyItem = {
        id: data.generationId ?? `tmp-${Date.now()}`,
        destination: effectiveDestination,
        travelProfile: `${OBJECTIVE_OPTIONS.find((o) => o.value === objective)?.label || objective} · ${TONE_OPTIONS.find((t) => t.value === tone)?.label || tone}`,
        interests: `Plataformas: ${generated.platforms.join(', ')} | Ángulo: ${generated.angleLabel}`,
        includedServices: keyInfo.trim(),
        resultJson: generated,
        createdAt: new Date().toISOString(),
      };

      setHistory((prev) => [newHistoryItem, ...prev.slice(0, 14)]);
    } catch {
      setErrorMsg('Error de conexión con el servidor. Verificá tu red e intentá nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runGeneration();
  };

  const handleCopyCard = async (platform: SocialPlatform) => {
    const card = activeResult?.copies?.[platform];
    if (!card) return;

    const tags =
      platform !== 'whatsapp' && Array.isArray(card.hashtags) && card.hashtags.length > 0
        ? `\n\n${card.hashtags.join(' ')}`
        : '';
    const fullText = `${card.copy}${tags}`.trim();

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedPlatform(platform);
      setTimeout(() => {
        setCopiedPlatform((curr) => (curr === platform ? null : curr));
      }, 2200);
    } catch {
      setErrorMsg('No se pudo copiar al portapapeles automáticamente.');
    }
  };

  const MONTHS_SHORT_ES = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Argentina/Buenos_Aires',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(d);
      const get = (t: string) => parts.find((p) => p.type === t)?.value || '00';
      const monthIdx = Math.max(0, Math.min(11, Number(get('month')) - 1));
      const hh = get('hour') === '24' ? '00' : get('hour');
      return `${get('day')} ${MONTHS_SHORT_ES[monthIdx]}, ${hh}:${get('minute')}`;
    } catch {
      return '';
    }
  };

  const quotaReached = usage.remaining <= 0;

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-roboto">
      {/* Header superior */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/comunidad/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-[#4d4e4f] text-xs font-bold no-underline transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Portal</span>
            </Link>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Herramienta Inteligente IA</span>
              </div>
              <h1 className="font-baloo text-xl sm:text-2xl font-extrabold text-[#4d4e4f] leading-tight">
                Generador de Copies para Redes Sociales
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                quotaReached
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-[#1b87c7]/10 border-[#1b87c7]/20 text-[#1b87c7]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                Cuota diaria IA: {usage.used} / {usage.limit} usadas hoy
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Intro */}
        <div className="mb-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-baloo text-lg font-bold text-[#4d4e4f]">
              Hola {userName}, creá publicaciones listas para tu agencia en segundos
            </h2>
            <p className="text-sm text-[#4d4e4f]/80 mt-1">
              Elegí el destino, el objetivo y <strong>solo las redes que vas a publicar</strong>. Nuestro motor anti-repetición rota el ángulo creativo y evita frases cliché en cada generación.
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3cac59]/10 text-[#2c8a44] text-xs font-bold">
            <Share2 className="w-3.5 h-3.5" />
            <span>Sin precios inventados</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna izquierda: Formulario */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div>
              <h3 className="font-baloo text-lg font-bold text-[#4d4e4f] mb-1">
                Configurá tu publicación
              </h3>
              <p className="text-xs text-[#4d4e4f]/70">
                Todos los textos se redactan en español rioplatense profesional y sin inventar tarifas.
              </p>
            </div>

            {/* Destino / Marca */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Destino o Marca representada *
              </label>
              <select
                value={destinationSelect}
                onChange={(e) => setDestinationSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
              >
                <optgroup label="Representaciones Oficiales Promovêre">
                  {OFFICIAL_REPS.map((rep) => (
                    <option key={rep} value={rep}>
                      {rep}
                    </option>
                  ))}
                </optgroup>
                <option value="__other__">Otro destino / Servicio propio de mi agencia</option>
              </select>

              {destinationSelect === '__other__' && (
                <input
                  type="text"
                  value={customDestination}
                  onChange={(e) => setCustomDestination(e.target.value)}
                  placeholder="Ej: Caribe All Inclusive, Europa en grupo, Bariloche..."
                  maxLength={140}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
                  required
                />
              )}
            </div>

            {/* Objetivo */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Objetivo del posteo
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
              >
                {OBJECTIVE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tono de voz */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Tono de voz
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
              >
                {TONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Ángulo creativo */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Ángulo creativo
              </label>
              <select
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
              >
                {ANGLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Información clave */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Información clave / Detalles de tu oferta (opcional)
              </label>
              <textarea
                rows={3}
                value={keyInfo}
                onChange={(e) => setKeyInfo(e.target.value)}
                maxLength={700}
                placeholder="Ej: Salida grupal en octubre, incluye traslados y excursión a bodegas, cupos limitados, consultar financiación..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20 resize-y"
              />
              <p className="text-[11px] text-[#4d4e4f]/65">
                La IA solo incluirá precios o condiciones comerciales si los escribís expresamente acá.
              </p>
            </div>

            {/* Plataformas multi-selección */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                  Redes sociales a generar * (mínimo 1)
                </label>
                <span className="text-[11px] font-semibold text-[#1b87c7]">
                  {selectedPlatforms.length} seleccionada{selectedPlatforms.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ALL_PLATFORMS.map((platform) => {
                  const checked = selectedPlatforms.includes(platform);
                  const meta = PLATFORM_META[platform];
                  return (
                    <label
                      key={platform}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all select-none ${
                        checked
                          ? 'border-[#1b87c7] bg-[#1b87c7]/5 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePlatform(platform)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1b87c7] focus:ring-[#1b87c7]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#4d4e4f] leading-tight">
                          {meta.label}
                        </div>
                        <div className="text-[11px] text-[#4d4e4f]/70 leading-snug mt-0.5">
                          {meta.shortDesc}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || quotaReached || selectedPlatforms.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Redactando copies creativos...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    Generar Copies ({selectedPlatforms.length}{' '}
                    {selectedPlatforms.length === 1 ? 'red' : 'redes'})
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Columna derecha: Resultados + Historial */}
          <div className="lg:col-span-7 space-y-6">
            {activeResult && activeResult.platforms?.length > 0 ? (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#3cac59]">
                      Resultado listo para publicar
                    </div>
                    <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
                      {activeDestination || effectiveDestination}
                    </h3>
                    <p className="text-xs text-[#4d4e4f]/75 mt-0.5">
                      Ángulo aplicado:{' '}
                      <span className="font-bold text-[#1b87c7]">{activeResult.angleLabel}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loading || quotaReached}
                    onClick={() => void runGeneration({ excludeAngle: activeResult.angleUsed })}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Regenerar con otro enfoque</span>
                  </button>
                </div>

                {/* Tarjetas estrictamente para las redes seleccionadas */}
                <div className="grid grid-cols-1 gap-4">
                  {activeResult.platforms.map((platform) => {
                    const card = activeResult.copies?.[platform];
                    if (!card) return null;
                    const meta = PLATFORM_META[platform];
                    const isCopied = copiedPlatform === platform;
                    const hashtags =
                      platform !== 'whatsapp' && Array.isArray(card.hashtags)
                        ? card.hashtags
                        : [];

                    return (
                      <article
                        key={platform}
                        className={`bg-white rounded-2xl border ${meta.borderAccent} p-5 shadow-xs space-y-4`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${meta.badgeBg} ${meta.badgeText}`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{meta.label}</span>
                            </span>
                            <span className="text-[11px] text-[#4d4e4f]/60">{meta.shortDesc}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleCopyCard(platform)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                              isCopied
                                ? 'bg-[#3cac59] text-white'
                                : 'bg-slate-100 hover:bg-slate-200 text-[#4d4e4f]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>¡Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>
                                  {hashtags.length > 0
                                    ? 'Copiar texto + hashtags'
                                    : 'Copiar texto'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#4d4e4f] bg-[#f9f9f9] rounded-xl p-4 border border-slate-200/60">
                          {card.copy}
                        </div>

                        {hashtags.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <Hash className="w-3.5 h-3.5 text-[#1b87c7] mr-0.5" />
                            {hashtags.map((tag, idx) => (
                              <span
                                key={`${platform}-tag-${idx}`}
                                className="px-2.5 py-1 rounded-lg bg-[#1b87c7]/10 text-[#1b87c7] text-xs font-semibold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 sm:p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-baloo text-lg font-bold text-[#4d4e4f]">
                  Tus copies aparecerán aquí
                </h3>
                <p className="text-sm text-[#4d4e4f]/70 max-w-md mx-auto">
                  Seleccioná un destino, marcá únicamente las redes sociales que querés usar y hacé clic en <strong>Generar Copies</strong>.
                </p>
              </div>
            )}

            {/* Historial reciente */}
            {history.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-baloo text-base font-bold text-[#4d4e4f] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1b87c7]" />
                    <span>Historial reciente de copies</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Últimos {history.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {history.map((item) => {
                    const platforms = item.resultJson?.platforms || [];
                    return (
                      <button
                        key={String(item.id)}
                        type="button"
                        onClick={() => {
                          if (item.resultJson) {
                            setActiveResult(item.resultJson);
                            setActiveDestination(item.destination);
                          }
                        }}
                        className="w-full text-left py-3 px-2 rounded-xl hover:bg-slate-50 transition-colors flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#4d4e4f] truncate">
                            {item.destination}
                          </div>
                          <div className="text-[11px] text-[#4d4e4f]/65 truncate">
                            {item.resultJson?.angleLabel
                              ? `Ángulo: ${item.resultJson.angleLabel}`
                              : item.travelProfile || 'Generación IA'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {platforms.map((p) => (
                            <span
                              key={`${item.id}-${p}`}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-[#4d4e4f] text-[10px] font-bold uppercase"
                            >
                              {PLATFORM_META[p]?.label || p}
                            </span>
                          ))}
                          {item.createdAt && (
                            <span className="text-[11px] text-slate-400 ml-1">
                              {formatDate(item.createdAt)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
