'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Mail,
  Send,
  X,
} from 'lucide-react';
import type { EmailActivationStatus } from '@/lib/accountActivation';

function formatRemainingText(status: EmailActivationStatus): string {
  if (status.isExpired) {
    return 'El plazo de 5 días está vencido.';
  }
  if (status.daysRemaining === 1) {
    return 'Te queda 1 día para activarla.';
  }
  return `Te quedan ${status.daysRemaining} días para activarla.`;
}

interface ActivationPendingBannerProps {
  status: EmailActivationStatus;
  userEmail?: string | null;
}

/**
 * Aviso superior no bloqueante mostrado durante el período de gracia de 5 días
 * cuando el usuario inició sesión pero aún no activó su correo electrónico.
 */
export function ActivationPendingBanner({
  status,
  userEmail,
}: ActivationPendingBannerProps) {
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!status.isPending) return null;

  const handleResend = async () => {
    setResending(true);
    setFeedback(null);
    try {
      const currentPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}${window.location.hash}`
          : '/comunidad/dashboard';
      const res = await fetch('/api/auth/resend-activation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ redirectUrl: currentPath }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data?.error || 'No pudimos reenviar el correo de activación en este momento.',
        });
        return;
      }
      setFeedback({
        type: 'ok',
        text:
          data?.message ||
          `Te reenviamos el enlace de activación${userEmail ? ` a ${userEmail}` : ''}.`,
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Error de conexión al intentar reenviar el correo de activación.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      role="status"
      className="mb-4 sm:mb-6 rounded-2xl border border-amber-300/90 bg-amber-50/95 px-4 py-3.5 sm:px-5 sm:py-4 text-[#4d4e4f] shadow-xs font-roboto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-baloo text-sm sm:text-base font-extrabold text-[#4d4e4f] leading-tight">
                Falta activar tu cuenta por correo electrónico
              </p>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[11px] font-bold text-amber-800">
                <Clock className="w-3 h-3" />
                <span>Plazo: {status.graceDays} días</span>
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#4d4e4f]/85 leading-relaxed">
              Podés seguir recorriendo el material disponible durante este período de gracia, pero si no activás tu correo dentro de los <strong>5 días</strong> tu cuenta se desactivará.{' '}
              <span className="font-semibold text-amber-900">{formatRemainingText(status)}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] text-white text-xs font-bold shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
        >
          {resending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Enviando...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Reenviar correo</span>
            </>
          )}
        </button>
      </div>

      {feedback ? (
        <div
          className={`mt-3 pt-2.5 border-t border-amber-200/80 text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'ok' ? 'text-[#266f39]' : 'text-red-700'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#3cac59] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}
    </div>
  );
}

interface PanelActivationInfoIconProps {
  status: EmailActivationStatus;
  userEmail?: string | null;
  size?: 'sm' | 'md';
  tone?: 'light' | 'amber';
}

/**
 * Ícono informativo `(i)` junto a "Mi panel" con tooltip al pasar el cursor
 * y modal explicativo al hacer clic recordando activar la cuenta en 5 días.
 */
export function PanelActivationInfoIcon({
  status,
  userEmail,
  size = 'sm',
  tone = 'amber',
}: PanelActivationInfoIconProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !resending) setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, resending]);

  if (!status.isPending) return null;

  const tooltipText =
    'Recordá activar tu cuenta desde tu correo. Si no la activás en 5 días, se desactivará.';

  const handleResend = async () => {
    setResending(true);
    setFeedback(null);
    try {
      const currentPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}${window.location.hash}`
          : '/comunidad/dashboard';
      const res = await fetch('/api/auth/resend-activation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ redirectUrl: currentPath }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'err',
          text: data?.error || 'No pudimos reenviar el correo de activación.',
        });
        return;
      }
      setFeedback({
        type: 'ok',
        text:
          data?.message ||
          `Correo de activación reenviado${userEmail ? ` a ${userEmail}` : ''}.`,
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Error de conexión al reenviar el correo.',
      });
    } finally {
      setResending(false);
    }
  };

  const buttonClasses =
    tone === 'light'
      ? 'bg-white/20 hover:bg-white/30 text-white border border-white/40'
      : 'bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300';

  const dimClass = size === 'md' ? 'w-7 h-7' : 'w-6 h-6';

  return (
    <>
      <span className="relative inline-flex items-center group">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setFeedback(null);
            setModalOpen(true);
          }}
          aria-label="Información sobre activación de cuenta pendiente"
          title={tooltipText}
          className={`${dimClass} rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${buttonClasses}`}
        >
          <Info className={size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
        </button>

        {/* Tooltip visual accesible al hover / focus */}
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 w-56 rounded-xl bg-[#4d4e4f] text-white text-[11px] leading-snug font-medium px-3 py-2 shadow-lg font-roboto text-center"
        >
          {tooltipText}
        </span>
      </span>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-[90] bg-[#4d4e4f]/65 backdrop-blur-xs flex items-center justify-center p-4 font-roboto"
          role="dialog"
          aria-modal="true"
          aria-label="Recordatorio de activación de cuenta"
          onClick={() => {
            if (!resending) setModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden text-[#4d4e4f]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#f9f9f9] border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-tight">
                  Activá tu cuenta por correo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={resending}
                aria-label="Cerrar aviso"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#4d4e4f] hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-[#4d4e4f]/85 leading-relaxed">
                Tu sesión está activa en período de gracia para que puedas explorar el material, pero todavía falta confirmar tu correo electrónico
                {userEmail ? (
                  <>
                    {' '}
                    (<strong className="text-[#4d4e4f]">{userEmail}</strong>)
                  </>
                ) : null}
                .
              </p>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#4d4e4f]">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Importante:</strong> si no activás tu cuenta en un plazo de{' '}
                  <strong>5 días</strong>, se desactivará automáticamente.{' '}
                  <span className="font-semibold text-amber-900">
                    {formatRemainingText(status)}
                  </span>
                </p>
              </div>

              {feedback ? (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                    feedback.type === 'ok'
                      ? 'bg-[#ecfdf5] border border-[#3cac59]/40 text-[#266f39]'
                      : 'bg-red-50 border border-red-200 text-red-700'
                  }`}
                >
                  {feedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#3cac59] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              ) : null}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#4d4e4f] cursor-pointer"
                >
                  Entendido
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {resending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Reenviando...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Reenviar correo de activación</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
