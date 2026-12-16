'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Camera,
  Save,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  Building2,
  Phone,
  Globe,
  LayoutList,
  Loader2,
  Palette,
  Plus,
  Trash2,
  Upload,
  X,
  Calendar,
  Tag,
  Store,
  GraduationCap,
  Video,
  BarChart3,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { getMediaUrl } from '@/lib/media';
import GestorQuickCreateModal, {
  type GestorModalKind,
  type GestorRepOption,
} from './GestorQuickCreateModal';
import {
  COMMUNITY_BADGE_CATALOG,
  getBadgeDetails,
  getBadgeSvgPath,
  type BadgeScoringContext,
} from '@/lib/communityBadges';
import type { ResolvedCommunityBadge } from '@/lib/scoring';

export const DEFAULT_DASHBOARD_ORDER = [
  'representaciones',
  'promociones',
  'eventos',
  'herramientas',
  'webinars',
  'blog',
] as const;

export const SECTION_LABELS: Record<string, { title: string; subtitle: string }> = {
  representaciones: {
    title: 'Catálogo de Representaciones Oficiales',
    subtitle: 'Marcas, cadenas hoteleras y destinos representados.',
  },
  promociones: {
    title: 'Promociones e Incentivos Trade',
    subtitle: 'Campañas vigentes, beneficios y cuenta regresiva.',
  },
  eventos: {
    title: 'Eventos & Fam Tours (Calendario + Destacados)',
    subtitle: 'Agenda mensual/semanal/lista y Fam Tours destacados.',
  },
  herramientas: {
    title: 'Herramientas Comerciales e Inteligentes',
    subtitle: 'Brochures, cotizadores, bancos de fotos y kits descargables.',
  },
  webinars: {
    title: 'Webinars & Capacitaciones en Video',
    subtitle: 'Sesiones grabadas y próximas transmisiones en vivo.',
  },
  blog: {
    title: 'Herramientas Importantes (Notas de Blog)',
    subtitle: 'Guías editoriales, tendencias y noticias clave del trade.',
  },
};

export interface UserBrandColor {
  label: string;
  hex: string;
}

export interface ProfileSettingsClientProps {
  initialUser: {
    id: string | number;
    name: string;
    email: string;
    role: string;
    company: string;
    phone: string;
    country: string;
    avatar?: any;
    agencyLogo?: any;
    brandColors?: UserBrandColor[];
    dashboardOrder?: string[] | null;
    scoringPoints?: number;
    completedPollsCount?: number;
    badges?: string[];
    earnedCertifications?: Array<{ key: string; label: string; brand?: string; earnedAt: string }>;
  };
  badgesCatalog?: ResolvedCommunityBadge[];
  scoringContext?: BadgeScoringContext;
  representations?: GestorRepOption[];
}

function normalizeOrder(order?: string[] | null): string[] {
  const validKeys = new Set<string>(DEFAULT_DASHBOARD_ORDER);
  const cleaned = Array.isArray(order) ? order.filter((k) => validKeys.has(k)) : [];
  const missing = DEFAULT_DASHBOARD_ORDER.filter((k) => !cleaned.includes(k));
  return [...cleaned, ...missing];
}

export default function ProfileSettingsClient({
  initialUser,
  badgesCatalog,
  scoringContext,
  representations = [],
}: ProfileSettingsClientProps) {
  const canManageTradePortal =
    initialUser.role === 'gestor' ||
    initialUser.role === 'admin' ||
    initialUser.role === 'editor' ||
    String(initialUser.email || '').trim().toLowerCase() === 'projectmanager@promovere.com.ar';
  const [liveScoringPoints, setLiveScoringPoints] = useState<number>(
    initialUser.scoringPoints ?? 0
  );
  const [gestorModalKind, setGestorModalKind] = useState<GestorModalKind | null>(null);
  const effectiveBadgesCatalog: ResolvedCommunityBadge[] =
    Array.isArray(badgesCatalog) && badgesCatalog.length > 0
      ? badgesCatalog
      : COMMUNITY_BADGE_CATALOG.map((b) => ({
          key: b.key,
          label: b.label,
          description: b.description,
          imageUrl: b.svgPath,
          isActive: true,
        }));

  const [selectedBadgeModal, setSelectedBadgeModal] = useState<{
    key: string;
    label: string;
    imageUrl: string;
    unlocked: boolean;
    description?: string;
    threshold?: number;
    bonusPoints?: number;
  } | null>(null);

  useEffect(() => {
    if (!selectedBadgeModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBadgeModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBadgeModal]);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialUser.name || '');
  const [company, setCompany] = useState(initialUser.company || '');
  const [phone, setPhone] = useState(initialUser.phone || '');
  const [country, setCountry] = useState(initialUser.country || '');
  const [avatarUrl, setAvatarUrl] = useState<string>(getMediaUrl(initialUser.avatar, ''));
  const [agencyLogoUrl, setAgencyLogoUrl] = useState<string>(
    getMediaUrl(initialUser.agencyLogo, '')
  );
  const [brandColors, setBrandColors] = useState<UserBrandColor[]>(
    Array.isArray(initialUser.brandColors) ? initialUser.brandColors.slice(0, 3) : []
  );
  const [order, setOrder] = useState<string[]>(() => normalizeOrder(initialUser.dashboardOrder));

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingBranding, setSavingBranding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const initialLetter = (name.trim() || initialUser.email || 'U').charAt(0).toUpperCase();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/comunidad/avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo subir la imagen.');
      }

      const newUrl = getMediaUrl(data.media, '');
      if (newUrl) {
        setAvatarUrl(newUrl);
      }
      setSuccessMsg('Foto de perfil actualizada correctamente.');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al subir la foto de perfil.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAgencyLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/comunidad/profile/branding', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo subir el logo de tu agencia.');
      }

      if (data.agencyLogoUrl) {
        setAgencyLogoUrl(data.agencyLogoUrl);
      }
      setSuccessMsg(
        'Logo de agencia guardado. Se precargará automáticamente en el Generador de Placas.'
      );
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al subir el logo de tu agencia.');
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleRemoveAgencyLogo = async () => {
    setUploadingLogo(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/comunidad/profile/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ removeLogo: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo quitar el logo.');
      }
      setAgencyLogoUrl('');
      setSuccessMsg('Logo de agencia quitado de tu perfil.');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al quitar el logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleAddBrandColor = () => {
    if (brandColors.length >= 3) return;
    const defaults = [
      { label: 'Color Principal', hex: '#D32F2F' },
      { label: 'Color Secundario', hex: '#1E293B' },
      { label: 'Acento', hex: '#F59E0B' },
    ];
    setBrandColors((prev) => [...prev, defaults[prev.length] || { label: 'Acento', hex: '#1b87c7' }]);
  };

  const handleUpdateBrandColor = (index: number, patch: Partial<UserBrandColor>) => {
    setBrandColors((prev) =>
      prev.map((c, i) => (i === index ? { ...c, ...patch } : c))
    );
  };

  const handleRemoveBrandColor = (index: number) => {
    setBrandColors((prev) => prev.filter((_, i) => i !== index));
  };

  const saveBrandColorsNow = async () => {
    setSavingBranding(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/comunidad/profile/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandColors }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron guardar los colores de marca.');
      }
      if (Array.isArray(data.brandColors)) {
        setBrandColors(data.brandColors);
      }
      setSuccessMsg('Colores de marca guardados correctamente.');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar colores de marca.');
    } finally {
      setSavingBranding(false);
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= order.length) return;
    const next = [...order];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setOrder(next);
  };

  const handleResetOrder = () => {
    setOrder([...DEFAULT_DASHBOARD_ORDER]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/comunidad/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          phone,
          country,
          dashboardOrder: order,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron guardar los cambios.');
      }

      // Sincronizar también colores de marca si fueron configurados/editados
      const brandingRes = await fetch('/api/comunidad/profile/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandColors }),
      });
      const brandingData = await brandingRes.json();
      if (!brandingRes.ok) {
        throw new Error(brandingData.error || 'Se guardó tu perfil, pero hubo un error en los colores de marca.');
      }

      setSuccessMsg('Tus datos, branding de agencia y orden del panel se guardaron correctamente.');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Ocurrió un error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/comunidad/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al Panel de Comunidad</span>
          </Link>
          <h1 className="font-baloo text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
            Configuración de Mi Perfil y Panel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Actualizá tus datos, cargá tu foto de perfil y personalizá el orden en que ves las
            secciones de tu panel de bienvenida.
          </p>
        </div>
      </div>

      {/* Alertas */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-[#3cac59]/10 border border-[#3cac59]/30 text-[#235831] text-xs sm:text-sm font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#3cac59] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Tarjeta de Avatar y Datos Personales */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || 'Avatar'}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#3cac59]/40 shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#3cac59] text-white flex items-center justify-center font-baloo font-extrabold text-3xl shadow-md">
                  {initialLetter}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                aria-label="Cambiar foto de perfil"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#1b87c7] hover:bg-[#156d9f] text-white flex items-center justify-center shadow-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="flex-1">
              <h2 className="font-baloo text-lg font-extrabold text-[#4d4e4f]">
                Foto de Perfil / Avatar
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-3">
                JPG, PNG o WebP hasta 5 MB. Si no cargás una foto, mostramos la inicial de tu nombre.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#4d4e4f] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Camera className="w-3.5 h-3.5 text-[#1b87c7]" />
                <span>{uploadingAvatar ? 'Subiendo...' : 'Subir nueva foto'}</span>
              </button>
            </div>
          </div>

          {/* Campos de datos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                Nombre y Apellido
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                Correo Electrónico (Cuenta)
              </label>
              <input
                type="email"
                value={initialUser.email}
                disabled
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                Agencia / Empresa Operadora
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Ej: Viajes LATAM S.A."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                Teléfono / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+54 9 11 ..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                País de Operación
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Ej: Argentina, Chile, Uruguay, Colombia..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Mis Logros e Insignias de Comunidad (ubicado inmediatamente después de los datos personales) */}
        <section
          id="logros-e-insignias"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-5 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f]">
                Mis Logros e Insignias de Comunidad
              </h2>
              <p className="text-xs sm:text-sm text-[#4d4e4f]/70 mt-0.5">
                Hacé clic en cualquier insignia para ver cuántos puntos otorga, cómo lograrla y qué ventajas incluye.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f9f9f9] border border-slate-200 text-[#4d4e4f]">
              <span className="font-baloo text-lg font-extrabold text-[#1b87c7]">
                {liveScoringPoints}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/70">
                {initialUser.role === 'gestor'
                  ? 'puntos por material subido / gestión'
                  : 'puntos acumulados'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {effectiveBadgesCatalog.map((badge) => {
              const hasCertification = (initialUser.earnedCertifications || []).some(
                (c) => c.key === badge.key,
              );
              const unlocked =
                (initialUser.badges || []).includes(badge.key) ||
                hasCertification ||
                (badge.key === 'top_learner' && (initialUser.earnedCertifications || []).length > 0);
              return (
                <button
                  key={badge.key}
                  type="button"
                  onClick={() =>
                    setSelectedBadgeModal({
                      key: badge.key,
                      label: badge.label,
                      imageUrl: badge.imageUrl,
                      unlocked,
                      description: badge.description,
                      threshold: badge.threshold,
                      bonusPoints: badge.bonusPoints,
                    })
                  }
                  title={`${badge.label} — Clic para ver detalles`}
                  className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-2 transition-all cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#1b87c7] ${
                    unlocked
                      ? 'bg-[#f9f9f9] border-[#3cac59]/50 hover:border-[#3cac59] hover:shadow-sm'
                      : 'bg-[#f9f9f9]/70 border-slate-200 hover:border-[#1b87c7]/50 hover:bg-white'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center p-2 shadow-2xs">
                    <img
                      src={badge.imageUrl}
                      alt={badge.label}
                      onError={(e) => {
                        const fallback = getBadgeSvgPath(badge.key);
                        if (!e.currentTarget.dataset.fbApplied) {
                          e.currentTarget.dataset.fbApplied = '1';
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className={`w-8 h-8 object-contain ${unlocked ? '' : 'grayscale opacity-65'}`}
                    />
                  </div>
                  <div className="font-baloo text-xs font-extrabold text-[#4d4e4f] leading-tight">
                    {badge.label}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      unlocked
                        ? 'bg-[#ecfdf5] text-[#1f7a38] border border-[#3cac59]/40'
                        : 'bg-white text-[#4d4e4f]/70 border border-slate-200'
                    }`}
                  >
                    {unlocked ? 'Desbloqueada' : 'Bloqueada'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#1b87c7]">Ver detalles</span>
                </button>
              );
            })}
          </div>

          {(initialUser.earnedCertifications || []).some(
            (c) => !effectiveBadgesCatalog.some((b) => b.key === c.key),
          ) && (
            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/70 mb-2.5">
                Otras Certificaciones de Experto Obtenidas
              </div>
              <div className="flex flex-wrap gap-2">
                {(initialUser.earnedCertifications || [])
                  .filter((c) => !effectiveBadgesCatalog.some((b) => b.key === c.key))
                  .map((cert) => {
                    const imgSrc = getBadgeSvgPath(cert.key);
                    return (
                      <button
                        key={cert.key}
                        type="button"
                        onClick={() =>
                          setSelectedBadgeModal({
                            key: cert.key,
                            label: cert.label,
                            imageUrl: imgSrc,
                            unlocked: true,
                          })
                        }
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f9f9f9] border border-[#1b87c7]/35 hover:border-[#1b87c7] text-xs font-bold text-[#4d4e4f] cursor-pointer transition-colors"
                      >
                        <img
                          src={imgSrc}
                          alt={cert.label}
                          className="w-5 h-5 object-contain"
                        />
                        <span>{cert.label}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </section>

        {/* 2B. Accesos Directos de Gestión (Carga Rápida · Solo Gestor / Admin / PM) */}
        {canManageTradePortal && (
          <section
            id="accesos-rapidos-gestor"
            className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-5 scroll-mt-24"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3cac59] mb-1">
                  <span>Carga Rápida · Portal Trade</span>
                </span>
                <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f]">
                  Accesos Directos de Gestión
                </h2>
                <p className="text-xs sm:text-sm text-[#4d4e4f]/70 mt-0.5">
                  Publicá novedades, actividades y encuestas directo en el Portal Trade y sincronizalas automáticamente con /admin.
                </p>
              </div>
              {initialUser.role === 'gestor' && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#ecfdf5] border border-[#3cac59]/35 text-[#1f7a38] text-xs font-extrabold">
                  +5 pts por cada carga
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                {
                  kind: 'event' as GestorModalKind,
                  label: 'Nuevo Evento',
                  desc: 'Fam Tours y eventos presenciales',
                  icon: Calendar,
                },
                {
                  kind: 'promotion' as GestorModalKind,
                  label: 'Nueva Promoción',
                  desc: 'Promociones e incentivos Trade',
                  icon: Tag,
                },
                {
                  kind: 'promo_select' as GestorModalKind,
                  label: 'Nuevo Promo Select',
                  desc: 'Vidriera de operadores oficiales',
                  icon: Store,
                },
                {
                  kind: 'training' as GestorModalKind,
                  label: 'Nueva Cápsula',
                  desc: 'Cápsulas cortas y capacitación',
                  icon: GraduationCap,
                },
                {
                  kind: 'webinar' as GestorModalKind,
                  label: 'Nuevo Webinar',
                  desc: 'Webinars en vivo u on-demand',
                  icon: Video,
                },
                {
                  kind: 'poll' as GestorModalKind,
                  label: 'Nueva Encuesta',
                  desc: 'Encuesta rápida para la comunidad',
                  icon: BarChart3,
                },
              ].map((shortcut) => {
                const IconComp = shortcut.icon;
                return (
                  <button
                    key={shortcut.kind}
                    type="button"
                    onClick={() => setGestorModalKind(shortcut.kind)}
                    className="group text-left rounded-2xl border border-slate-200 bg-[#f9f9f9] hover:bg-white hover:border-[#1b87c7] p-4 transition-all shadow-2xs hover:shadow-sm flex items-start gap-3 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#3cac59]/12 text-[#3cac59] group-hover:bg-[#3cac59] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-baloo text-sm font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] transition-colors">
                        {shortcut.label}
                      </div>
                      <p className="text-[11px] text-[#4d4e4f]/70 mt-0.5 leading-snug">
                        {shortcut.desc}
                      </p>
                    </div>
                  </button>
                );
              })}

              {/* Accesos directos a los 2 flujos de invitación en el Portal Trade */}
              <Link
                href="/comunidad/dashboard#invitar-influencer-prensa"
                className="group text-left rounded-2xl border border-slate-200 bg-[#f9f9f9] hover:bg-white hover:border-[#1b87c7] p-4 transition-all shadow-2xs hover:shadow-sm flex items-start gap-3 no-underline"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1b87c7]/12 text-[#1b87c7] group-hover:bg-[#1b87c7] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-baloo text-sm font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] transition-colors">
                    Invitar Influencer / Prensa
                  </div>
                  <p className="text-[11px] text-[#4d4e4f]/70 mt-0.5 leading-snug">
                    Enviar invitación por correo con vista previa editable
                  </p>
                </div>
              </Link>

              <Link
                href="/comunidad/dashboard#invitar-whatsapp-trade"
                className="group text-left rounded-2xl border border-slate-200 bg-[#f9f9f9] hover:bg-white hover:border-[#3cac59] p-4 transition-all shadow-2xs hover:shadow-sm flex items-start gap-3 no-underline"
              >
                <div className="w-10 h-10 rounded-xl bg-[#3cac59]/12 text-[#3cac59] group-hover:bg-[#3cac59] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-baloo text-sm font-extrabold text-[#4d4e4f] group-hover:text-[#3cac59] transition-colors">
                    Invitar a WhatsApp Trade
                  </div>
                  <p className="text-[11px] text-[#4d4e4f]/70 mt-0.5 leading-snug">
                    Preparar invitación al canal oficial por WhatsApp
                  </p>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* 3. Branding de Mi Agencia (Logo + hasta 3 colores opcionales) */}
        <div
          id="branding"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3cac59] uppercase tracking-wider mb-1">
                <Palette className="w-4 h-4" />
                <span>Branding de Agencia (Opcional)</span>
              </div>
              <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f]">
                Logo y Colores Propios de tu Marca
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Si cargás tu logo y hasta 3 colores de tu agencia, se aplicarán automáticamente en el Generador de Placas para que cada pieza combine con tu identidad.
              </p>
            </div>
            <Link
              href="/comunidad/dashboard/herramientas/piezas"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1b87c7]/10 hover:bg-[#1b87c7]/20 text-[#1b87c7] text-xs font-bold no-underline transition-colors"
            >
              <span>Probar en Generador de Placas →</span>
            </Link>
          </div>

          {/* Logo de Agencia */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#f9f9f9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden p-2 shrink-0">
                {agencyLogoUrl ? (
                  <img
                    src={agencyLogoUrl}
                    alt="Logo de agencia"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <Building2 className="w-7 h-7 text-slate-300" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-[#4d4e4f]">Logo Oficial de tu Agencia</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  PNG con fondo transparente, JPG o WebP (máx. 5 MB). Totalmente opcional.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAgencyLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {uploadingLogo ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{agencyLogoUrl ? 'Reemplazar logo' : 'Subir logo'}</span>
              </button>
              {agencyLogoUrl && (
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => void handleRemoveAgencyLogo()}
                  aria-label="Quitar logo de agencia"
                  className="p-2.5 rounded-xl border border-slate-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Hasta 3 colores de marca */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#4d4e4f] uppercase tracking-wider">
                  Paleta de tu Marca ({brandColors.length}/3 colores)
                </p>
                <p className="text-[11px] text-slate-500">
                  Elegí 1, 2 o 3 colores en formato HEX (#RRGGBB) o dejalo vacío para usar el estilo base.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {brandColors.length < 3 && (
                  <button
                    type="button"
                    onClick={handleAddBrandColor}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#3cac59] bg-[#3cac59]/10 hover:bg-[#3cac59]/20 text-[#266f39] text-xs font-bold cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar color</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={savingBranding}
                  onClick={() => void saveBrandColorsNow()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {savingBranding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Guardar paleta</span>
                </button>
              </div>
            </div>

            {brandColors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-[#f9f9f9] p-4 text-center text-xs text-slate-500">
                Aún no cargaste colores propios. Hacé clic en <strong>Agregar color</strong> si querés que el Generador de Placas use la paleta de tu agencia.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {brandColors.map((color, idx) => (
                  <div
                    key={`brand-color-${idx}`}
                    className="rounded-2xl border border-slate-200 bg-[#f9f9f9] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={color.label}
                        onChange={(e) =>
                          handleUpdateBrandColor(idx, { label: e.target.value })
                        }
                        placeholder={`Color ${idx + 1}`}
                        maxLength={40}
                        className="w-full text-xs font-bold text-[#4d4e4f] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#1b87c7]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveBrandColor(idx)}
                        aria-label="Quitar color"
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9A-Fa-f]{6}$/.test(color.hex) ? color.hex : '#1b87c7'}
                        onChange={(e) =>
                          handleUpdateBrandColor(idx, { hex: e.target.value.toUpperCase() })
                        }
                        className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer bg-white p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={color.hex}
                        onChange={(e) =>
                          handleUpdateBrandColor(idx, { hex: e.target.value.toUpperCase() })
                        }
                        maxLength={7}
                        placeholder="#D32F2F"
                        className="w-full font-mono text-xs font-bold text-[#4d4e4f] bg-white border border-slate-200 rounded-lg px-2.5 py-2 outline-none focus:border-[#1b87c7]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2. Orden de los Elementos del Panel de Bienvenida */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] uppercase tracking-wider mb-1">
                <LayoutList className="w-4 h-4" />
                <span>Personalización del Dashboard</span>
              </div>
              <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f]">
                Orden de los Elementos en tu Panel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Usá las flechas para elegir qué secciones querés ver primero al iniciar sesión.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetOrder}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer orden</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {order.map((sectionKey, idx) => {
              const info = SECTION_LABELS[sectionKey] || {
                title: sectionKey,
                subtitle: '',
              };
              return (
                <div
                  key={sectionKey}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/80 bg-[#f9f9f9]/80 hover:border-[#1b87c7]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#1b87c7]/10 text-[#1b87c7] font-baloo font-extrabold text-sm flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#4d4e4f] truncate">{info.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{info.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Subir ${info.title}`}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === order.length - 1}
                      aria-label={`Bajar ${info.title}`}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Botón Guardar */}
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/comunidad/dashboard"
            className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#1b87c7] to-[#3cac59] hover:from-[#156d9f] hover:to-[#32964c] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#1b87c7]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
          </button>
        </div>
      </form>

      {/* Modal informativo de Insignia (desbloqueada o bloqueada) */}
      {selectedBadgeModal && (() => {
        const details = getBadgeDetails(selectedBadgeModal.key, {
          bonusPoints: selectedBadgeModal.bonusPoints,
          threshold: selectedBadgeModal.threshold,
          description: selectedBadgeModal.description,
          scoring: scoringContext,
        });

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedBadgeModal.label}
            onClick={() => setSelectedBadgeModal(null)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl font-sans"
            >
              {/* Cabecera del Modal */}
              <div className="p-4 sm:p-6 bg-[#f9f9f9] border-b border-slate-200 flex items-start justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-2.5 shrink-0 shadow-xs">
                    <img
                      src={selectedBadgeModal.imageUrl}
                      alt={selectedBadgeModal.label}
                      onError={(e) => {
                        const fallback = getBadgeSvgPath(selectedBadgeModal.key);
                        if (!e.currentTarget.dataset.fbApplied) {
                          e.currentTarget.dataset.fbApplied = '1';
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className={`w-16 h-16 object-contain ${
                        selectedBadgeModal.unlocked ? '' : 'grayscale opacity-75'
                      }`}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          selectedBadgeModal.unlocked
                            ? 'bg-[#3cac59] text-white'
                            : 'bg-[#4d4e4f] text-white'
                        }`}
                      >
                        {selectedBadgeModal.unlocked ? 'Desbloqueada' : 'Bloqueada'}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1b87c7]/15 text-[#1b87c7] border border-[#1b87c7]/30">
                        {details.pointsLabel}
                      </span>
                    </div>
                    <h3 className="font-baloo text-xl font-extrabold text-[#4d4e4f] leading-tight">
                      {selectedBadgeModal.label}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBadgeModal(null)}
                  aria-label="Cerrar detalle de insignia"
                  className="p-2 rounded-xl hover:bg-slate-200/70 text-[#4d4e4f] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cuerpo: Cómo lograrlo + Qué ventajas otorga */}
              <div className="p-6 space-y-5">
                <div className="rounded-2xl bg-[#f9f9f9] border border-slate-200 p-4">
                  <h4 className="font-baloo text-sm font-extrabold uppercase tracking-wider text-[#1b87c7] mb-1.5">
                    Cómo lograrla
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                    {details.howToEarn}
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <h4 className="font-baloo text-sm font-extrabold uppercase tracking-wider text-[#4d4e4f] mb-2.5">
                    Qué ventajas otorga en Comunidad Trade
                  </h4>
                  <ul className="space-y-2">
                    {details.advantages.map((adv) => (
                      <li
                        key={adv}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#3cac59] shrink-0 mt-0.5" />
                        <span>{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedBadgeModal(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#4d4e4f] hover:bg-[#3a3b3c] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal responsive de Carga Rápida para Gestor / Admin / PM */}
      {canManageTradePortal && (
        <GestorQuickCreateModal
          kind={gestorModalKind}
          onClose={() => setGestorModalKind(null)}
          representations={representations}
          onPointsUpdated={(newTotal) => setLiveScoringPoints(newTotal)}
        />
      )}
    </div>
  );
}
