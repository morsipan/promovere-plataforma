'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowLeft,
  Copy,
  Check,
  Mail,
  MapPin,
  CloudSun,
  Zap,
  Calendar,
  Building2,
  Utensils,
  Lightbulb,
  ExternalLink,
  Clock,
  AlertCircle,
} from 'lucide-react';
import type { StructuredItinerary } from '@/app/api/ai/itinerary/route';

export interface SavedItineraryItem {
  id: string | number;
  destination: string;
  travelMonth?: string | null;
  travelProfile?: string | null;
  hotelType?: string | null;
  resultJson?: StructuredItinerary | null;
  resultText?: string | null;
  createdAt?: string | null;
}

interface ItineraryGeneratorClientProps {
  userName: string;
  userEmail: string;
  initialUsage: {
    used: number;
    limit: number;
    remaining: number;
  };
  initialHistory: SavedItineraryItem[];
}

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const PROFILES = [
  'Pareja / Luna de miel',
  'Familia con niños',
  'Solo adultos / Relax',
  'Grupos / Amigos',
  'Lujo / Tailor Made',
];

export default function ItineraryGeneratorClient({
  userName,
  userEmail,
  initialUsage,
  initialHistory,
}: ItineraryGeneratorClientProps) {
  const [destination, setDestination] = useState('');
  const [travelMonth, setTravelMonth] = useState('Marzo');
  const [travelProfile, setTravelProfile] = useState('Pareja / Luna de miel');
  const [hotelType, setHotelType] = useState('');
  const [includedServices, setIncludedServices] = useState('');
  const [interests, setInterests] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState(initialUsage);
  const [history, setHistory] = useState<SavedItineraryItem[]>(initialHistory);

  const [activeResult, setActiveResult] = useState<{
    destination: string;
    travelMonth?: string | null;
    travelProfile?: string | null;
    itinerary: StructuredItinerary;
    plainText: string;
  } | null>(
    initialHistory[0]?.resultJson && initialHistory[0]?.resultText
      ? {
          destination: initialHistory[0].destination,
          travelMonth: initialHistory[0].travelMonth,
          travelProfile: initialHistory[0].travelProfile,
          itinerary: initialHistory[0].resultJson,
          plainText: initialHistory[0].resultText,
        }
      : null
  );

  const [copied, setCopied] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmailFeedback(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          destination,
          travelMonth,
          travelProfile,
          hotelType,
          includedServices,
          interests,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (data?.usage) {
        setUsage(data.usage);
      }

      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo generar el itinerario.');
      }

      const nextResult = {
        destination,
        travelMonth,
        travelProfile,
        itinerary: data.itinerary as StructuredItinerary,
        plainText: String(data.plainText || ''),
      };

      setActiveResult(nextResult);
      setHistory((prev) => [
        {
          id: data.generationId || Date.now(),
          destination,
          travelMonth,
          travelProfile,
          hotelType,
          resultJson: data.itinerary,
          resultText: data.plainText,
          createdAt: new Date().toISOString(),
        },
        ...prev.slice(0, 14),
      ]);
    } catch (err: any) {
      setError(err?.message || 'Error inesperado al generar el itinerario.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!activeResult?.plainText) return;
    try {
      await navigator.clipboard.writeText(activeResult.plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleSendEmailCopy = async () => {
    if (!activeResult) return;
    setEmailing(true);
    setEmailFeedback(null);
    try {
      const res = await fetch('/api/ai/itinerary/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          destination: activeResult.destination,
          plainText: activeResult.plainText,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEmailFeedback(data?.error || 'No se pudo enviar la copia por email.');
        return;
      }
      setEmailFeedback(data?.message || `Copia enviada a ${userEmail}.`);
    } catch {
      setEmailFeedback('Error de red al enviar el correo.');
    } finally {
      setEmailing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      {/* Header superior del módulo */}
      <header className="bg-gradient-to-r from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Link
            href="/comunidad/dashboard"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/90 hover:text-white mb-4 no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Panel de Comunidad</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-3 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#4d4e4f]" />
                <span>Herramientas Inteligentes IA</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-4xl font-black text-white leading-tight">
                Generador de Itinerarios Inteligentes
              </h1>
              <p className="text-sm sm:text-base text-white/90 mt-1.5 max-w-2xl">
                Hola {userName}. Creá propuestas día por día listas para copiar y enviar a tus pasajeros en segundos, sin tarifas ni precios inventados.
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl px-4 py-3 text-right shrink-0">
              <div className="text-[11px] uppercase tracking-wider text-white/80 font-bold">
                Cupo diario IA
              </div>
              <div className="font-heading text-xl font-black text-white">
                {usage.used} / {usage.limit} usadas hoy
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal en 2 columnas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Columna izquierda: Formulario + Historial (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6 sm:p-7">
              <h2 className="font-heading text-xl font-black text-[#4d4e4f] mb-4">
                Datos del viaje
              </h2>

              {error ? (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              ) : null}

              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Destino y cantidad de noches *
                  </label>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Ej. Cancún, 7 noches"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      Mes de viaje
                    </label>
                    <select
                      value={travelMonth}
                      onChange={(e) => setTravelMonth(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                      Perfil del viaje
                    </label>
                    <select
                      value={travelProfile}
                      onChange={(e) => setTravelProfile(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
                    >
                      {PROFILES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Tipo de hotelería o propiedad específica
                  </label>
                  <input
                    type="text"
                    value={hotelType}
                    onChange={(e) => setHotelType(e.target.value)}
                    placeholder="Ej. Hotel boutique o ATELIER Playa Mujeres"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Servicios incluidos
                  </label>
                  <textarea
                    rows={2}
                    value={includedServices}
                    onChange={(e) => setIncludedServices(e.target.value)}
                    placeholder="Ej. Aéreos con Copa Airlines, traslados ida y vuelta, seguro médico"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                    Intereses o notas adicionales
                  </label>
                  <textarea
                    rows={2}
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Ej. Sugerencias de gastronomía y vida nocturna"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1b87c7] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#3cac59]/25 transition-all disabled:opacity-65 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>{loading ? 'Generando propuesta con IA...' : 'Generar Itinerario Inteligente'}</span>
                </button>
              </form>
            </div>

            {/* Historial reciente del usuario */}
            <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-[#1b87c7]" />
                <h3 className="font-heading text-lg font-bold text-[#4d4e4f]">
                  Tus últimos itinerarios ({history.length})
                </h3>
              </div>

              {history.length === 0 ? (
                <p className="text-xs sm:text-sm text-[#4d4e4f]/65">
                  Aún no generaste itinerarios. Completá el formulario para crear tu primera propuesta.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {history.map((item) => (
                    <button
                      key={String(item.id)}
                      type="button"
                      onClick={() => {
                        if (item.resultJson && item.resultText) {
                          setActiveResult({
                            destination: item.destination,
                            travelMonth: item.travelMonth,
                            travelProfile: item.travelProfile,
                            itinerary: item.resultJson,
                            plainText: item.resultText,
                          });
                          setEmailFeedback(null);
                        }
                      }}
                      className="w-full text-left p-3 rounded-xl border border-gray-200/80 bg-[#f9f9f9] hover:border-[#1b87c7]/50 hover:bg-white transition-all cursor-pointer"
                    >
                      <div className="font-bold text-sm text-[#4d4e4f] truncate">
                        {item.destination}
                      </div>
                      <div className="text-xs text-[#4d4e4f]/65 mt-0.5">
                        {[item.travelMonth, item.travelProfile].filter(Boolean).join(' · ')}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Columna derecha: Resultado formateado en tarjetas (7 cols) */}
          <div className="lg:col-span-7">
            {!activeResult ? (
              <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-10 sm:p-14 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h2 className="font-heading text-2xl font-black text-[#4d4e4f] mb-2">
                  Tu itinerario aparecerá aquí
                </h2>
                <p className="text-sm text-[#4d4e4f]/75 max-w-md mx-auto leading-relaxed">
                  Completá el destino, mes, perfil del pasajero e intereses. Generaremos una propuesta editorial estructurada lista para copiar o enviarte por email.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Barra de acciones */}
                <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-black text-[#4d4e4f]">
                      {activeResult.destination}
                    </h2>
                    <p className="text-xs text-[#4d4e4f]/70">
                      {[activeResult.travelMonth, activeResult.travelProfile]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? '¡Copiado!' : 'Copiar itinerario completo'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={emailing}
                      onClick={handleSendEmailCopy}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors disabled:opacity-65 cursor-pointer"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{emailing ? 'Enviando...' : 'Enviarme copia a mi email'}</span>
                    </button>
                  </div>
                </div>

                {emailFeedback ? (
                  <div className="p-3.5 rounded-xl bg-[#1b87c7]/10 border border-[#1b87c7]/25 text-[#146293] text-xs sm:text-sm font-semibold">
                    {emailFeedback}
                  </div>
                ) : null}

                {/* 1. Introducción inspiradora */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-6">
                  <h3 className="font-heading text-lg font-bold text-[#4d4e4f] mb-2">
                    Introducción
                  </h3>
                  <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                    {activeResult.itinerary.introduccion}
                  </p>
                </div>

                {/* 2. Información útil del destino */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-2">
                      <MapPin className="w-4 h-4" />
                      <span>Ubicación</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                      {activeResult.itinerary.infoDestino?.ubicacion}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3cac59] mb-2">
                      <CloudSun className="w-4 h-4" />
                      <span>Clima</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                      {activeResult.itinerary.infoDestino?.clima}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4d4e4f] mb-2">
                      <Zap className="w-4 h-4" />
                      <span>Datos Técnicos</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                      {activeResult.itinerary.infoDestino?.datosTecnicos}
                    </p>
                  </div>
                </div>

                {/* 3. Sugerencia día por día */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-6">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-3">
                    <Calendar className="w-4 h-4" />
                    <span>Sugerencia día por día</span>
                  </div>
                  <div className="space-y-4">
                    {(activeResult.itinerary.itinerarioDiaPorDia || []).map((day, idx) => (
                      <div
                        key={`${day.dia}-${idx}`}
                        className="p-4 rounded-xl bg-[#f9f9f9] border border-gray-200/70"
                      >
                        <div className="font-heading font-bold text-base text-[#4d4e4f]">
                          {day.dia} — {day.titulo}
                        </div>
                        <p className="text-sm text-[#4d4e4f]/85 mt-1 leading-relaxed">
                          {day.detalle}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Reseña de Hotelería & 5. Actividades y Gastronomía */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-gray-200/80 p-6">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-2">
                      <Building2 className="w-4 h-4" />
                      <span>Reseña de Hotelería</span>
                    </div>
                    <p className="text-sm text-[#4d4e4f]/85 leading-relaxed">
                      {activeResult.itinerary.resenaHoteleria}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200/80 p-6">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3cac59] mb-2">
                      <Utensils className="w-4 h-4" />
                      <span>Actividades y Gastronomía</span>
                    </div>
                    <p className="text-sm text-[#4d4e4f]/85 leading-relaxed">
                      {activeResult.itinerary.actividadesGastronomia}
                    </p>
                  </div>
                </div>

                {/* 6. Tips de Experto Promovêre */}
                {Array.isArray(activeResult.itinerary.tipsExperto) &&
                activeResult.itinerary.tipsExperto.length > 0 ? (
                  <div className="bg-white rounded-2xl border-l-4 border-[#3cac59] border-t border-r border-b border-gray-200/80 p-6">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3cac59] mb-3">
                      <Lightbulb className="w-4 h-4" />
                      <span>Tips de Experto Promovêre</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4d4e4f]/85">
                      {activeResult.itinerary.tipsExperto.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* 7. Enlaces Oficiales */}
                {Array.isArray(activeResult.itinerary.enlacesOficiales) &&
                activeResult.itinerary.enlacesOficiales.length > 0 ? (
                  <div className="bg-white rounded-2xl border border-gray-200/80 p-6">
                    <h3 className="font-heading text-base font-bold text-[#4d4e4f] mb-3">
                      Enlaces Oficiales de Interés
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {activeResult.itinerary.enlacesOficiales.map((lnk, i) => (
                        <a
                          key={i}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f9f9f9] border border-gray-200 hover:border-[#1b87c7] text-xs font-bold text-[#1b87c7] no-underline transition-colors"
                        >
                          <span>{lnk.nombre}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
