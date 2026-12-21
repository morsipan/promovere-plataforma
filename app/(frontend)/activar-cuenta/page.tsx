'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { buildAuthHref, sanitizeRedirectPath } from '@/lib/safeRedirect';
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Building2,
  Mail,
} from 'lucide-react';

interface ValidatedContact {
  name: string;
  firstName: string;
  email: string;
  agencyName: string;
  role: string;
}

function ActivarCuentaContent() {
  const searchParams = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const redirectTarget = sanitizeRedirectPath(searchParams.get('redirect'));
  const loginHref = buildAuthHref('/comunidad/login', redirectTarget);

  const [checking, setChecking] = useState(true);
  const [contact, setContact] = useState<ValidatedContact | null>(null);
  const [invalidReason, setInvalidReason] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    let active = true;
    async function validate() {
      if (!token) {
        setInvalidReason('No se encontró un token de activación válido en el enlace.');
        setChecking(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/auth/validate-activation?token=${encodeURIComponent(token)}`
        );
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && data?.valid && data?.user) {
          setContact(data.user);
        } else {
          setInvalidReason(
            data?.error || 'El enlace de activación es inválido o expiró.'
          );
        }
      } catch {
        if (active) {
          setInvalidReason('No pudimos verificar el enlace en este momento.');
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    validate();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (password.length < 8) {
      setFormError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Las contraseñas no coinciden.');
      return;
    }

    if (!acceptTerms) {
      setFormError('Debés aceptar los Términos y Condiciones y la Política de Privacidad.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/complete-activation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, acceptTerms }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo activar la cuenta.');
      }
      setActivated(true);
    } catch (err: any) {
      setFormError(err?.message || 'Ocurrió un error al activar tu cuenta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] flex items-center justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-gray-200/90 shadow-lg overflow-hidden">
        {/* Cabecera de marca */}
        <div className="bg-gradient-to-r from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] p-6 sm:p-8 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#4d4e4f]" />
            <span>Comunidad Promovêre · Activación</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-black text-white leading-tight">
            Activá tu cuenta profesional
          </h1>
          <p className="text-xs sm:text-sm text-white/90 mt-1">
            Generá tu contraseña personal para ingresar al nuevo portal B2B.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {checking ? (
            <div className="py-10 text-center text-sm text-[#4d4e4f]/75">
              Validando tu enlace de activación...
            </div>
          ) : activated ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#3cac59] text-white flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9 text-white" />
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f]">
                ¡Cuenta activada con éxito!
              </h2>
              <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed">
                Tu contraseña quedó configurada y te enviamos un correo de confirmación. Ya podés iniciar sesión y acceder a todas las herramientas de Comunidad Promovêre.
              </p>
              <Link
                href={loginHref}
                className="inline-flex items-center justify-center gap-2 w-full py-4 px-6 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold text-sm sm:text-base shadow-md no-underline transition-colors"
              >
                <span>{redirectTarget ? 'Iniciar sesión y continuar' : 'Iniciar sesión ahora'}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>
            </div>
          ) : invalidReason || !contact ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h2 className="font-heading text-2xl font-black text-[#4d4e4f]">
                Enlace inválido o expirado
              </h2>
              <p className="text-sm text-[#4d4e4f]/80 leading-relaxed">
                {invalidReason}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href="mailto:marketing@promovere.com.ar?subject=Solicitar%20nuevo%20enlace%20de%20activaci%C3%B3n%20Comunidad"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold text-xs sm:text-sm no-underline transition-colors"
                >
                  Solicitar nuevo enlace
                </a>
                <Link
                  href={loginHref}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f9f9f9] border border-gray-200 hover:bg-gray-100 text-[#4d4e4f] font-bold text-xs sm:text-sm no-underline transition-colors"
                >
                  Ir a Iniciar sesión
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Ficha del contacto validado */}
              <div className="rounded-2xl bg-[#f9f9f9] border border-gray-200/90 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-bold text-base text-[#4d4e4f]">
                    {contact.name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-[11px] font-bold uppercase">
                    {contact.role === 'mayorista' ? 'Mayorista' : 'Minorista'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#4d4e4f]/80">
                  <Mail className="w-3.5 h-3.5 text-[#4d4e4f]/60" />
                  <span>{contact.email}</span>
                </div>
                {contact.agencyName ? (
                  <div className="flex items-center gap-1.5 text-xs text-[#4d4e4f]/80">
                    <Building2 className="w-3.5 h-3.5 text-[#4d4e4f]/60" />
                    <span>{contact.agencyName}</span>
                  </div>
                ) : null}
              </div>

              {formError ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              ) : null}

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  Nueva contraseña *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  Confirmar nueva contraseña *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repetí tu contraseña"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 rounded border-gray-300 text-[#3cac59] focus:ring-[#3cac59]"
                />
                <span className="text-xs text-[#4d4e4f]/80 leading-relaxed">
                  Acepto los{' '}
                  <a
                    href="/terminos-y-condiciones"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1b87c7] font-bold hover:underline"
                  >
                    Términos y Condiciones y Política de Privacidad
                  </a>{' '}
                  de Promovêre.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#3cac59]/25 transition-all disabled:opacity-70 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>{submitting ? 'Activando cuenta...' : 'Guardar contraseña y activar cuenta'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ActivarCuentaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f9f9f9] flex items-center justify-center text-sm text-[#4d4e4f]">
          Cargando activación de cuenta...
        </div>
      }
    >
      <ActivarCuentaContent />
    </Suspense>
  );
}
