'use client';

import React, { useState } from 'react';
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

interface ContractsClientProps {
  userName: string;
  agencyName: string;
  contracts: MayoristaContractItem[];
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

export default function ContractsClient({
  userName,
  agencyName,
  contracts,
}: ContractsClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<MayoristaContractItem | null>(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openModal = (contract: MayoristaContractItem | null) => {
    setSelectedContract(contract);
    setMessage('');
    setFeedback(null);
    setModalOpen(true);
  };

  const handleRequestUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/comunidad/my-contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractTitle: selectedContract?.title || 'Consulta general de acuerdos',
          brandName: selectedContract?.brandName || '',
          message: message.trim(),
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
                Mis Contratos y Acuerdos Comerciales
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Contactar ejecutivo comercial</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-baloo text-lg font-bold text-[#4d4e4f]">
              Hola {userName}
              {agencyName ? ` · ${agencyName}` : ''}
            </h2>
            <p className="text-sm text-[#4d4e4f]/80 mt-1">
              Aquí visualizás exclusivamente los acuerdos comerciales vigentes, en renovación o históricos asignados a tu cuenta mayorista. Esta información es confidencial y nunca se publica.
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#4d4e4f]/10 text-[#4d4e4f] text-xs font-bold">
            <FileText className="w-3.5 h-3.5" />
            <span>
              {contracts.length} {contracts.length === 1 ? 'acuerdo asignado' : 'acuerdos asignados'}
            </span>
          </span>
        </div>

        {contracts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-baloo text-lg font-bold text-[#4d4e4f]">
              Aún no tenés contratos cargados en el portal
            </h3>
            <p className="text-sm text-[#4d4e4f]/75 max-w-md mx-auto">
              Si ya operás acuerdos directos con nuestras marcas representadas y necesitás incorporarlos o actualizar documentación, escribinos en un clic.
            </p>
            <button
              type="button"
              onClick={() => openModal(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Solicitar actualización / Contactar ejecutivo</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {contracts.map((contract) => {
              const statusMeta = STATUS_META[contract.status] || {
                label: contract.status,
                badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
              };

              return (
                <article
                  key={String(contract.id)}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-xs font-bold">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{contract.brandName}</span>
                      </span>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-bold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight">
                      {contract.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#4d4e4f]/75 bg-[#f9f9f9] rounded-xl px-3.5 py-2.5 border border-slate-200/60">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#3cac59]" />
                        <strong>Inicio:</strong> {formatDate(contract.startDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#1b87c7]" />
                        <strong>Vencimiento:</strong> {formatDate(contract.endDate)}
                      </span>
                    </div>

                    {contract.operationalConditions && (
                      <div className="text-sm text-[#4d4e4f]/85 leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-3.5 border border-slate-100">
                        {contract.operationalConditions}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                    {contract.attachment?.url && (
                      <a
                        href={contract.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={contract.attachment.filename}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold no-underline shadow-xs transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Descargar PDF</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => openModal(contract)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#4d4e4f] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#1b87c7]" />
                      <span>Solicitar actualización / Contactar ejecutivo</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal rápido de solicitud de actualización / contacto ejecutivo */}
      <ContractInquiryModal
        open={modalOpen}
        contract={selectedContract}
        message={message}
        setMessage={setMessage}
        submitting={submitting}
        feedback={feedback}
        onClose={() => {
          setModalOpen(false);
          setSelectedContract(null);
          setFeedback(null);
        }}
        onSubmit={handleRequestUpdate}
      />
    </div>
  );
}

function ContractInquiryModal({
  open,
  contract,
  message,
  setMessage,
  submitting,
  feedback,
  onClose,
  onSubmit,
}: {
  open: boolean;
  contract: MayoristaContractItem | null;
  message: string;
  setMessage: (v: string) => void;
  submitting: boolean;
  feedback: { type: 'ok' | 'err'; text: string } | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!open) return null;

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
              {contract ? `Actualizar acuerdo: ${contract.brandName}` : 'Contactar a tu ejecutivo'}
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

        {contract && (
          <div className="rounded-xl bg-[#f9f9f9] border border-slate-200/70 px-3.5 py-2.5 text-xs text-[#4d4e4f]/80">
            <strong>Acuerdo seleccionado:</strong> {contract.title}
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
                placeholder="Ej: Necesitamos renovar vigencia para temporada 2027, actualizar anexos operativos o coordinar una reunión comercial..."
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
                    <span>Enviar solicitud</span>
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
