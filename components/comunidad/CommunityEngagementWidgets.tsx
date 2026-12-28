'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  PlusCircle,
  Send,
  Sparkles,
  Store,
  X,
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

interface CommunityPollsModalProps {
  open: boolean;
  onClose: () => void;
  polls: DashboardPoll[];
  completedPollsCount?: number;
  currentTotalPoints?: number;
  pollBadgeThreshold?: number;
  pollBadgeName?: string;
  onPointsUpdated?: (newTotalPoints: number) => void;
  onBadgesUpdated?: (newBadges: string[]) => void;
  onPendingCountChange?: (pendingCount: number) => void;
}

export function CommunityPollsModal({
  open,
  onClose,
  polls: initialPolls,
  completedPollsCount: initialCompletedPollsCount = 0,
  currentTotalPoints = 0,
  pollBadgeThreshold = 5,
  pollBadgeName = 'Amante de las Encuestas',
  onPointsUpdated,
  onBadgesUpdated,
  onPendingCountChange,
}: CommunityPollsModalProps) {
  const [polls, setPolls] = useState<DashboardPoll[]>(initialPolls);
  const [completedCount, setCompletedCount] = useState<number>(initialCompletedPollsCount);
  const [votingPollId, setVotingPollId] = useState<string | null>(null);
  const [transitionNotice, setTransitionNotice] = useState<string | null>(null);
  const [badgeUnlockNotice, setBadgeUnlockNotice] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [sessionBonusPoints, setSessionBonusPoints] = useState<number>(0);

  const pendingPolls = useMemo(
    () => polls.filter((p) => p.userVotedOptionIndex === null),
    [polls],
  );
  const answeredInList = polls.length - pendingPolls.length;
  const activePoll = pendingPolls[0] || null;

  const totalPollPointsEarned = useMemo(() => {
    const basePts = polls
      .filter((p) => p.userVotedOptionIndex !== null)
      .reduce((sum, p) => sum + (p.pointsReward || 25), 0);
    const hasFiveBonus = completedCount >= 5 ? 50 : sessionBonusPoints;
    return basePts + hasFiveBonus;
  }, [polls, completedCount, sessionBonusPoints]);

  const handleVote = async (pollId: string | number, optionIndex: number) => {
    const key = String(pollId);
    setVotingPollId(key);
    setPollError(null);
    setTransitionNotice(null);

    try {
      const res = await fetch('/api/comunidad/polls/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollId, optionIndex }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPollError(data?.error || 'No se pudo registrar tu voto.');
        return;
      }

      if (typeof data.totalPoints === 'number') {
        onPointsUpdated?.(data.totalPoints);
      }

      if (typeof data.completedPollsCount === 'number') {
        setCompletedCount(data.completedPollsCount);
      }

      if (Array.isArray(data.userBadges)) {
        onBadgesUpdated?.(data.userBadges);
      }

      if (data.badgeUnlocked === 'amante_encuestas') {
        const bonus = typeof data.badgeBonusPoints === 'number' ? data.badgeBonusPoints : 50;
        setSessionBonusPoints((prev) => prev + bonus);
        setBadgeUnlockNotice(
          `¡Premio desbloqueado! Obtuviste la insignia ${pollBadgeName} por completar ${pollBadgeThreshold} encuestas de la comunidad (+${bonus} pts extra).`
        );
      }

      const awarded = typeof data.pointsAwarded === 'number' ? data.pointsAwarded : 25;
      setTransitionNotice(`¡Voto registrado! Sumaste +${awarded} pts.`);

      setTimeout(() => {
        setPolls((prev) => {
          const next = prev.map((p) =>
            String(p.id) === key
              ? {
                  ...p,
                  options: data.options || p.options,
                  userVotedOptionIndex: optionIndex,
                }
              : p,
          );
          const nextPending = next.filter((p) => p.userVotedOptionIndex === null).length;
          onPendingCountChange?.(nextPending);
          return next;
        });
        setTransitionNotice(null);
      }, 600);
    } catch {
      setPollError('Error de conexión al registrar tu voto.');
    } finally {
      setVotingPollId(null);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-7 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
              <BarChart3 className="w-4 h-4" />
              <span>
                {activePoll
                  ? `Encuesta disponible ${Math.min(answeredInList + 1, polls.length)} de ${polls.length}`
                  : 'Encuestas de la Comunidad'}
              </span>
            </div>
            {activePoll && (
              <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[11px] font-bold">
                <Sparkles className="w-3 h-3 text-[#1b87c7]" />
                <span>+{activePoll.pointsReward} pts</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar encuestas"
            className="p-2 rounded-xl text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de progreso */}
        {polls.length > 0 && (
          <div className="space-y-1">
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1b87c7] transition-all duration-500"
                style={{
                  width: `${Math.round((answeredInList / polls.length) * 100)}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#4d4e4f]/70">
              <span>
                {answeredInList} de {polls.length} completadas
              </span>
              {completedCount < 5 && (
                <span>
                  Faltan {Math.max(0, 5 - completedCount)} para insignia{' '}
                  <strong>Amante de las Encuestas</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Aviso desbloqueo 5 encuestas */}
        {badgeUnlockNotice && (
          <div className="rounded-2xl bg-[#1b87c7]/10 border border-[#1b87c7]/30 p-3.5 text-xs font-bold text-[#156ea3] flex items-start gap-2.5">
            <Award className="w-5 h-5 shrink-0 text-[#1b87c7] mt-0.5" />
            <span>{badgeUnlockNotice}</span>
          </div>
        )}

        {activePoll ? (
          (() => {
            const key = String(activePoll.id);
            const isVoting = votingPollId === key;

            return (
              <div key={key} className="space-y-3 transition-opacity duration-300">
                <h3 className="font-baloo text-lg sm:text-xl font-extrabold text-[#4d4e4f] leading-snug">
                  {activePoll.question}
                </h3>

                <div className="space-y-2">
                  {activePoll.options.map((opt, idx) => (
                    <button
                      key={`${key}-opt-${idx}`}
                      type="button"
                      disabled={isVoting || Boolean(transitionNotice)}
                      onClick={() => void handleVote(activePoll.id, idx)}
                      className="w-full text-left rounded-xl border border-slate-200 hover:border-[#1b87c7] hover:bg-[#1b87c7]/5 px-4 py-3 text-xs sm:text-sm font-semibold text-[#4d4e4f] transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <span>{opt.label}</span>
                      {isVoting ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#1b87c7]" />
                      ) : (
                        <span className="text-[11px] font-bold text-[#1b87c7] shrink-0">Votar</span>
                      )}
                    </button>
                  ))}
                </div>

                {transitionNotice && (
                  <p className="text-xs font-bold text-[#156ea3] bg-[#1b87c7]/10 border border-[#1b87c7]/25 rounded-xl px-3 py-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{transitionNotice} Cargando siguiente encuesta...</span>
                  </p>
                )}

                {pollError && (
                  <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {pollError}
                  </p>
                )}
              </div>
            );
          })()
        ) : polls.length > 0 ? (
          <div className="rounded-2xl bg-[#f9f9f9] border border-slate-200 p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
              ¡Todas las encuestas completadas!
            </h3>
            <p className="text-sm text-[#4d4e4f]/85 leading-relaxed">
              ¡Muy bien! Ya completaste todas las encuestas disponibles y sumaste{' '}
              <strong>{totalPollPointsEarned}</strong> puntos en total, que ya figuran en tu panel superior.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#4d4e4f]">
              <Sparkles className="w-3.5 h-3.5 text-[#1b87c7]" />
              <span>Puntaje total actual: {currentTotalPoints} pts</span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#f9f9f9] border border-dashed border-slate-200 p-5 text-center space-y-1.5">
            <p className="text-sm font-bold text-[#4d4e4f]">Sin encuestas activas hoy</p>
            <p className="text-xs text-[#4d4e4f]/70">
              Muy pronto publicaremos nuevas encuestas rápidas para sumar puntos de scoring.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface PromoSelectShowcaseProps {
  promoSelectLinks: DashboardPromoSelectLink[];
  canSubmitPromoSelect: boolean;
  representations: SimpleRepOption[];
  userRole?: string;
  onQuickCreate?: () => void;
}

export function PromoSelectShowcase({
  promoSelectLinks: initialLinks,
  canSubmitPromoSelect,
  representations,
  userRole,
  onQuickCreate,
}: PromoSelectShowcaseProps) {
  const isMayoristaView = userRole === 'mayorista';
  const [links, setLinks] = useState<DashboardPromoSelectLink[]>(initialLinks);

  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks]);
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

  return (
    <section
      id="promo-select"
      className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
            <Store className="w-4 h-4 text-[#4d4e4f]" />
            <span>{isMayoristaView ? 'Mis Productos · Vidriera Promo Select' : 'Vidriera Promo Select / Promo Week'}</span>
          </div>
          <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f] leading-tight mt-0.5">
            {isMayoristaView
              ? 'Mis Productos'
              : 'Dónde Comprar — Operadores Oficiales Promo Select'}
          </h2>
          <p className="text-xs sm:text-sm text-[#4d4e4f]/75 mt-1">
            {isMayoristaView
              ? 'Cargá los productos y campañas de tu operador mayorista para que las agencias minoristas accedan directo a tu sitio web.'
              : 'Accedé directo al producto cargado en los sitios web de nuestros operadores mayoristas oficiales.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onQuickCreate && (
            <button
              type="button"
              onClick={onQuickCreate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo</span>
            </button>
          )}
          {canSubmitPromoSelect && (
            <button
              type="button"
              onClick={() => {
                setShowSubmitForm(true);
                setLinkFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo producto</span>
            </button>
          )}
        </div>
      </div>

      {/* Modal responsive de carga propia de producto (rol mayorista / admin) */}
      {canSubmitPromoSelect && showSubmitForm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cargar nuevo producto"
          onClick={() => setShowSubmitForm(false)}
        >
          <form
            onSubmit={handleSubmitPromoLink}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-7 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
                  <Award className="w-3.5 h-3.5" />
                  <span>Carga propia mayorista</span>
                </div>
                <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight mt-0.5">
                  Nuevo producto en Mis Productos
                </h3>
                <p className="text-xs text-[#4d4e4f]/70 mt-0.5">
                  El producto se guarda en la plataforma y queda pendiente de aprobación en /admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitForm(false)}
                aria-label="Cerrar modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Nombre del producto / campaña *
                </label>
                <input
                  type="text"
                  required
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  placeholder="Ej: Especial Promo Week — Atelier Playa Mujeres"
                  className="w-full rounded-xl border border-slate-300 bg-[#f9f9f9] focus:bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Marca / Representación
                </label>
                <select
                  value={brandOrRepId}
                  onChange={(e) => setBrandOrRepId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-[#f9f9f9] focus:bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                >
                  <option value="">Seleccionar representación (o escribir abajo)</option>
                  {representations.map((rep) => (
                    <option key={String(rep.id)} value={String(rep.id)}>
                      {rep.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  Nombre de Marca (opcional)
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ej: Atelier de Hoteles, Hoteles Solaris..."
                  className="w-full rounded-xl border border-slate-300 bg-[#f9f9f9] focus:bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/80 mb-1">
                  URL directa del producto / landing *
                </label>
                <input
                  type="url"
                  required
                  value={externalPromoUrl}
                  onChange={(e) => setExternalPromoUrl(e.target.value)}
                  placeholder="https://www.tuoperador.com/producto"
                  className="w-full rounded-xl border border-slate-300 bg-[#f9f9f9] focus:bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none"
                />
              </div>
            </div>

            {linkFeedback && (
              <p
                className={`text-xs font-bold px-3.5 py-2.5 rounded-xl ${
                  linkFeedback.type === 'ok'
                    ? 'bg-[#3cac59]/12 text-[#266f39]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {linkFeedback.text}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitForm(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                disabled={submittingLink}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] disabled:bg-slate-300 text-white text-xs font-bold cursor-pointer"
              >
                {submittingLink ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Publicar producto</span>
              </button>
            </div>
          </form>
        </div>
      )}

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

      {filteredApprovedLinks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredApprovedLinks.map((link) => (
            <a
              key={String(link.id)}
              href={link.externalPromoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundPromoClick(link)}
              className="group rounded-2xl border border-slate-200 hover:border-slate-300 bg-[#f9f9f9] hover:bg-white p-4 transition-all flex flex-col justify-between gap-3 no-underline shadow-2xs hover:shadow-md"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[11px] font-bold">
                    <Building2 className="w-3 h-3 text-[#4d4e4f]" />
                    <span className="truncate max-w-[160px]">{link.brandName}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1b87c7] shrink-0" />
                </div>
                <h3 className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] leading-snug">
                  {link.campaignTitle}
                </h3>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200/70">
                <span className="font-semibold text-[#4d4e4f]/75 truncate">
                  Operador: <strong className="text-[#4d4e4f]">{link.mayoristaName}</strong>
                </span>
                <span className="font-bold text-[#1b87c7] shrink-0">Ver producto →</span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#f9f9f9] border border-dashed border-slate-200 p-5 text-center space-y-1">
          <p className="text-sm font-bold text-[#4d4e4f]">Vidriera Promo Select en preparación</p>
          <p className="text-xs text-[#4d4e4f]/70">
            A medida que los operadores oficiales publiquen sus campañas Promo Week / Promo Select, aparecerán aquí con acceso directo.
          </p>
        </div>
      )}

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
  );
}
