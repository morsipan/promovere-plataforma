'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  PlusCircle,
  Send,
  Sparkles,
  Store,
} from 'lucide-react';

export interface DashboardPoll {
  id: string | number;
  question: string;
  categoryTag?: string | null;
  pointsReward: number;
  expiresAt?: string | null;
  options: Array<{ label: string; votesCount: number }>;
  userVotedOptionIndex: number | null;
}

export interface DashboardPromoSelectLink {
  id: string | number;
  campaignTitle: string;
  brandName: string;
  mayoristaName: string;
  externalPromoUrl: string;
  status: 'pending' | 'approved' | 'expired' | string;
}

export interface SimpleRepOption {
  id: string | number;
  label: string;
}

interface CommunityEngagementWidgetsProps {
  polls: DashboardPoll[];
  promoSelectLinks: DashboardPromoSelectLink[];
  canSubmitPromoSelect: boolean;
  representations: SimpleRepOption[];
  onPointsUpdated?: (newTotalPoints: number) => void;
}

export default function CommunityEngagementWidgets({
  polls: initialPolls,
  promoSelectLinks: initialLinks,
  canSubmitPromoSelect,
  representations,
  onPointsUpdated,
}: CommunityEngagementWidgetsProps) {
  const [polls, setPolls] = useState<DashboardPoll[]>(initialPolls);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);
  const [pollFeedback, setPollFeedback] = useState<Record<string, string>>({});

  const [links, setLinks] = useState<DashboardPromoSelectLink[]>(initialLinks);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('all');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [campaignTitle, setCampaignTitle] = useState('');
  const [brandOrRepId, setBrandOrRepId] = useState('');
  const [brandName, setBrandName] = useState('');
  const [externalPromoUrl, setExternalPromoUrl] = useState('');
  const [submittingLink, setSubmittingLink] = useState(false);
  const [linkFeedback, setLinkFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const approvedLinks = useMemo(
    () => links.filter((l) => l.status === 'approved'),
    [links],
  );
  const myPendingLinks = useMemo(
    () => links.filter((l) => l.status === 'pending'),
    [links],
  );

  const uniqueBrands = useMemo(() => {
    const set = new Set<string>();
    for (const l of approvedLinks) {
      if (l.brandName) set.add(l.brandName);
    }
    return Array.from(set).sort();
  }, [approvedLinks]);

  const filteredApprovedLinks = useMemo(() => {
    if (selectedBrandFilter === 'all') return approvedLinks;
    return approvedLinks.filter((l) => l.brandName === selectedBrandFilter);
  }, [approvedLinks, selectedBrandFilter]);

  const handleVote = async (pollId: string | number, optionIndex: number) => {
    const key = String(pollId);
    setVotingPollId(key);
    setPollFeedback((prev) => ({ ...prev, [key]: '' }));

    try {
      const res = await fetch('/api/comunidad/polls/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollId, optionIndex }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPollFeedback((prev) => ({
          ...prev,
          [key]: data?.error || 'No se pudo registrar tu voto.',
        }));
        return;
      }

      setPolls((prev) =>
        prev.map((p) =>
          String(p.id) === key
            ? {
                ...p,
                options: data.options || p.options,
                userVotedOptionIndex: optionIndex,
              }
            : p,
        ),
      );

      if (typeof data.totalPoints === 'number') {
        onPointsUpdated?.(data.totalPoints);
      }

      setPollFeedback((prev) => ({
        ...prev,
        [key]: `¡Gracias por participar! Sumaste +${data.pointsAwarded ?? 25} pts a tu Scoring de Comunidad.`,
      }));
    } catch {
      setPollFeedback((prev) => ({
        ...prev,
        [key]: 'Error de conexión al registrar tu voto.',
      }));
    } finally {
      setVotingPollId(null);
    }
  };

  const trackOutboundPromoClick = (link: DashboardPromoSelectLink) => {
    try {
      const payload = JSON.stringify({
        eventType: 'click',
        path: '/comunidad/dashboard',
        label: `promo_select:${link.brandName}`,
        section: 'promo_select',
        metadata: {
          linkId: String(link.id),
          campaignTitle: link.campaignTitle,
          mayoristaName: link.mayoristaName,
          brandName: link.brandName,
          externalPromoUrl: link.externalPromoUrl,
        },
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          '/api/analytics/track',
          new Blob([payload], { type: 'application/json' }),
        );
      } else {
        void fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Non-blocking
    }
  };

  const handleSubmitPromoLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLink(true);
    setLinkFeedback(null);

    try {
      const selectedRep = representations.find((r) => String(r.id) === brandOrRepId);
      const res = await fetch('/api/comunidad/promo-select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignTitle: campaignTitle.trim(),
          brandOrRepId: brandOrRepId || undefined,
          brandName: brandName.trim() || selectedRep?.label || '',
          externalPromoUrl: externalPromoUrl.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLinkFeedback({
          type: 'err',
          text: data?.error || 'No se pudo enviar el enlace.',
        });
        return;
      }

      setLinks((prev) => [
        {
          id: data.linkId ?? `pending-${Date.now()}`,
          campaignTitle: campaignTitle.trim(),
          brandName: brandName.trim() || selectedRep?.label || 'Marca Promovêre',
          mayoristaName: 'Tu agencia (Pendiente)',
          externalPromoUrl: externalPromoUrl.trim(),
          status: 'pending',
        },
        ...prev,
      ]);

      setCampaignTitle('');
      setBrandOrRepId('');
      setBrandName('');
      setExternalPromoUrl('');
      setLinkFeedback({
        type: 'ok',
        text: data?.message || 'Enlace enviado. Quedó pendiente de aprobación en /admin.',
      });
    } catch {
      setLinkFeedback({
        type: 'err',
        text: 'Error de conexión al enviar tu promoción.',
      });
    } finally {
      setSubmittingLink(false);
    }
  };

  const activePoll = polls[0] || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* 1. WIDGET ENCUESTA ACTIVA DEL MES */}
      <section
        id="encuesta-mes"
        className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
            <BarChart3 className="w-4 h-4" />
            <span>Encuesta Activa del Mes</span>
          </div>
          {activePoll && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3cac59]/10 text-[#266f39] text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>+{activePoll.pointsReward} pts</span>
            </span>
          )}
        </div>

        {activePoll ? (
          (() => {
            const key = String(activePoll.id);
            const hasVoted = activePoll.userVotedOptionIndex !== null;
            const totalVotes = activePoll.options.reduce((sum, o) => sum + (o.votesCount || 0), 0);
            const isVoting = votingPollId === key;

            return (
              <div className="space-y-3">
                <h3 className="font-baloo text-lg sm:text-xl font-extrabold text-[#4d4e4f] leading-snug">
                  {activePoll.question}
                </h3>

                <div className="space-y-2">
                  {activePoll.options.map((opt, idx) => {
                    const pct =
                      totalVotes > 0 ? Math.round(((opt.votesCount || 0) / totalVotes) * 100) : 0;
                    const isMine = activePoll.userVotedOptionIndex === idx;

                    if (hasVoted) {
                      return (
                        <div
                          key={`${key}-opt-${idx}`}
                          className={`relative overflow-hidden rounded-xl border p-3 text-xs ${
                            isMine
                              ? 'border-[#3cac59] bg-[#3cac59]/5'
                              : 'border-slate-200 bg-[#f9f9f9]'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                              isMine ? 'bg-[#3cac59]/15' : 'bg-[#1b87c7]/10'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className="font-bold text-[#4d4e4f] flex items-center gap-1.5">
                              {isMine && <CheckCircle2 className="w-3.5 h-3.5 text-[#3cac59]" />}
                              <span>{opt.label}</span>
                            </span>
                            <span className="font-extrabold text-[#1b87c7] shrink-0">{pct}%</span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={`${key}-opt-${idx}`}
                        type="button"
                        disabled={isVoting}
                        onClick={() => void handleVote(activePoll.id, idx)}
                        className="w-full text-left rounded-xl border border-slate-200 hover:border-[#1b87c7] hover:bg-[#1b87c7]/5 px-4 py-3 text-xs sm:text-sm font-semibold text-[#4d4e4f] transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <span>{opt.label}</span>
                        {isVoting ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#1b87c7]" />
                        ) : (
                          <span className="text-[11px] font-bold text-[#1b87c7]">Votar</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {pollFeedback[key] && (
                  <p className="text-xs font-bold text-[#266f39] bg-[#3cac59]/10 border border-[#3cac59]/25 rounded-xl px-3 py-2">
                    {pollFeedback[key]}
                  </p>
                )}

                <p className="text-[11px] text-[#4d4e4f]/65">
                  {hasVoted
                    ? `Voto registrado · ${totalVotes} ${totalVotes === 1 ? 'participación' : 'participaciones'} de la Comunidad.`
                    : 'Respondé en 1 clic para sumar puntos a tu Scoring y personalizar tus novedades.'}
                </p>
              </div>
            );
          })()
        ) : (
          <div className="rounded-2xl bg-[#f9f9f9] border border-dashed border-slate-200 p-5 text-center space-y-1.5">
            <p className="text-sm font-bold text-[#4d4e4f]">Sin encuestas activas hoy</p>
            <p className="text-xs text-[#4d4e4f]/70">
              Muy pronto publicaremos la próxima encuesta rápida del mes para sumar +25 pts de scoring.
            </p>
          </div>
        )}
      </section>

      {/* 2. VIDRIERA "DÓNDE COMPRAR — OPERADORES OFICIALES PROMO SELECT" */}
      <section
        id="promo-select"
        className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3cac59]">
              <Store className="w-4 h-4" />
              <span>Vidriera Promo Select / Promo Week</span>
            </div>
            <h3 className="font-baloo text-xl sm:text-2xl font-extrabold text-[#4d4e4f] leading-tight mt-0.5">
              Dónde Comprar — Operadores Oficiales Promo Select
            </h3>
            <p className="text-xs text-[#4d4e4f]/75 mt-1">
              Accedé directo al producto cargado en los sitios web de nuestros operadores mayoristas oficiales.
            </p>
          </div>

          {canSubmitPromoSelect && (
            <button
              type="button"
              onClick={() => {
                setShowSubmitForm((v) => !v);
                setLinkFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{showSubmitForm ? 'Ocultar formulario' : 'Publicar link de mi promoción'}</span>
            </button>
          )}
        </div>

        {/* Formulario rápido exclusivo para mayoristas con badge/tag promo_select */}
        {canSubmitPromoSelect && showSubmitForm && (
          <form
            onSubmit={handleSubmitPromoLink}
            className="rounded-2xl bg-[#f9f9f9] border border-[#3cac59]/30 p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#266f39]">
              <Award className="w-4 h-4" />
              <span>Enviar enlace oficial Promo Select (queda pendiente de aprobación en /admin)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Título de la campaña *
                </label>
                <input
                  type="text"
                  required
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  placeholder="Ej: Especial Promo Week — Atelier Playa Mujeres"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Marca / Representación
                </label>
                <select
                  value={brandOrRepId}
                  onChange={(e) => setBrandOrRepId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                >
                  <option value="">Seleccionar representación (o escribir abajo)</option>
                  {representations.map((rep) => (
                    <option key={String(rep.id)} value={String(rep.id)}>
                      {rep.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Nombre de Marca (opcional)
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ej: Atelier de Hoteles, Hoteles Solaris..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  URL directa del paquete / landing *
                </label>
                <input
                  type="url"
                  required
                  value={externalPromoUrl}
                  onChange={(e) => setExternalPromoUrl(e.target.value)}
                  placeholder="https://www.tuoperador.com/promo-week"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>
            </div>

            {linkFeedback && (
              <p
                className={`text-xs font-bold px-3 py-2 rounded-xl ${
                  linkFeedback.type === 'ok'
                    ? 'bg-[#3cac59]/10 text-[#266f39]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {linkFeedback.text}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] disabled:bg-slate-300 text-white text-xs font-bold cursor-pointer"
              >
                {submittingLink ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Enviar para aprobación</span>
              </button>
            </div>
          </form>
        )}

        {/* Filtro por marca */}
        {uniqueBrands.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBrandFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                selectedBrandFilter === 'all'
                  ? 'bg-[#1b87c7] text-white'
                  : 'bg-slate-100 text-[#4d4e4f] hover:bg-slate-200'
              }`}
            >
              Todas ({approvedLinks.length})
            </button>
            {uniqueBrands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBrandFilter(b)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  selectedBrandFilter === b
                    ? 'bg-[#1b87c7] text-white'
                    : 'bg-slate-100 text-[#4d4e4f] hover:bg-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        )}

        {/* Listado de enlaces aprobados */}
        {filteredApprovedLinks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredApprovedLinks.map((link) => (
              <a
                key={String(link.id)}
                href={link.externalPromoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundPromoClick(link)}
                className="group rounded-2xl border border-slate-200 hover:border-[#1b87c7] bg-[#f9f9f9] hover:bg-white p-4 transition-all flex flex-col justify-between gap-3 no-underline shadow-2xs hover:shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] font-bold">
                      <Building2 className="w-3 h-3" />
                      <span className="truncate max-w-[160px]">{link.brandName}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1b87c7] shrink-0" />
                  </div>
                  <h4 className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] leading-snug">
                    {link.campaignTitle}
                  </h4>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/70">
                  <span className="font-semibold text-[#4d4e4f]/75 truncate">
                    Operador: <strong className="text-[#4d4e4f]">{link.mayoristaName}</strong>
                  </span>
                  <span className="font-bold text-[#3cac59] shrink-0">Ver producto →</span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#f9f9f9] border border-dashed border-slate-200 p-5 text-center space-y-1">
            <p className="text-sm font-bold text-[#4d4e4f]">
              Vidriera Promo Select en preparación
            </p>
            <p className="text-xs text-[#4d4e4f]/70">
              A medida que los operadores oficiales publiquen sus campañas Promo Week / Promo Select, aparecerán aquí con acceso directo.
            </p>
          </div>
        )}

        {/* Enlaces propios pendientes del mayorista */}
        {canSubmitPromoSelect && myPendingLinks.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Tus enlaces pendientes de aprobación ({myPendingLinks.length})
            </p>
            <div className="space-y-1.5">
              {myPendingLinks.map((pl) => (
                <div
                  key={String(pl.id)}
                  className="flex items-center justify-between gap-2 text-xs bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2"
                >
                  <span className="font-semibold text-amber-900 truncate">
                    {pl.campaignTitle} · <span className="font-normal">{pl.brandName}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900 text-[10px] font-bold shrink-0">
                    Pendiente
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
