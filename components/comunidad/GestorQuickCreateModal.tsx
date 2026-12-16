'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Plus,
  Store,
  Tag,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';

export type GestorModalKind = 'promotion' | 'event' | 'webinar' | 'promo_select' | 'training' | 'poll';
export type TargetAudienceValue = 'ambos' | 'minorista' | 'mayorista';

export interface GestorRepOption {
  id: string | number;
  label: string;
}

interface GestorQuickCreateModalProps {
  kind: GestorModalKind | null;
  onClose: () => void;
  representations?: GestorRepOption[];
  onPointsUpdated?: (newTotalPoints: number) => void;
}

const MODAL_META: Record<
  GestorModalKind,
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  promotion: {
    title: 'Nueva Promoción / Incentivo Trade',
    subtitle: 'Se publicará en Promociones e Incentivos Trade y quedará gestionable en /admin.',
    icon: Tag,
  },
  event: {
    title: 'Nuevo Evento / Fam Tour',
    subtitle: 'Se publicará en Eventos y Fam Tours y en el calendario del Portal Trade.',
    icon: Calendar,
  },
  webinar: {
    title: 'Nuevo Webinar Exclusivo',
    subtitle: 'Se publicará en Webinars (en vivo u on-demand) y quedará sincronizado en /admin.',
    icon: Video,
  },
  promo_select: {
    title: 'Nuevo Operador / Producto Promo Select',
    subtitle: 'Se publicará en Dónde Comprar — Operadores Oficiales Promo Select.',
    icon: Store,
  },
  training: {
    title: 'Nueva Cápsula Corta / Capacitación',
    subtitle: 'Se publicará en Cápsulas Cortas con certificación y quedará editable en /admin.',
    icon: GraduationCap,
  },
  poll: {
    title: 'Nueva Encuesta para la Comunidad',
    subtitle: 'Se publicará en Encuestas Rápidas (CommunityPolls) y quedará editable en /admin.',
    icon: BarChart3,
  },
};

export default function GestorQuickCreateModal({
  kind,
  onClose,
  representations = [],
  onPointsUpdated,
}: GestorQuickCreateModalProps) {
  const router = useRouter();
  const [audience, setAudience] = useState<TargetAudienceValue>('ambos');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Campos compartidos / específicos por módulo
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [promoType, setPromoType] = useState('descuento');
  const [benefitBadge, setBenefitBadge] = useState('');
  const [conditions, setConditions] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Consultar Promoción');
  const [ctaUrl, setCtaUrl] = useState('');

  const [modality, setModality] = useState('presencial');
  const [eventDate, setEventDate] = useState('');
  const [locationOrPlatform, setLocationOrPlatform] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [recordingUrl, setRecordingUrl] = useState('');

  const [brandOrRep, setBrandOrRep] = useState('');
  const [brandName, setBrandName] = useState('');
  const [externalPromoUrl, setExternalPromoUrl] = useState('');

  const [brandOrDestination, setBrandOrDestination] = useState('');
  const [badgeLabel, setBadgeLabel] = useState('');
  const [estimatedTotalMinutes, setEstimatedTotalMinutes] = useState('10');
  const [capsuleTitle, setCapsuleTitle] = useState('');
  const [capsuleVideoUrl, setCapsuleVideoUrl] = useState('');
  const [capsuleKeyPoints, setCapsuleKeyPoints] = useState('');

  // Campos específicos de Nueva Encuesta
  const [pollPointsReward, setPollPointsReward] = useState('10');
  const [pollIsActive, setPollIsActive] = useState(true);
  const [pollQuestions, setPollQuestions] = useState<Array<{ question: string; options: string[] }>>([
    { question: '', options: ['', '', ''] },
  ]);

  useEffect(() => {
    if (!kind) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setAudience('ambos');
    setImageFile(null);
    setTitle('');
    setDescription('');
    setPromoType('descuento');
    setBenefitBadge('');
    setConditions('');
    setValidUntil('');
    setCtaLabel('Consultar Promoción');
    setCtaUrl('');
    setModality(kind === 'webinar' ? 'webinar' : 'presencial');
    setEventDate('');
    setLocationOrPlatform(kind === 'webinar' ? 'Zoom (Online)' : '');
    setSpeaker('');
    setRegistrationUrl('');
    setRecordingUrl('');
    setBrandOrRep('');
    setBrandName('');
    setExternalPromoUrl('');
    setBrandOrDestination('');
    setBadgeLabel('');
    setEstimatedTotalMinutes('10');
    setCapsuleTitle('');
    setCapsuleVideoUrl('');
    setCapsuleKeyPoints('');
    setPollPointsReward('10');
    setPollIsActive(true);
    setPollQuestions([{ question: '', options: ['', '', ''] }]);
  }, [kind]);

  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kind, submitting, onClose]);

  if (!kind) return null;

  const meta = MODAL_META[kind];
  const HeaderIcon = meta.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const fd = new FormData();
      fd.append('kind', kind);
      fd.append('targetAudience', audience);
      if (imageFile) fd.append('coverImage', imageFile);

      if (kind === 'promotion') {
        fd.append('title', title);
        fd.append('promoType', promoType);
        fd.append('benefitBadge', benefitBadge);
        fd.append('description', description);
        fd.append('conditions', conditions);
        fd.append('validUntil', validUntil);
        fd.append('ctaLabel', ctaLabel);
        fd.append('ctaUrl', ctaUrl);
      } else if (kind === 'event' || kind === 'webinar') {
        fd.append('title', title);
        fd.append('modality', modality);
        fd.append('eventDate', eventDate);
        fd.append('locationOrPlatform', locationOrPlatform);
        fd.append('speaker', speaker);
        fd.append('description', description);
        fd.append('registrationUrl', registrationUrl);
        fd.append('recordingUrl', recordingUrl);
      } else if (kind === 'promo_select') {
        fd.append('campaignTitle', title);
        fd.append('brandOrRep', brandOrRep);
        fd.append('brandName', brandName);
        fd.append('externalPromoUrl', externalPromoUrl);
      } else if (kind === 'training') {
        fd.append('title', title);
        fd.append('brandOrDestination', brandOrDestination);
        fd.append('summary', description);
        fd.append('badgeLabel', badgeLabel);
        fd.append('estimatedTotalMinutes', estimatedTotalMinutes);
        fd.append('capsuleTitle', capsuleTitle);
        fd.append('capsuleVideoUrl', capsuleVideoUrl);
        fd.append('capsuleKeyPoints', capsuleKeyPoints);
      } else if (kind === 'poll') {
        fd.append('title', title);
        fd.append('description', description);
        fd.append('pointsReward', pollPointsReward);
        fd.append('isActive', String(pollIsActive));
        fd.append('questionsJson', JSON.stringify(pollQuestions));
      }

      const res = await fetch('/api/comunidad/gestor/create', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudo guardar el registro.');
      }

      if (typeof json?.totalPoints === 'number') {
        onPointsUpdated?.(json.totalPoints);
      }
      const ptsSuffix =
        typeof json?.pointsAwarded === 'number' && json.pointsAwarded > 0
          ? ` (+${json.pointsAwarded} pts por material subido)`
          : '';
      setSuccessMsg(`¡Creado y sincronizado en PostgreSQL y /admin!${ptsSuffix}`);
      router.refresh();
      window.setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar el registro.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#4d4e4f]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 font-roboto"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera fija */}
        <div className="px-5 sm:px-6 py-4 bg-[#4d4e4f] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1b87c7] text-white flex items-center justify-center shrink-0 mt-0.5">
              <HeaderIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-baloo text-lg sm:text-xl font-extrabold leading-tight">
                {meta.title}
              </h2>
              <p className="text-xs text-white/80 mt-0.5 leading-snug">{meta.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulario con scroll interno cómodo */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#f9f9f9]">
          {/* Selector obligatorio de Audiencia / Alcance */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
              <Users className="w-3.5 h-3.5 text-[#1b87c7]" />
              <span>Audiencia / Alcance en Portal Trade *</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'ambos', label: 'Para Ambos' },
                  { value: 'minorista', label: 'Para Minoristas' },
                  { value: 'mayorista', label: 'Para Mayoristas' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAudience(opt.value)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    audience === opt.value
                      ? 'bg-[#1b87c7] border-[#1b87c7] text-white shadow-xs'
                      : 'bg-[#f9f9f9] border-slate-200 text-[#4d4e4f] hover:border-[#1b87c7]/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Campos específicos: PROMOCIÓN */}
          {kind === 'promotion' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Título de la Promoción / Incentivo *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Early Booking Caribe Mexicano — Beneficio Especial Trade"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Tipo de Beneficio
                  </label>
                  <select
                    value={promoType}
                    onChange={(e) => setPromoType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  >
                    <option value="descuento">Descuento Especial</option>
                    <option value="comision">Comisión Extra</option>
                    <option value="incentivo">Incentivo por Ventas</option>
                    <option value="fam_trip">Fam Trip / Cupo Especial</option>
                    <option value="early_booking">Early Booking / Preventa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Etiqueta Destacada (sin tarifas públicas)
                  </label>
                  <input
                    type="text"
                    value={benefitBadge}
                    onChange={(e) => setBenefitBadge(e.target.value)}
                    placeholder="Ej: Cupos Limitados / Beneficio Trade"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Descripción *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detalle comercial del incentivo o beneficio para agencias y operadores..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Vigente Hasta *
                  </label>
                  <input
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Enlace CTA (Opcional)
                  </label>
                  <input
                    type="url"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Condiciones / Ventana de Viaje (Opcional)
                </label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="Ej: Aplica a reservas confirmadas dentro de la ventana vigente."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                />
              </div>
            </div>
          ) : null}

          {/* Campos específicos: EVENTO / FAM TOUR o WEBINAR */}
          {kind === 'event' || kind === 'webinar' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    kind === 'webinar'
                      ? 'Ej: Webinar: Novedades de Atelier de Hoteles 2026'
                      : 'Ej: Fam Tour Caribe Mexicano — Top Producers'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">Modalidad</label>
                  <select
                    value={modality}
                    onChange={(e) => setModality(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  >
                    {kind === 'webinar' ? (
                      <>
                        <option value="webinar">Webinar en Vivo</option>
                        <option value="on_demand">Capacitación Grabada (On-Demand)</option>
                      </>
                    ) : (
                      <>
                        <option value="presencial">Evento / Workshop Presencial</option>
                        <option value="fam_trip">Fam Tour / Fam Trip</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Fecha y Hora (Opcional)
                  </label>
                  <input
                    type="datetime-local"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Lugar o Plataforma
                  </label>
                  <input
                    type="text"
                    value={locationOrPlatform}
                    onChange={(e) => setLocationOrPlatform(e.target.value)}
                    placeholder="Ej: Zoom / Buenos Aires"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Disertante / Marca (Opcional)
                  </label>
                  <input
                    type="text"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    placeholder="Ej: Equipo Comercial Promovêre"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Descripción y Temario *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Resumen del evento, temario o requisitos de participación..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    URL de Inscripción (Opcional)
                  </label>
                  <input
                    type="url"
                    value={registrationUrl}
                    onChange={(e) => setRegistrationUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    URL de Grabación (YouTube/Vimeo)
                  </label>
                  <input
                    type="url"
                    value={recordingUrl}
                    onChange={(e) => setRecordingUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Campos específicos: DÓNDE COMPRAR / PROMO SELECT */}
          {kind === 'promo_select' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Título de la Campaña / Producto *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Programa Caribe Mexicano — Operador Oficial"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Marca / REP Vinculada
                  </label>
                  <select
                    value={brandOrRep}
                    onChange={(e) => setBrandOrRep(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  >
                    <option value="">Seleccionar REP (opcional)...</option>
                    {representations.map((r) => (
                      <option key={String(r.id)} value={String(r.id)}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Nombre de Marca / Operador (Opcional)
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Ej: Hoteles Solaris"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  URL Directa del Operador Mayorista *
                </label>
                <input
                  type="url"
                  required
                  value={externalPromoUrl}
                  onChange={(e) => setExternalPromoUrl(e.target.value)}
                  placeholder="https://www.operador.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                />
              </div>
            </div>
          ) : null}

          {/* Campos específicos: CÁPSULAS CORTAS / CAPACITACIONES */}
          {kind === 'training' ? (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Título de la Capacitación *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej: Claves Comerciales de Islas Caimán"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Marca o Destino Asociado *
                  </label>
                  <input
                    type="text"
                    required
                    value={brandOrDestination}
                    onChange={(e) => setBrandOrDestination(e.target.value)}
                    placeholder="Ej: Islas Caimán"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Resumen y Objetivo Pedagógico *
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Qué aprenderá el agente en esta micro-capacitación..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Título de la 1.ª Cápsula
                  </label>
                  <input
                    type="text"
                    value={capsuleTitle}
                    onChange={(e) => setCapsuleTitle(e.target.value)}
                    placeholder="Ej: Diferenciales y perfil de pasajero"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Duración estimada (minutos)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={estimatedTotalMinutes}
                    onChange={(e) => setEstimatedTotalMinutes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    URL de Video de Cápsula (Opcional)
                  </label>
                  <input
                    type="url"
                    value={capsuleVideoUrl}
                    onChange={(e) => setCapsuleVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Insignia al Aprobar (Opcional)
                  </label>
                  <input
                    type="text"
                    value={badgeLabel}
                    onChange={(e) => setBadgeLabel(e.target.value)}
                    placeholder="Ej: Experto en Islas Caimán"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Puntos Clave de la Cápsula (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={capsuleKeyPoints}
                  onChange={(e) => setCapsuleKeyPoints(e.target.value)}
                  placeholder="Puntos comerciales destacados para la fuerza de ventas..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] outline-none resize-none"
                />
              </div>
            </div>
          ) : null}

          {/* ============================================================== */}
          {/* 6. NUEVA ENCUESTA (CommunityPolls)                             */}
          {/* ============================================================== */}
          {kind === 'poll' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Título de la encuesta *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Tendencias de viajes de lujo 2027"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                  Descripción / consigna breve (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contexto breve para los agentes y operadores que responderán la encuesta..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] focus:ring-2 focus:ring-[#1b87c7] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] mb-1">
                    Puntos que otorga al agente al responder
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={pollPointsReward}
                    onChange={(e) => setPollPointsReward(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#4d4e4f] focus:ring-2 focus:ring-[#1b87c7] outline-none"
                  />
                </div>
                <label className="inline-flex items-center gap-2.5 pt-4 sm:pt-5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pollIsActive}
                    onChange={(e) => setPollIsActive(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#3cac59] accent-[#3cac59] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#4d4e4f]">
                    Publicar activa para la comunidad
                  </span>
                </label>
              </div>

              {/* Preguntas y opciones dinámicas */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4d4e4f]">
                    Preguntas y opciones de respuesta
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPollQuestions((prev) => [
                        ...prev,
                        { question: '', options: ['', ''] },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1b87c7]/10 hover:bg-[#1b87c7] text-[#1b87c7] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Agregar pregunta</span>
                  </button>
                </div>

                {pollQuestions.map((qItem, qIdx) => (
                  <div
                    key={`poll-q-${qIdx}`}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
                        Pregunta {qIdx + 1}
                      </span>
                      {pollQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPollQuestions((prev) => prev.filter((_, idx) => idx !== qIdx))
                          }
                          className="text-[11px] font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      value={qItem.question}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPollQuestions((prev) =>
                          prev.map((item, idx) =>
                            idx === qIdx ? { ...item, question: val } : item
                          )
                        );
                      }}
                      placeholder="Ej: ¿Qué destino te están consultando más para el próximo trimestre?"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white text-xs sm:text-sm text-[#4d4e4f] outline-none"
                    />

                    <div className="space-y-1.5 pl-1">
                      <span className="block text-[11px] font-semibold text-slate-500">
                        Opciones de respuesta (mínimo 2):
                      </span>
                      {qItem.options.map((opt, oIdx) => (
                        <div key={`poll-q-${qIdx}-opt-${oIdx}`} className="flex items-center gap-2">
                          <input
                            type="text"
                            required={oIdx < 2}
                            value={opt}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPollQuestions((prev) =>
                                prev.map((item, idx) =>
                                  idx === qIdx
                                    ? {
                                        ...item,
                                        options: item.options.map((o, i) =>
                                          i === oIdx ? val : o
                                        ),
                                      }
                                    : item
                                )
                              );
                            }}
                            placeholder={`Opción ${oIdx + 1}`}
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-[#4d4e4f] outline-none"
                          />
                          {qItem.options.length > 2 && (
                            <button
                              type="button"
                              aria-label="Eliminar opción"
                              onClick={() =>
                                setPollQuestions((prev) =>
                                  prev.map((item, idx) =>
                                    idx === qIdx
                                      ? {
                                          ...item,
                                          options: item.options.filter((_, i) => i !== oIdx),
                                        }
                                      : item
                                  )
                                )
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}

                      {qItem.options.length < 8 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPollQuestions((prev) =>
                              prev.map((item, idx) =>
                                idx === qIdx
                                  ? { ...item, options: [...item.options, ''] }
                                  : item
                              )
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1b87c7] hover:underline pt-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Agregar opción</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Subida opcional de imagen a Media (oculta para encuestas) */}
          {kind !== 'poll' ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#4d4e4f] mb-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#1b87c7]" />
                <span>Imagen / Flyer (se guarda en Media · Opcional)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-[#4d4e4f] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#1b87c7]/10 file:text-[#1b87c7] file:font-bold hover:file:bg-[#1b87c7]/20 cursor-pointer"
              />
            </div>
          ) : null}

          {errorMsg ? (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          ) : null}

          {successMsg ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          ) : null}

          {/* Footer de acciones */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-[#4d4e4f] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Crear y publicar</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
