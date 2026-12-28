'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';

export interface MayoristaContractItem {
  id: string | number;
  title: string;
  status: 'activo' | 'en_renovacion' | 'pendiente' | 'vencido' | string;
  brandName: string;
  startDate?: string | null;
  endDate?: string | null;
  operationalConditions?: string | null;
  attachment?: {
    id: string | number;
    url: string;
    filename: string;
  } | null;
  updatedAt?: string | null;
}

export interface ContractCatalogEntry {
  key: string;
  name: string;
  category: string;
  countryOrSubtitle: string;
  kind: 'rep' | 'partner';
  logoUrl: string;
  isActive: boolean;
  contract: MayoristaContractItem | null;
}

interface ContractsClientProps {
  userName: string;
  agencyName: string;
  contracts: MayoristaContractItem[];
  catalogEntries: ContractCatalogEntry[];
  extraContracts?: MayoristaContractItem[];
}

const STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  activo: {
    label: 'Activo',
    badgeClass: 'bg-[#3cac59]/15 text-[#266f39] border-[#3cac59]/30',
  },
  en_renovacion: {
    label: 'En renovación',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  pendiente: {
    label: 'Pendiente',
    badgeClass: 'bg-[#1b87c7]/10 text-[#1b87c7] border-[#1b87c7]/25',
  },
  vencido: {
    label: 'Vencido',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  no_activo: {
    label: 'No activo',
    badgeClass: 'bg-slate-100 text-[#4d4e4f]/75 border-slate-200',
  },
};

function formatDate(iso?: string | null): string {
  if (!iso) return 'A confirmar';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'A confirmar';
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Buenos_Aires',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '00';
    return `${get('day')}/${get('month')}/${get('year')}`;
  } catch {
    return 'A confirmar';
  }
}

type CatalogFilter = 'all' | 'active' | 'inactive' | 'rep' | 'partner';

export default function ContractsClient({
  userName,
  agencyName,
  contracts,
  catalogEntries,
  extraContracts = [],
}: ContractsClientProps) {
  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'update' | 'activate' | 'general'>('general');
  const [selectedBrandName, setSelectedBrandName] = useState('');
  const [selectedContractTitle, setSelectedContractTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const counts = useMemo(() => {
    const active = catalogEntries.filter((e) => e.isActive).length;
    const inactive = catalogEntries.length - active;
    const reps = catalogEntries.filter((e) => e.kind === 'rep').length;
    const partners = catalogEntries.filter((e) => e.kind === 'partner').length;
    return { all: catalogEntries.length, active, inactive, reps, partners };
  }, [catalogEntries]);

  const filteredEntries = useMemo(() => {
    if (filter === 'active') return catalogEntries.filter((e) => e.isActive);
    if (filter === 'inactive') return catalogEntries.filter((e) => !e.isActive);
    if (filter === 'rep') return catalogEntries.filter((e) => e.kind === 'rep');
    if (filter === 'partner') return catalogEntries.filter((e) => e.kind === 'partner');
    return catalogEntries;
  }, [catalogEntries, filter]);

  const openModal = (opts: {
    mode: 'update' | 'activate' | 'general';
    brandName?: string;
    contractTitle?: string;
  }) => {
    setModalMode(opts.mode);
    setSelectedBrandName(opts.brandName || '');
    setSelectedContractTitle(
      opts.contractTitle ||
        (opts.mode === 'activate' && opts.brandName
          ? `Solicitud de activación — ${opts.brandName}`
          : 'Consulta general de acuerdos')
    );
    setMessage('');
    setFeedback(null);
    setModalOpen(true);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/comunidad/my-contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractTitle: selectedContractTitle || 'Consulta general de acuerdos',
          brandName: selectedBrandName,
          message:
            message.trim() ||
            (modalMode === 'activate' && selectedBrandName
              ? `Solicito la activación del contrato/acuerdo comercial para ${selectedBrandName}.`
              : ''),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data?.error || 'No se pudo enviar la solicitud.',
        });
        return;
      }

      setFeedback({
        type: 'ok',
        text: data?.message || 'Tu solicitud fue registrada. Un ejecutivo se pondrá en contacto.',
      });
      setMessage('');
    } catch {
      setFeedback({
        type: 'err',
        text: 'Error de conexión al enviar la solicitud.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-roboto">
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/comunidad/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-[#4d4e4f] text-xs font-bold no-underline transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Portal</span>
            </Link>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3cac59]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Área Privada Mayoristas</span>
              </div>
              <h1 className="font-baloo text-xl sm:text-2xl font-extrabold text-[#4d4e4f] leading-tight">
                Contratos Activos y Catálogo Completo
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal({ mode: 'general' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Contactar ejecutivo comercial</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-baloo text-lg font-bold text-[#4d4e4f]">
              Hola {userName}
              {agencyName ? ` · ${agencyName}` : ''}
            </h2>
            <p className="text-sm text-[#4d4e4f]/80 mt-1 max-w-2xl">
              Visualizá todas las REPs y partners del ecosistema Promovêre con su estado para tu cuenta mayorista. Podés descargar los acuerdos vigentes o solicitar la activación de cualquier marca pendiente. Esta información es confidencial y nunca se publica.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3cac59]/12 border border-[#3cac59]/25 text-[#266f39] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{counts.active} Activos</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-[#4d4e4f] text-xs font-bold">
              <FileText className="w-3.5 h-3.5" />
              <span>{counts.inactive} No activos</span>
            </span>
          </div>
        </div>

        {/* Filtros del catálogo completo */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: 'Todos', count: counts.all },
              { key: 'active', label: 'Activos', count: counts.active },
              { key: 'inactive', label: 'No activos', count: counts.inactive },
              { key: 'rep', label: 'REPs', count: counts.reps },
              { key: 'partner', label: 'Partners', count: counts.partners },
            ] as Array<{ key: CatalogFilter; label: string; count: number }>
          ).map((f) => {
            const isSelected = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#1b87c7] text-white border-[#1b87c7]'
                    : 'bg-white text-[#4d4e4f] border-slate-200 hover:border-[#1b87c7]/50'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#f9f9f9] text-[#4d4e4f]/70'
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Listado completo de REPs y Partners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredEntries.map((entry) => {
            const c = entry.contract;
            const statusKey = c ? c.status : 'no_activo';
            const statusMeta = STATUS_META[statusKey] || STATUS_META.no_activo;
            const showActiveLabel = entry.isActive;

            return (
              <article
                key={entry.key}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-xs font-bold">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{entry.kind === 'rep' ? 'REP Oficial' : 'Partner'}</span>
                      </span>
                      {entry.countryOrSubtitle ? (
                        <span className="text-[11px] font-semibold text-[#4d4e4f]/65">
                          {entry.countryOrSubtitle}
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-bold shrink-0 ${statusMeta.badgeClass}`}
                    >
                      {showActiveLabel ? 'Activo' : c ? statusMeta.label : 'No activo'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {entry.logoUrl ? (
                      <div className="w-12 h-12 rounded-xl bg-[#f9f9f9] border border-slate-100 p-1.5 flex items-center justify-center shrink-0">
                        <img
                          src={entry.logoUrl}
                          alt={entry.name}
                          loading="lazy"
                          className="max-h-9 max-w-full w-auto object-contain"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight">
                        {entry.name}
                      </h3>
                      <p className="text-xs text-[#4d4e4f]/65 truncate">{entry.category}</p>
                    </div>
                  </div>

                  {c ? (
                    <>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4d4e4f]/75 bg-[#f9f9f9] rounded-xl px-3.5 py-2.5 border border-slate-200/60">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#3cac59]" />
                          <strong>Inicio:</strong> {formatDate(c.startDate)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#1b87c7]" />
                          <strong>Vencimiento:</strong> {formatDate(c.endDate)}
                        </span>
                      </div>
                      {c.operationalConditions ? (
                        <div className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
                          {c.operationalConditions}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-xs sm:text-sm text-[#4d4e4f]/70 bg-[#f9f9f9] rounded-xl px-3.5 py-3 border border-dashed border-slate-200">
                      Esta marca aún no figura con contrato activo en tu cuenta mayorista. Solicitá la activación para recibir condiciones y documentación comercial.
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  {c?.attachment?.url ? (
                    <a
                      href={c.attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={c.attachment.filename}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold no-underline shadow-xs transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descargar PDF</span>
                    </a>
                  ) : null}

                  {entry.isActive ? (
                    <button
                      type="button"
                      onClick={() =>
                        openModal({
                          mode: 'update',
                          brandName: entry.name,
                          contractTitle: c?.title || entry.name,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#1b87c7]" />
                      <span>Solicitar actualización</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        openModal({
                          mode: 'activate',
                          brandName: entry.name,
                          contractTitle: c?.title || `Activación — ${entry.name}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Solicitar activación</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Acuerdos adicionales que no estén en el catálogo principal */}
        {extraContracts.length > 0 && (
          <section className="space-y-3 pt-2">
            <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
              Otros acuerdos asignados ({extraContracts.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {extraContracts.map((contract) => {
                const statusMeta = STATUS_META[contract.status] || STATUS_META.no_activo;
                return (
                  <article
                    key={String(contract.id)}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#1b87c7]">{contract.brandName}</p>
                        <h4 className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
                          {contract.title}
                        </h4>
                      </div>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-bold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {contract.attachment?.url ? (
                        <a
                          href={contract.attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={contract.attachment.filename}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold no-underline"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar PDF</span>
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() =>
                          openModal({
                            mode: 'update',
                            brandName: contract.brandName,
                            contractTitle: contract.title,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] text-xs font-bold cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#1b87c7]" />
                        <span>Contactar ejecutivo</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <p className="text-xs text-[#4d4e4f]/55 text-center pt-2">
          Total en catálogo: {catalogEntries.length} marcas · Acuerdos registrados en tu cuenta: {contracts.length}
        </p>
      </main>

      <ContractInquiryModal
        open={modalOpen}
        mode={modalMode}
        brandName={selectedBrandName}
        contractTitle={selectedContractTitle}
        message={message}
        setMessage={setMessage}
        submitting={submitting}
        feedback={feedback}
        onClose={() => {
          setModalOpen(false);
          setFeedback(null);
        }}
        onSubmit={handleRequestSubmit}
      />
    </div>
  );
}

function ContractInquiryModal({
  open,
  mode,
  brandName,
  contractTitle,
  message,
  setMessage,
  submitting,
  feedback,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: 'update' | 'activate' | 'general';
  brandName: string;
  contractTitle: string;
  message: string;
  setMessage: (v: string) => void;
  submitting: boolean;
  feedback: { type: 'ok' | 'err'; text: string } | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!open) return null;

  const heading =
    mode === 'activate' && brandName
      ? `Solicitar activación: ${brandName}`
      : mode === 'update' && brandName
        ? `Actualizar acuerdo: ${brandName}`
        : 'Contactar a tu ejecutivo';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border border-slate-200 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b87c7]">
              Contacto Ejecutivo Directo
            </span>
            <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight mt-0.5">
              {heading}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {contractTitle && mode !== 'general' && (
          <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 px-3.5 py-2.5 text-xs text-[#4d4e4f]/80">
            <strong>Referencia:</strong> {contractTitle}
          </div>
        )}

        {feedback?.type === 'ok' ? (
          <div className="rounded-2xl bg-[#3cac59]/10 border border-[#3cac59]/30 p-4 text-sm text-[#266f39] flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Solicitud registrada en CRM</p>
              <p className="text-xs mt-1">{feedback.text}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                Detalle de tu solicitud (opcional)
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={800}
                placeholder={
                  mode === 'activate'
                    ? 'Ej: Nos interesa activar el contrato comercial para comercializar esta marca en nuestro catálogo mayorista...'
                    : 'Ej: Necesitamos renovar vigencia para temporada 2027, actualizar anexos operativos o coordinar una reunión comercial...'
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#4d4e4f] focus:border-[#1b87c7] focus:outline-none focus:ring-2 focus:ring-[#1b87c7]/20"
              />
            </div>

            {feedback?.type === 'err' && (
              <p className="text-xs font-semibold text-red-600">{feedback.text}</p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] disabled:bg-slate-300 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{mode === 'activate' ? 'Solicitar activación' : 'Enviar solicitud'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
