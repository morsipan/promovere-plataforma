'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';

const WHATSAPP_INFLUENCER_MESSAGE =
  'Hola Promovêre, estoy interesado en ser influencer o prensa.';
const WHATSAPP_INFLUENCER_URL = `https://wa.me/5491145876932?text=${encodeURIComponent(
  WHATSAPP_INFLUENCER_MESSAGE
)}`;

function normalizeWhatsAppPhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

/* ============================================================================
   BANNER 1: INVITACIÓN A REFERIDOS (INFLUENCERS O PRENSA) + MODAL EDITABLE
   ============================================================================ */
export interface GestorInfluencerBannerProps {
  gestorName: string;
}

export function GestorInfluencerBanner({ gestorName }: GestorInfluencerBannerProps) {
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Estado del modal de vista previa editable
  const [previewOpen, setPreviewOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sending) setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen, sending]);

  const handleOpenPreview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSendFeedback(null);

    const cleanName = recipientName.trim();
    const cleanEmail = recipientEmail.trim();

    if (!cleanName) {
      setFormError('Ingresá el nombre completo de la persona a invitar.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Ingresá una dirección de correo electrónico válida.');
      return;
    }

    const cleanGestor = gestorName.trim() || 'el equipo de Promovêre';
    setSubject(
      `${cleanName}, te invitamos a formar parte de la red de influencers y prensa de Promovêre`
    );
    setBodyText(
      `Hola ${cleanName}, estuvimos viendo tu material y queremos saber si querés formar parte de la red de influencers o prensa de Promovêre. Mi nombre es ${cleanGestor}. Si estás interesado, hacé clic en el botón.`
    );
    setPreviewOpen(true);
  };

  const handleConfirmSend = async () => {
    setSending(true);
    setSendFeedback(null);
    try {
      const res = await fetch('/api/comunidad/gestor/invite-referral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          recipientEmail: recipientEmail.trim(),
          subject: subject.trim(),
          bodyText: bodyText.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'No se pudo enviar el correo de invitación.');
      }

      setSendFeedback({
        type: 'ok',
        text: data.message || `Correo enviado a ${recipientEmail.trim()}.`,
      });
      setRecipientName('');
      setRecipientEmail('');
      window.setTimeout(() => {
        setPreviewOpen(false);
      }, 1500);
    } catch (err: any) {
      setSendFeedback({
        type: 'err',
        text: err?.message || 'Error al enviar el correo.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section
        id="invitar-influencer-prensa"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#13699c] text-white p-6 sm:p-8 shadow-lg border border-white/15 scroll-mt-24"
      >
        <div className="relative z-10 space-y-5">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Referidos · Red de Influencers y Prensa</span>
            </div>
            <h2 className="font-baloo text-2xl sm:text-3xl font-extrabold leading-tight text-white">
              ¿Conocés influencers o prensa para trabajar con Promovêre? Enviales un correo de invitación.
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed">
              Completá el nombre y correo del contacto para previsualizar, editar si lo necesitás y enviar la invitación oficial desde Gmail.
            </p>
          </div>

          <form
            onSubmit={handleOpenPreview}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-5">
              <label
                htmlFor="gestor-ref-name"
                className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1"
              >
                Nombre completo *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#4d4e4f]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gestor-ref-name"
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Ej: Juan Carlos"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-white text-sm text-[#4d4e4f] placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#3cac59]"
                />
              </div>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="gestor-ref-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1"
              >
                Dirección de correo *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#4d4e4f]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gestor-ref-email"
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="contacto@ejemplo.com"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-white text-sm text-[#4d4e4f] placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#3cac59]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Enviar</span>
              </button>
            </div>
          </form>

          {formError && (
            <p className="text-xs font-bold text-amber-200 bg-black/20 rounded-xl px-3.5 py-2">
              {formError}
            </p>
          )}
        </div>
      </section>

      {/* MODAL DE VISTA PREVIA EDITABLE DEL CORREO */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[85] bg-[#4d4e4f]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa del correo de invitación"
          onClick={() => {
            if (!sending) setPreviewOpen(false);
          }}
        >
          <div
            className="w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-100 bg-[#f9f9f9]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#1b87c7]/12 text-[#1b87c7] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-tight">
                    Vista Previa del Correo (Editable)
                  </h3>
                  <p className="text-[11px] text-[#4d4e4f]/70 truncate">
                    Para: {recipientName.trim()} &lt;{recipientEmail.trim()}&gt;
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                disabled={sending}
                aria-label="Cerrar vista previa"
                className="p-2 rounded-xl hover:bg-slate-200/70 text-[#4d4e4f] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f] mb-1">
                  Asunto del correo
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white text-sm text-[#4d4e4f] outline-none focus:ring-2 focus:ring-[#1b87c7]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f] mb-1">
                  Cuerpo del mensaje (podés editarlo antes de enviar)
                </label>
                <textarea
                  rows={5}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white text-sm text-[#4d4e4f] leading-relaxed outline-none focus:ring-2 focus:ring-[#1b87c7] resize-y"
                />
              </div>

              {/* Previsualización del botón CTA que irá dentro del correo */}
              <div className="rounded-2xl bg-[#f9f9f9] border border-slate-200 p-4 space-y-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/70">
                  Botón incluido en el correo (WhatsApp Promovêre)
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={WHATSAPP_INFLUENCER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3cac59] text-white text-xs font-bold no-underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Quiero sumarme por WhatsApp</span>
                  </a>
                  <span className="text-[11px] text-slate-500">
                    Mensaje: &ldquo;{WHATSAPP_INFLUENCER_MESSAGE}&rdquo;
                  </span>
                </div>
              </div>

              {sendFeedback && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                    sendFeedback.type === 'ok'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                      : 'bg-red-50 border border-red-200 text-red-700'
                  }`}
                >
                  {sendFeedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{sendFeedback.text}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  disabled={sending}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-[#4d4e4f] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSend}
                  disabled={sending || !subject.trim() || !bodyText.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enviando correo...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Confirmar y enviar correo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================================
   BANNER 2: INVITACIÓN AL CANAL OFICIAL DE WHATSAPP TRADE + MODAL EDITABLE
   ============================================================================ */
export interface GestorWhatsAppInviteBannerProps {
  gestorName: string;
  whatsappChannelUrl?: string | null;
  bgClass?: string;
  textClass?: string;
}

export function GestorWhatsAppInviteBanner({
  gestorName,
  whatsappChannelUrl,
  bgClass = 'bg-gradient-to-r from-[#266f39] via-[#3cac59] to-[#1b87c7]',
  textClass = 'text-white',
}: GestorWhatsAppInviteBannerProps) {
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [waMessage, setWaMessage] = useState('');

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  const handleOpenPreview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = contactName.trim();
    const cleanPhone = normalizeWhatsAppPhone(contactPhone);

    if (!cleanName) {
      setFormError('Ingresá el nombre completo del contacto.');
      return;
    }
    if (cleanPhone.length < 8) {
      setFormError('Ingresá un número de teléfono válido con código de país/área (ej. +54 9 11 ...).');
      return;
    }

    const cleanGestor = gestorName.trim() || 'el equipo de Promovêre';
    const channelLinkPart = whatsappChannelUrl
      ? `\n\nSumate desde este enlace oficial: ${whatsappChannelUrl}`
      : '';

    setWaMessage(
      `Hola ${cleanName}, soy ${cleanGestor} de Promovêre. Te invito a sumarte a nuestro Canal Oficial de WhatsApp Trade para recibir alertas instantáneas de promociones, cupos de Fam Tours, lanzamientos hoteleros y novedades comerciales.${channelLinkPart}`
    );
    setPreviewOpen(true);
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = normalizeWhatsAppPhone(contactPhone);
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage.trim())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setPreviewOpen(false);
  };

  return (
    <>
      <section
        id="invitar-whatsapp-trade"
        className={`relative overflow-hidden rounded-3xl ${bgClass} ${textClass} p-6 sm:p-8 shadow-xl scroll-mt-24`}
      >
        <div className="relative z-10 space-y-5">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Canal Directo Trade · Invitación Personalizada</span>
            </div>
            <h2 className={`font-baloo text-2xl sm:text-3xl font-extrabold leading-tight ${textClass}`}>
              Invitá a tus contactos al Canal Oficial de WhatsApp Trade
            </h2>
            <p className="text-xs sm:text-sm opacity-90 mt-1.5 leading-relaxed">
              Ingresá el nombre completo y teléfono del agente u operador para previsualizar y editar el mensaje antes de enviarlo por WhatsApp.
            </p>
          </div>

          <form
            onSubmit={handleOpenPreview}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-5">
              <label
                htmlFor="gestor-wa-name"
                className="block text-[11px] font-bold uppercase tracking-wider opacity-95 mb-1"
              >
                Nombre completo *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#4d4e4f]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gestor-wa-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Ej: Martín González"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-white text-sm text-[#4d4e4f] placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-white"
                />
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="gestor-wa-phone"
                className="block text-[11px] font-bold uppercase tracking-wider opacity-95 mb-1"
              >
                Número de teléfono *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#4d4e4f]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gestor-wa-phone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Ej: +54 9 11 5555 4444"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-white text-sm text-[#4d4e4f] placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-white"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#f9f9f9] text-[#266f39] font-bold text-sm shadow-md transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar invitación</span>
              </button>
            </div>
          </form>

          {formError && (
            <p className="text-xs font-bold text-amber-100 bg-black/20 rounded-xl px-3.5 py-2">
              {formError}
            </p>
          )}
        </div>
      </section>

      {/* MODAL DE VISTA PREVIA EDITABLE DE WHATSAPP */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[85] bg-[#4d4e4f]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa del mensaje de WhatsApp Trade"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-100 bg-[#f9f9f9]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#3cac59]/15 text-[#3cac59] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-baloo text-lg font-extrabold text-[#4d4e4f] leading-tight">
                    Vista Previa de WhatsApp (Editable)
                  </h3>
                  <p className="text-[11px] text-[#4d4e4f]/70 truncate">
                    Para: {contactName.trim()} ({contactPhone.trim()})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Cerrar vista previa de WhatsApp"
                className="p-2 rounded-xl hover:bg-slate-200/70 text-[#4d4e4f] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4d4e4f] mb-1">
                  Mensaje de WhatsApp (podés editarlo o agregar algo antes de abrir)
                </label>
                <textarea
                  rows={6}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white text-sm text-[#4d4e4f] leading-relaxed outline-none focus:ring-2 focus:ring-[#3cac59] resize-y"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-[#4d4e4f] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  disabled={!waMessage.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Confirmar y abrir WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
