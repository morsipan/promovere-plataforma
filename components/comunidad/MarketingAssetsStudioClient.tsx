'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  Sparkles,
  Image as ImageIcon,
  Film,
  FileText,
  Upload,
  ExternalLink,
  Layers,
  Trash2,
  Palette,
} from 'lucide-react';

export interface StudioMarketingAsset {
  id: string | number;
  title: string;
  assetType: 'video_reel' | 'image_post' | 'image_story' | 'kit_pdf';
  destinationOrBrand: string;
  fileUrl: string;
  fileName: string;
  thumbnailUrl: string;
  suggestedCaption: string;
}

export interface StudioFlyerTemplate {
  id: string | number;
  name: string;
  aspectRatio: 'post_1_1' | 'story_9_16';
  backgroundImageUrl: string;
  overlayOpacity: number;
  accentColor: '#3cac59' | '#1b87c7';
  defaultHeadline: string;
}

export interface StudioBrandColor {
  label?: string;
  hex: string;
}

interface MarketingAssetsStudioClientProps {
  userName: string;
  defaultContact: string;
  defaultAgency: string;
  defaultAgencyLogoUrl?: string;
  userBrandColors?: StudioBrandColor[];
  assets: StudioMarketingAsset[];
  templates: StudioFlyerTemplate[];
  canvaGuideUrl?: string;
}

const DEFAULT_FALLBACK_TEMPLATES: StudioFlyerTemplate[] = [
  {
    id: 'default-caribe-post',
    name: 'Base Caribe Mexicano — Post 1:1',
    aspectRatio: 'post_1_1',
    backgroundImageUrl: '/assets/reps/rep-hero-caribe-mexicano.jpg',
    overlayOpacity: 40,
    accentColor: '#3cac59',
    defaultHeadline: 'Descubrí los 12 destinos del Caribe Mexicano',
  },
  {
    id: 'default-caribe-story',
    name: 'Base Atelier de Hoteles — Story 9:16',
    aspectRatio: 'story_9_16',
    backgroundImageUrl: '/assets/reps/rep-hero-atelier-de-hoteles.jpg',
    overlayOpacity: 45,
    accentColor: '#1b87c7',
    defaultHeadline: 'Hospitalidad Hecha a Mano en Playa Mujeres',
  },
  {
    id: 'default-europa-post',
    name: 'Base Grecia y Turquía — Post 1:1',
    aspectRatio: 'post_1_1',
    backgroundImageUrl: '/assets/reps/rep-hero-hellenic-travel-network.jpg',
    overlayOpacity: 40,
    accentColor: '#1b87c7',
    defaultHeadline: 'Circuitos garantizados por Grecia y Turquía',
  },
];

const BRAND_FILTERS = [
  'Todos',
  'Caribe Mexicano',
  'Atelier de Hoteles',
  'Hoteles Solaris',
  'Enjoy Travel Group',
  'Islas Caimán',
  'Xplorer USA',
  'Mais Brasil',
  'Hellenic Travel Network',
  'General',
];

function trackStudioEvent(label: string, section: string, metadata?: Record<string, unknown>) {
  void fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      eventType: 'click',
      path: '/comunidad/dashboard/herramientas/piezas',
      label,
      section,
      metadata,
    }),
  }).catch(() => {});
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export default function MarketingAssetsStudioClient({
  userName,
  defaultContact,
  defaultAgency,
  defaultAgencyLogoUrl = '',
  userBrandColors = [],
  assets,
  templates,
  canvaGuideUrl,
}: MarketingAssetsStudioClientProps) {
  const [activeTab, setActiveTab] = useState<'bank' | 'builder'>('bank');

  // Estado Pestaña 1: Banco de Piezas
  const [brandFilter, setBrandFilter] = useState('Todos');
  const [formatFilter, setFormatFilter] = useState<'all' | 'videos' | 'placas' | 'kits'>('all');
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  const filteredAssets = useMemo(() => {
    return assets.filter((item) => {
      if (brandFilter !== 'Todos' && item.destinationOrBrand !== brandFilter) return false;
      if (formatFilter === 'videos' && item.assetType !== 'video_reel') return false;
      if (
        formatFilter === 'placas' &&
        item.assetType !== 'image_post' &&
        item.assetType !== 'image_story'
      ) {
        return false;
      }
      if (formatFilter === 'kits' && item.assetType !== 'kit_pdf') return false;
      return true;
    });
  }, [assets, brandFilter, formatFilter]);

  // Estado Pestaña 2: Generador Rápido de Placas (<canvas>)
  const availableTemplates = templates.length > 0 ? templates : DEFAULT_FALLBACK_TEMPLATES;
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | number>(
    availableTemplates[0].id
  );
  const activeTemplate =
    availableTemplates.find((t) => String(t.id) === String(selectedTemplateId)) ||
    availableTemplates[0];

  const [headline, setHeadline] = useState(
    activeTemplate.defaultHeadline || 'Descubrí tu próximo destino con nuestra agencia'
  );
  const [subtitle, setSubtitle] = useState(
    'Consultanos por salidas, experiencias a medida y asesoramiento personalizado.'
  );
  const [contactLine, setContactLine] = useState(
    [defaultAgency, defaultContact].filter(Boolean).join(' · ') || 'WhatsApp: +54 9 11 ...'
  );
  const [agencyLogoDataUrl, setAgencyLogoDataUrl] = useState<string | null>(
    defaultAgencyLogoUrl || null
  );
  const [colorStyleMode, setColorStyleMode] = useState<'brand' | 'template'>(
    userBrandColors.length > 0 ? 'brand' : 'template'
  );
  const [selectedBrandColorIndex, setSelectedBrandColorIndex] = useState<number>(0);
  const [downloadingFlyer, setDownloadingFlyer] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleTemplateSelect = (tpl: StudioFlyerTemplate) => {
    setSelectedTemplateId(tpl.id);
    if (tpl.defaultHeadline) {
      setHeadline(tpl.defaultHeadline);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAgencyLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Renderizado en tiempo real sobre HTML5 <canvas> (1080×1080 o 1080×1920)
  useEffect(() => {
    if (activeTab !== 'builder') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isStory = activeTemplate.aspectRatio === 'story_9_16';
    const W = 1080;
    const H = isStory ? 1920 : 1080;
    canvas.width = W;
    canvas.height = H;

    let cancelled = false;

    const loadImage = (src: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    async function draw() {
      const [bgImg, logoImg] = await Promise.all([
        loadImage(activeTemplate.backgroundImageUrl),
        agencyLogoDataUrl ? loadImage(agencyLogoDataUrl) : Promise.resolve(null),
      ]);
      if (cancelled || !ctx) return;

      // 1. Fondo base (imagen cover o gradiente corporativo)
      if (bgImg) {
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const drawW = bgImg.width * scale;
        const drawH = bgImg.height * scale;
        const offsetX = (W - drawW) / 2;
        const offsetY = (H - drawH) / 2;
        ctx.drawImage(bgImg, offsetX, offsetY, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, '#4d4e4f');
        grad.addColorStop(0.55, '#1b87c7');
        grad.addColorStop(1, '#3cac59');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. Overlay de legibilidad + degradado inferior
      const baseAlpha = Math.min(0.8, Math.max(0, (activeTemplate.overlayOpacity ?? 35) / 100));
      ctx.fillStyle = `rgba(32, 33, 36, ${baseAlpha})`;
      ctx.fillRect(0, 0, W, H);

      const bottomGrad = ctx.createLinearGradient(0, H * 0.42, 0, H);
      bottomGrad.addColorStop(0, 'rgba(0,0,0,0)');
      bottomGrad.addColorStop(0.55, 'rgba(30,32,34,0.68)');
      bottomGrad.addColorStop(1, 'rgba(20,21,22,0.92)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, H * 0.42, W, H * 0.58);

      const padX = 84;
      const useCustomBrand =
        colorStyleMode === 'brand' && userBrandColors.length > 0;
      const primaryBrandColor =
        userBrandColors[selectedBrandColorIndex]?.hex ||
        userBrandColors[0]?.hex ||
        activeTemplate.accentColor ||
        '#3cac59';
      const secondaryBrandColor =
        userBrandColors.length > 1
          ? userBrandColors[(selectedBrandColorIndex + 1) % userBrandColors.length]?.hex ||
            primaryBrandColor
          : primaryBrandColor;
      const accent = useCustomBrand
        ? primaryBrandColor
        : activeTemplate.accentColor || '#3cac59';
      const ribbonAccent = useCustomBrand ? secondaryBrandColor : accent;

      // 3. Logo de la agencia en zona segura superior (si fue subido)
      if (logoImg) {
        const maxLogoW = 280;
        const maxLogoH = 120;
        const ratio = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height, 1);
        const lw = logoImg.width * ratio;
        const lh = logoImg.height * ratio;
        const boxPad = 20;
        const boxX = padX;
        const boxY = isStory ? 120 : 68;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, lw + boxPad * 2, lh + boxPad * 2, 22);
        ctx.fill();
        ctx.drawImage(logoImg, boxX + boxPad, boxY + boxPad, lw, lh);
      }

      // 4. Barra de acento + Título + Subtítulo en zona segura inferior
      const maxTextW = W - padX * 2;
      ctx.font = `800 ${isStory ? 76 : 64}px "Baloo Da 2", Roboto, Arial, sans-serif`;
      const headlineLines = wrapCanvasText(ctx, headline || 'Tu próximo viaje', maxTextW).slice(0, 4);

      ctx.font = `400 ${isStory ? 38 : 32}px Roboto, Arial, sans-serif`;
      const subtitleLines = wrapCanvasText(ctx, subtitle || '', maxTextW).slice(0, 3);

      const headlineLineHeight = isStory ? 88 : 74;
      const subtitleLineHeight = isStory ? 50 : 44;
      const footerBarH = 112;
      const footerBarY = H - footerBarH - (isStory ? 110 : 64);

      const totalTextH =
        headlineLines.length * headlineLineHeight +
        (subtitleLines.length > 0 ? 22 + subtitleLines.length * subtitleLineHeight : 0);

      const startY = footerBarY - totalTextH - 44;

      // Pill / Barra de acento sobre el titular
      ctx.fillStyle = ribbonAccent;
      ctx.beginPath();
      ctx.roundRect(padX, startY - 30, 128, 12, 6);
      ctx.fill();

      // Titular
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${isStory ? 76 : 64}px "Baloo Da 2", Roboto, Arial, sans-serif`;
      ctx.textBaseline = 'top';
      headlineLines.forEach((line, idx) => {
        ctx.fillText(line, padX, startY + idx * headlineLineHeight);
      });

      // Subtítulo
      if (subtitleLines.length > 0) {
        const subStartY = startY + headlineLines.length * headlineLineHeight + 20;
        ctx.fillStyle = 'rgba(249, 249, 249, 0.92)';
        ctx.font = `400 ${isStory ? 38 : 32}px Roboto, Arial, sans-serif`;
        subtitleLines.forEach((line, idx) => {
          ctx.fillText(line, padX, subStartY + idx * subtitleLineHeight);
        });
      }

      // 5. Franja de contacto profesional
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(padX, footerBarY, maxTextW, footerBarH, 24);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${isStory ? 34 : 30}px Roboto, Arial, sans-serif`;
      ctx.textBaseline = 'middle';
      const safeContact = (contactLine || 'Consultá con tu agencia de viajes').slice(0, 62);
      ctx.fillText(safeContact, padX + 36, footerBarY + footerBarH / 2);
    }

    void draw();
    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    activeTemplate,
    headline,
    subtitle,
    contactLine,
    agencyLogoDataUrl,
    colorStyleMode,
    selectedBrandColorIndex,
    userBrandColors,
  ]);

  const handleDownloadFlyer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setDownloadingFlyer(true);
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `placa-promovere-${activeTemplate.aspectRatio}.png`;
      a.click();
      trackStudioEvent('tool:generador_placas', 'generador_placas', {
        template: activeTemplate.name,
        aspectRatio: activeTemplate.aspectRatio,
        title: headline,
      });
    } finally {
      setDownloadingFlyer(false);
    }
  };

  const handleCopyCaption = async (asset: StudioMarketingAsset) => {
    if (!asset.suggestedCaption) return;
    try {
      await navigator.clipboard.writeText(asset.suggestedCaption);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Silencioso
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      {/* Cabecera */}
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
                <Layers className="w-3.5 h-3.5 text-[#4d4e4f]" />
                <span>Estudio de Marketing B2B</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-4xl font-black text-white leading-tight">
                Piezas Listas y Generador Rápido de Placas
              </h1>
              <p className="text-sm sm:text-base text-white/90 mt-1.5 max-w-2xl">
                Hola {userName}. Descargá videos y placas oficiales en 1 clic o personalizá tu propia placa con el logo y WhatsApp de tu agencia directamente en el navegador.
              </p>
            </div>

            {canvaGuideUrl ? (
              <a
                href={canvaGuideUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold no-underline shrink-0 transition-colors"
              >
                <span>Ver instructivo / recursos externos</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : null}
          </div>

          {/* Selector de Pestañas */}
          <div className="mt-7 inline-flex p-1.5 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/20 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('bank')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'bank'
                  ? 'bg-white text-[#4d4e4f] shadow-md'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Banco de Videos y Piezas Listas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'builder'
                  ? 'bg-white text-[#4d4e4f] shadow-md'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Crear Mi Placa Personalizada</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'bank' ? (
          /* =============================================================
             PESTAÑA 1: BANCO DE VIDEOS Y PIEZAS LISTAS
             ============================================================= */
          <div className="space-y-6">
            {/* Filtros */}
            <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: 'all', label: 'Todos los formatos' },
                  { key: 'videos', label: 'Videos / Reels' },
                  { key: 'placas', label: 'Placas (1:1 y 9:16)' },
                  { key: 'kits', label: 'Kits / PDF' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFormatFilter(f.key as any)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      formatFilter === f.key
                        ? 'bg-[#1b87c7] text-white shadow-xs'
                        : 'bg-[#f9f9f9] text-[#4d4e4f] border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                <span className="text-xs font-bold text-[#4d4e4f]/70 uppercase tracking-wider mr-1">
                  Destino / Marca:
                </span>
                {BRAND_FILTERS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setBrandFilter(brand)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      brandFilter === brand
                        ? 'bg-[#3cac59] text-white'
                        : 'bg-[#f9f9f9] text-[#4d4e4f] border border-gray-200 hover:border-[#3cac59]/50'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            {filteredAssets.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-12 text-center space-y-3">
                <Layers className="w-10 h-10 text-[#1b87c7] mx-auto" />
                <h2 className="font-heading text-xl font-black text-[#4d4e4f]">
                  Aún no hay piezas cargadas para este filtro
                </h2>
                <p className="text-sm text-[#4d4e4f]/75 max-w-md mx-auto">
                  Probá con otro filtro o pasá a la pestaña <strong>Crear Mi Placa Personalizada</strong> para diseñar una placa con tu logo en segundos.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('builder')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ir al Generador de Placas</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssets.map((asset) => {
                  const previewImg =
                    asset.thumbnailUrl ||
                    (asset.assetType === 'image_post' || asset.assetType === 'image_story'
                      ? asset.fileUrl
                      : '');
                  const typeLabel =
                    asset.assetType === 'video_reel'
                      ? 'Video / Reel'
                      : asset.assetType === 'image_story'
                        ? 'Story 9:16'
                        : asset.assetType === 'kit_pdf'
                          ? 'Kit / PDF'
                          : 'Post 1:1';

                  return (
                    <article
                      key={String(asset.id)}
                      className="bg-white rounded-3xl border border-gray-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                    >
                      <div className="relative h-52 bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] flex items-center justify-center overflow-hidden">
                        {previewImg ? (
                          <img
                            src={previewImg}
                            alt={asset.title}
                            className="w-full h-full object-cover"
                          />
                        ) : asset.assetType === 'video_reel' ? (
                          <Film className="w-12 h-12 text-white/90" />
                        ) : asset.assetType === 'kit_pdf' ? (
                          <FileText className="w-12 h-12 text-white/90" />
                        ) : (
                          <ImageIcon className="w-12 h-12 text-white/90" />
                        )}

                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold shadow-xs">
                            {asset.destinationOrBrand}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#1b87c7] text-white text-[11px] font-bold shadow-xs">
                            {typeLabel}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <h3 className="font-heading text-lg font-bold text-[#4d4e4f] leading-snug">
                            {asset.title}
                          </h3>
                          {asset.suggestedCaption ? (
                            <p className="text-xs text-[#4d4e4f]/75 mt-2 line-clamp-3 leading-relaxed">
                              {asset.suggestedCaption}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                          <a
                            href={asset.fileUrl}
                            download={asset.fileName || true}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackStudioEvent('download:asset', 'banco_piezas', {
                                assetId: asset.id,
                                title: asset.title,
                                assetType: asset.assetType,
                                destination: asset.destinationOrBrand,
                              })
                            }
                            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-xs sm:text-sm no-underline transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            <span>Descargar archivo</span>
                          </a>

                          {asset.suggestedCaption ? (
                            <button
                              type="button"
                              onClick={() => handleCopyCaption(asset)}
                              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#f9f9f9] hover:bg-gray-100 border border-gray-200 text-[#4d4e4f] font-bold text-xs cursor-pointer transition-colors"
                            >
                              {copiedId === asset.id ? (
                                <Check className="w-4 h-4 text-[#3cac59]" />
                              ) : (
                                <Copy className="w-4 h-4 text-[#1b87c7]" />
                              )}
                              <span>
                                {copiedId === asset.id
                                  ? '¡Texto copiado!'
                                  : 'Copiar texto sugerido'}
                              </span>
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* =============================================================
             PESTAÑA 2: GENERADOR RÁPIDO DE PLACAS EN NAVEGADOR (<canvas>)
             ============================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Controles (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 space-y-5 shadow-xs">
              <div>
                <h2 className="font-heading text-xl font-black text-[#4d4e4f]">
                  Personalizá tu Placa
                </h2>
                <p className="text-xs text-[#4d4e4f]/70 mt-0.5">
                  Editá los textos, subí el logo de tu agencia (solo en tu navegador) y descargá en alta resolución.
                </p>
              </div>

              {/* Selector de Base */}
              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-2">
                  1. Elegí una base ({availableTemplates.length} disponibles)
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {availableTemplates.map((tpl) => {
                    const selected = String(tpl.id) === String(activeTemplate.id);
                    return (
                      <button
                        key={String(tpl.id)}
                        type="button"
                        onClick={() => handleTemplateSelect(tpl)}
                        className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#3cac59] bg-[#3cac59]/10'
                            : 'border-gray-200 bg-[#f9f9f9] hover:bg-white'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-bold text-[#4d4e4f]">
                          {tpl.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[10px] font-bold text-[#1b87c7] shrink-0">
                          {tpl.aspectRatio === 'story_9_16' ? 'Story 9:16' : 'Post 1:1'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  2. Título principal
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  maxLength={90}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  3. Subtítulo / Detalle comercial (sin precios públicos)
                </label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  maxLength={140}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  4. Teléfono / WhatsApp de contacto
                </label>
                <input
                  type="text"
                  value={contactLine}
                  onChange={(e) => setContactLine(e.target.value)}
                  maxLength={62}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#f9f9f9] text-sm text-[#4d4e4f] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3cac59]"
                />
              </div>

              {/* Selector de Estilo de Color (Colores de Marca vs Estilo Base) */}
              <div className="rounded-2xl border border-gray-200 bg-[#f9f9f9] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#4d4e4f] uppercase tracking-wider flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#1b87c7]" />
                    <span>Estilo de Color</span>
                  </label>
                  <Link
                    href="/comunidad/dashboard/perfil#branding"
                    className="text-[11px] font-bold text-[#1b87c7] hover:underline no-underline"
                  >
                    Editar en Mi Perfil
                  </Link>
                </div>

                {userBrandColors.length > 0 ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setColorStyleMode('brand')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          colorStyleMode === 'brand'
                            ? 'bg-[#4d4e4f] text-white border-[#4d4e4f]'
                            : 'bg-white text-[#4d4e4f] border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Usar colores de mi marca
                      </button>
                      <button
                        type="button"
                        onClick={() => setColorStyleMode('template')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          colorStyleMode === 'template'
                            ? 'bg-[#4d4e4f] text-white border-[#4d4e4f]'
                            : 'bg-white text-[#4d4e4f] border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        Usar estilo base
                      </button>
                    </div>

                    {colorStyleMode === 'brand' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {userBrandColors.map((c, idx) => {
                          const active = selectedBrandColorIndex === idx;
                          return (
                            <button
                              key={`swatch-${idx}-${c.hex}`}
                              type="button"
                              onClick={() => setSelectedBrandColorIndex(idx)}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                active
                                  ? 'border-[#4d4e4f] bg-white shadow-xs ring-2 ring-[#4d4e4f]/15'
                                  : 'border-gray-200 bg-white/70 hover:bg-white'
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span className="text-[#4d4e4f]">
                                {c.label || c.hex}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#4d4e4f]/75 leading-relaxed">
                    Usando el estilo base de la plantilla. Si querés aplicar tus propios colores (hasta 3) y precargar tu logo, configuralos en{' '}
                    <Link
                      href="/comunidad/dashboard/perfil#branding"
                      className="font-bold text-[#1b87c7] underline"
                    >
                      Mi Perfil → Branding de Agencia
                    </Link>
                    .
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4d4e4f] uppercase tracking-wider mb-1.5">
                  5. Logo de tu agencia (PNG / JPG — Opcional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-gray-300 bg-[#f9f9f9] hover:bg-white text-xs font-bold text-[#4d4e4f] cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-[#1b87c7]" />
                    <span>{agencyLogoDataUrl ? 'Cambiar logo' : 'Subir logo local'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {agencyLogoDataUrl ? (
                    <button
                      type="button"
                      onClick={() => setAgencyLogoDataUrl(null)}
                      className="p-3 rounded-xl border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Quitar logo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                disabled={downloadingFlyer}
                onClick={handleDownloadFlyer}
                className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#3cac59] hover:bg-[#31964c] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#3cac59]/25 transition-all cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>{downloadingFlyer ? 'Generando PNG...' : 'Descargar Placa Lista (.png)'}</span>
              </button>
            </div>

            {/* Vista Previa Canvas (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-8 shadow-xs flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4d4e4f]/70">
                  Vista previa en vivo ({activeTemplate.aspectRatio === 'story_9_16' ? '1080×1920' : '1080×1080'})
                </span>
                <span className="text-xs font-semibold text-[#3cac59]">
                  Alta resolución PNG
                </span>
              </div>

              <div
                className={`w-full flex justify-center bg-[#f9f9f9] rounded-2xl p-4 border border-gray-200/80`}
              >
                <canvas
                  ref={canvasRef}
                  className={`rounded-xl shadow-lg max-w-full h-auto ${
                    activeTemplate.aspectRatio === 'story_9_16'
                      ? 'max-h-[620px]'
                      : 'max-h-[540px]'
                  }`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
