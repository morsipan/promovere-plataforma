'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { buildAuthHref, sanitizeRedirectPath } from '@/lib/safeRedirect';
import {
  User,
  Mail,
  Lock,
  Building2,
  Phone,
  Globe2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const COUNTRIES = [
  'Argentina',
  'Chile',
  'Uruguay',
  'Paraguay',
  'Bolivia',
  'Colombia',
  'Brasil',
  'Perú',
  'Otro',
];

const INTEREST_OPTIONS = [
  { value: 'caribe', label: 'Caribe / México' },
  { value: 'brasil', label: 'Brasil' },
  { value: 'europa', label: 'Europa / Grecia y Turquía' },
  { value: 'usa', label: 'Estados Unidos' },
  { value: 'lujo', label: 'Turismo de Lujo / Tailor Made' },
  { value: 'all_inclusive', label: 'All Inclusive' },
  { value: 'solo_adultos', label: 'Solo Adultos' },
  { value: 'familiar', label: 'Familiar' },
  { value: 'grupos_bodas', label: 'Grupos, MICE y Bodas' },
  { value: 'cruceros_circuitos', label: 'Circuitos y Experiencias' },
];

function RegisterPageContent() {
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirectPath(searchParams.get('redirect'));
  const loginHref = buildAuthHref('/comunidad/login', redirectTarget);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [country, setCountry] = useState('Argentina');
  const [role, setRole] = useState<'minorista' | 'mayorista'>('minorista');
  const [interests, setInterests] = useState<string[]>([]);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const toggleInterest = (val: string) => {
    setInterests((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (!acceptTerms) {
      setError('Debés aceptar los Términos y Condiciones y la Política de Privacidad.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
          agencyName,
          whatsapp,
          country,
          role,
          interests,
          acceptTerms,
          redirectUrl: redirectTarget || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'No pudimos completar tu registro.');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Ocurrió un error al enviar tu solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] flex flex-col lg:flex-row font-sans">
      {/* Panel Izquierdo Institucional */}
      <div className="lg:w-5/12 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#3cac59]/30 blur-3xl" />

        <div className="relative z-10">
          <Link
            href="/comunidad"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/90 hover:text-white mb-10 no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Comunidad Promovêre</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#4d4e4f]" />
            <span>Alta B2B · Trade Turístico</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">
            Sumate a la Comunidad Promovêre
          </h1>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
            Plataforma exclusiva y gratuita para agencias de viajes y operadores mayoristas de Latinoamérica. Accedé a kits promocionales, capacitaciones, eventos y herramientas comerciales.
          </p>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/20 space-y-2.5 text-xs sm:text-sm text-white/90">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-white shrink-0" />
            <span>Validación comercial B2B garantizada (sin venta directa B2C)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
            <span>Kits de redes sociales, webinars y calendario trade oficial</span>
          </div>
        </div>
      </div>

      {/* Panel Derecho: Formulario de Registro Nativo */}
      <div className="lg:w-7/12 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-xl bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-10">
          {success ? (
            <div className="py-10 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#3cac59] text-white flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9 text-white" />
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f]">
                ¡Solicitud recibida!
              </h2>
              <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed max-w-md mx-auto">
                Te enviamos un correo para activar tu cuenta. Recordá activarla dentro de los próximos <strong>5 días</strong> para que no se desactive. Apenas inicies sesión vas a poder acceder al contenido que estabas viendo.
              </p>
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href={redirectTarget || '/comunidad'}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold text-sm transition-colors no-underline"
                >
                  {redirectTarget ? 'Volver a la página anterior' : 'Volver a Comunidad'}
                </Link>
                <Link
                  href={loginHref}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#f9f9f9] border border-gray-200 hover:bg-gray-100 text-[#4d4e4f] font-bold text-sm transition-colors no-underline"
                >
                  Ir a Iniciar sesión
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f]">
                  Crear cuenta profesional
                </h2>
                <p className="text-xs sm:text-sm text-[#4d4e4f]/75 mt-1">
                  ¿Ya tenés cuenta aprobada?{' '}
                  <Link href={loginHref} className="text-[#1b87c7] font-bold hover:underline">
                    Iniciar sesión
                  </Link>
                </p>
              </div>

              {error ? (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      Nombre *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Ej. Laura"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      Apellido *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Ej. Fernández"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Email corporativo *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@tuagencia.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                    />
                  </div>
                </div>

                {/* Contraseña + Confirmación */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      Contraseña *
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
                      Confirmar contraseña *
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
                </div>

                {/* Empresa / Agencia */}
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Empresa / Agencia *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="Nombre comercial de tu agencia u operador"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                    />
                  </div>
                </div>

                {/* WhatsApp y País */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      WhatsApp comercial *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+54 9 11 ..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      País *
                    </label>
                    <div className="relative">
                      <Globe2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Tipo de Perfil */}
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-2">
                    Tipo de perfil *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('minorista')}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        role === 'minorista'
                          ? 'border-[#3cac59] bg-[#3cac59]/10 text-[#4d4e4f] font-bold'
                          : 'border-gray-200 bg-[#f9f9f9] text-[#4d4e4f]/80 hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-bold">Agencia de Viajes Minorista</div>
                      <div className="text-[11px] opacity-75 mt-0.5">Venta directa al pasajero</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('mayorista')}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        role === 'mayorista'
                          ? 'border-[#1b87c7] bg-[#1b87c7]/10 text-[#4d4e4f] font-bold'
                          : 'border-gray-200 bg-[#f9f9f9] text-[#4d4e4f]/80 hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-bold">Operador Mayorista</div>
                      <div className="text-[11px] opacity-75 mt-0.5">Distribución a agencias</div>
                    </button>
                  </div>
                </div>

                {/* Intereses principales */}
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-2">
                    Intereses principales (Destinos / Segmentos)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((opt) => {
                      const selected = interests.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => toggleInterest(opt.value)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#1b87c7] border-[#1b87c7] text-white shadow-xs'
                              : 'bg-[#f9f9f9] border-gray-200 text-[#4d4e4f] hover:border-[#1b87c7]/50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aceptación Términos y Condiciones */}
                <label className="flex items-start gap-3 pt-2 cursor-pointer">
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
                    de Promovêre y declaro desempeñarme profesionalmente en el trade turístico.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#3cac59]/25 transition-all disabled:opacity-70 cursor-pointer"
                >
                  <span>{loading ? 'Enviando solicitud...' : 'Enviar solicitud de registro'}</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f9f9f9] flex items-center justify-center text-sm text-[#4d4e4f]">
          Cargando formulario de registro...
        </div>
      }
    >
      <RegisterPageContent />
    </Suspense>
  );
}
