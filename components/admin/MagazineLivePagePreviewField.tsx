'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useAllFormFields, useDocumentInfo, useFormModified } from '@payloadcms/ui';

type PageType = 'cover' | 'destination' | 'ad' | 'editorial';
type AdStatus = 'active' | 'available' | 'paused';
type PageSourceType = 'editorial_blog' | 'pdf_design' | 'direct_image';

interface LiveHotspotItem {
  label: string;
  zoneType: 'full_page' | 'top_half' | 'bottom_half' | 'custom';
  x: number;
  y: number;
  width: number;
  height: number;
  hasLink: boolean;
  url: string;
}

interface LivePageItem {
  index: number;
  pageNumber: number;
  pageType: PageType;
  sourceType: PageSourceType;
  pdfPageIndex: number;
  pdfFileRaw: unknown;
  publishedImageRaw: unknown;
  hotspots: LiveHotspotItem[];
  destinationLabel: string;
  title: string;
  subtitle: string;
  body: string;
  imageRaw: unknown;
  blogPostRaw: unknown;
  adBrand: string;
  adStatus: AdStatus;
  ctaLabel: string;
  externalUrl: string;
}

interface ResolvedBlogInfo {
  title: string;
  excerpt: string;
  category: string;
  brand: string;
  imageUrl: string;
}

function extractId(raw: unknown): string {
  if (typeof raw === 'number' || typeof raw === 'string') {
    return String(raw).trim();
  }
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as { id?: unknown; value?: unknown };
    if (typeof obj.id === 'number' || typeof obj.id === 'string') {
      return String(obj.id).trim();
    }
    if (typeof obj.value === 'number' || typeof obj.value === 'string') {
      return String(obj.value).trim();
    }
    if (typeof obj.value === 'object' && obj.value !== null && 'id' in obj.value) {
      const nestedId = (obj.value as { id?: unknown }).id;
      if (typeof nestedId === 'number' || typeof nestedId === 'string') {
        return String(nestedId).trim();
      }
    }
  }
  return '';
}

function extractDirectMediaUrl(raw: unknown): string {
  if (!raw) return '';
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as { url?: unknown; filename?: unknown };
    if (typeof obj.url === 'string' && obj.url.trim()) return obj.url.trim();
    if (typeof obj.filename === 'string' && obj.filename.trim()) {
      return `/api/media/file/${encodeURIComponent(obj.filename.trim())}`;
    }
  }
  return '';
}

const PAGE_TYPE_META: Record<
  PageType,
  { label: string; short: string; bg: string; color: string; border: string }
> = {
  cover: {
    label: 'Portada · Nota Central',
    short: 'Portada',
    bg: '#e1f0f9',
    color: '#0e6aa3',
    border: '#1b87c7',
  },
  destination: {
    label: 'Destino / Editorial',
    short: 'Destino',
    bg: '#e1f6e6',
    color: '#235831',
    border: '#3cac59',
  },
  ad: {
    label: 'Página Publicitaria',
    short: 'Publicidad',
    bg: '#f1f2f3',
    color: '#4d4e4f',
    border: '#4d4e4f',
  },
  editorial: {
    label: 'Editorial / Sumario',
    short: 'Editorial',
    bg: '#eef6fc',
    color: '#1b87c7',
    border: '#7bc1ea',
  },
};

export const MagazineLivePagePreviewField: React.FC = () => {
  const { id: documentId } = useDocumentInfo();
  const [fields] = useAllFormFields();
  const isFormModified = useFormModified();
  const [publishing, setPublishing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    publishedUrl?: string;
  } | null>(null);

  const snapshot = useMemo(() => {
    const editionTitle = String(fields?.title?.value ?? 'Promovêre Magazine Virtual');
    const editionNumber = String(fields?.editionNumber?.value ?? 'Edición #01');
    const periodLabel = String(fields?.periodLabel?.value ?? '');
    const slug = String(fields?.slug?.value ?? '');
    const coverImageRaw = fields?.coverImage?.value ?? null;
    const publishState = String(fields?.publishState?.value ?? 'draft_only');
    const lastPublishedAt = String(fields?.lastPublishedAt?.value ?? '');
    const publishedPagesCount = Number(fields?.publishedPagesCount?.value ?? 0) || 0;
    const publicShareEnabled = Boolean(fields?.publicShareEnabled?.value);
    const publicShareToken = String(fields?.publicShareToken?.value ?? '').trim();

    const allKeys = Object.keys(fields || {});

    // Usar `fields.pages.rows` (fuente autoritativa de Payload al agregar/eliminar filas)
    const pagesRows = (fields?.pages as any)?.rows;
    let sortedIndices: number[] = [];
    if (Array.isArray(pagesRows)) {
      sortedIndices = pagesRows.map((_: unknown, i: number) => i);
    } else {
      const rowIndices = new Set<number>();
      for (const key of allKeys) {
        const m = /^pages\.(\d+)\./.exec(key);
        if (m) rowIndices.add(Number(m[1]));
      }
      sortedIndices = Array.from(rowIndices).sort((a, b) => a - b);
    }

    // Usar `fields.coverTeasers.rows` como fuente autoritativa
    const teaserRows = (fields?.coverTeasers as any)?.rows;
    let sortedTeaserIndices: number[] = [];
    if (Array.isArray(teaserRows)) {
      sortedTeaserIndices = teaserRows.map((_: unknown, i: number) => i);
    } else {
      const teaserIndices = new Set<number>();
      for (const key of allKeys) {
        const m = /^coverTeasers\.(\d+)\./.exec(key);
        if (m) teaserIndices.add(Number(m[1]));
      }
      sortedTeaserIndices = Array.from(teaserIndices).sort((a, b) => a - b);
    }

    const coverTeasers = sortedTeaserIndices
      .map((idx) => ({
        kicker: String(fields?.[`coverTeasers.${idx}.kicker`]?.value ?? ''),
        headline: String(fields?.[`coverTeasers.${idx}.headline`]?.value ?? ''),
        accentColor: String(fields?.[`coverTeasers.${idx}.accentColor`]?.value ?? 'green'),
        targetPageNumber: Number(fields?.[`coverTeasers.${idx}.targetPageNumber`]?.value ?? 0) || null,
      }))
      .filter((t) => Boolean(t.headline.trim()));

    const pages: LivePageItem[] = sortedIndices.map((idx) => {
      const getVal = (sub: string) => fields?.[`pages.${idx}.${sub}`]?.value;
      const rawType = String(getVal('pageType') ?? 'destination');
      const pageType: PageType =
        rawType === 'cover' || rawType === 'ad' || rawType === 'editorial'
          ? rawType
          : 'destination';
      const rawAdStatus = String(getVal('adStatus') ?? 'active');
      const adStatus: AdStatus =
        rawAdStatus === 'available' || rawAdStatus === 'paused' ? rawAdStatus : 'active';
      const rawNum = Number(getVal('pageNumber'));
      const rawSrc = String(getVal('sourceType') ?? 'editorial_blog');
      const sourceType: PageSourceType =
        rawSrc === 'pdf_design' || rawSrc === 'direct_image' ? rawSrc : 'editorial_blog';
      const rawPdfPage = Number(getVal('pdfPageIndex'));

      // Usar `fields['pages.<idx>.hotspots'].rows` como fuente autoritativa
      const hsRows = (fields?.[`pages.${idx}.hotspots`] as any)?.rows;
      let sortedHsIndices: number[] = [];
      if (Array.isArray(hsRows)) {
        sortedHsIndices = hsRows.map((_: unknown, i: number) => i);
      } else {
        const hsIndices = new Set<number>();
        const hsPrefix = `pages.${idx}.hotspots.`;
        for (const key of allKeys) {
          if (key.startsWith(hsPrefix)) {
            const rest = key.slice(hsPrefix.length);
            const m = /^(\d+)\./.exec(rest);
            if (m) hsIndices.add(Number(m[1]));
          }
        }
        sortedHsIndices = Array.from(hsIndices).sort((a, b) => a - b);
      }

      const hotspots: LiveHotspotItem[] = sortedHsIndices.map((hIdx) => {
        const hVal = (sub: string) => fields?.[`pages.${idx}.hotspots.${hIdx}.${sub}`]?.value;
        const rawZone = String(hVal('zoneType') ?? 'custom');
        const zoneType: LiveHotspotItem['zoneType'] =
          rawZone === 'full_page' || rawZone === 'top_half' || rawZone === 'bottom_half'
            ? rawZone
            : 'custom';
        return {
          label: String(hVal('label') ?? ''),
          zoneType,
          x: Number(hVal('x') ?? 10) || 0,
          y: Number(hVal('y') ?? 15) || 0,
          width: Number(hVal('width') ?? 80) || 80,
          height: Number(hVal('height') ?? 25) || 25,
          hasLink: Boolean(hVal('hasLink')),
          url: String(hVal('url') ?? '').trim(),
        };
      });

      return {
        index: idx,
        pageNumber: Number.isFinite(rawNum) && rawNum > 0 ? rawNum : idx + 1,
        pageType,
        sourceType,
        pdfPageIndex: Number.isFinite(rawPdfPage) && rawPdfPage > 0 ? rawPdfPage : 1,
        pdfFileRaw: getVal('pdfFile') ?? null,
        publishedImageRaw: getVal('publishedImage') ?? null,
        hotspots,
        destinationLabel: String(getVal('destinationLabel') ?? ''),
        title: String(getVal('title') ?? ''),
        subtitle: String(getVal('subtitle') ?? ''),
        body: String(getVal('body') ?? ''),
        imageRaw: getVal('image') ?? null,
        blogPostRaw: getVal('blogPost') ?? null,
        adBrand: String(getVal('adBrand') ?? ''),
        adStatus,
        ctaLabel: String(getVal('ctaLabel') ?? ''),
        externalUrl: String(getVal('externalUrl') ?? ''),
      };
    });

    return {
      editionTitle,
      editionNumber,
      periodLabel,
      slug,
      coverImageRaw,
      publishState,
      lastPublishedAt,
      publishedPagesCount,
      publicShareEnabled,
      publicShareToken,
      coverTeasers,
      pages,
    };
  }, [fields]);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [mediaCache, setMediaCache] = useState<Record<string, string>>({});
  const [blogCache, setBlogCache] = useState<Record<string, ResolvedBlogInfo>>({});

  const totalPages = snapshot.pages.length;
  const safeSelectedIndex = totalPages > 0 ? Math.min(selectedIndex, totalPages - 1) : 0;
  const activePage: LivePageItem | null = snapshot.pages[safeSelectedIndex] || null;

  // Resolver URL de Media (de la página activa, PDF y portada general)
  const activeMediaId = useMemo(
    () => (activePage ? extractId(activePage.imageRaw) : ''),
    [activePage]
  );
  const activePdfId = useMemo(
    () => (activePage ? extractId(activePage.pdfFileRaw) : ''),
    [activePage]
  );
  const coverMediaId = useMemo(
    () => extractId(snapshot.coverImageRaw),
    [snapshot.coverImageRaw]
  );
  const activeBlogId = useMemo(
    () => (activePage ? extractId(activePage.blogPostRaw) : ''),
    [activePage]
  );

  useEffect(() => {
    const idsToFetch = [activeMediaId, activePdfId, coverMediaId].filter(
      (id) => Boolean(id) && !(id in mediaCache)
    );
    if (idsToFetch.length === 0) return;

    let cancelled = false;
    idsToFetch.forEach((id) => {
      fetch(`/api/media/${encodeURIComponent(id)}?depth=0`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .then((doc) => {
          if (cancelled || !doc) return;
          const resolved =
            (typeof doc.filename === 'string' &&
              doc.filename.trim() &&
              `/api/media/file/${encodeURIComponent(doc.filename.trim())}`) ||
            (typeof doc.url === 'string' && doc.url.trim()) ||
            '';
          setMediaCache((prev) => ({ ...prev, [id]: resolved }));
        })
        .catch(() => {
          if (!cancelled) {
            setMediaCache((prev) => ({ ...prev, [id]: '' }));
          }
        });
    });

    return () => {
      cancelled = true;
    };
  }, [activeMediaId, activePdfId, coverMediaId, mediaCache]);

  // Resolver BlogPost vinculado de la página activa
  useEffect(() => {
    if (!activeBlogId || activeBlogId in blogCache) return;

    let cancelled = false;
    fetch(`/api/blog-posts/${encodeURIComponent(activeBlogId)}?depth=1`, {
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        if (cancelled || !doc) return;
        const coverObj = doc.coverImage && typeof doc.coverImage === 'object' ? doc.coverImage : null;
        const imgUrl =
          (coverObj?.filename &&
            `/api/media/file/${encodeURIComponent(String(coverObj.filename).trim())}`) ||
          (typeof coverObj?.url === 'string' && coverObj.url) ||
          (typeof doc.coverImageUrl === 'string' && doc.coverImageUrl) ||
          '';

        setBlogCache((prev) => ({
          ...prev,
          [activeBlogId]: {
            title: String(doc.title || ''),
            excerpt: String(doc.excerpt || ''),
            category: String(doc.category || ''),
            brand: String(doc.brand || 'Promovêre'),
            imageUrl: imgUrl,
          },
        }));
      })
      .catch(() => {
        // Fallback silencioso
      });

    return () => {
      cancelled = true;
    };
  }, [activeBlogId, blogCache]);

  const basePreviewQuery = snapshot.slug
    ? `edition=${encodeURIComponent(snapshot.slug)}`
    : documentId
      ? `id=${encodeURIComponent(String(documentId))}`
      : '';
  const draftPreviewUrl = basePreviewQuery
    ? `/magazine-preview?${basePreviewQuery}&mode=draft`
    : '/magazine-preview?mode=draft';
  const publishedPreviewUrl = basePreviewQuery
    ? `/magazine-preview?${basePreviewQuery}&mode=published`
    : '/magazine-preview?mode=published';

  const handlePublishFinalEdition = async () => {
    if (!documentId) {
      setPublishFeedback({
        type: 'error',
        message: 'Primero guardá el borrador de la edición antes de generar la publicación final.',
      });
      return;
    }
    setPublishing(true);
    setPublishFeedback(null);
    try {
      const res = await fetch('/api/admin/magazine/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ editionId: documentId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setPublishFeedback({
          type: 'error',
          message: json?.error || 'No se pudo generar la edición final.',
        });
      } else {
        setPublishFeedback({
          type: 'success',
          message: `Edición final publicada: ${json.publishedPagesCount}/${json.totalPages} páginas convertidas a imágenes en Media.`,
          publishedUrl: json.previewPublishedUrl || publishedPreviewUrl,
        });
      }
    } catch {
      setPublishFeedback({
        type: 'error',
        message: 'Error de red al ejecutar la publicación final.',
      });
    } finally {
      setPublishing(false);
    }
  };

  const resolvedBlog = activeBlogId ? blogCache[activeBlogId] : undefined;
  const directPageImg = activePage ? extractDirectMediaUrl(activePage.imageRaw) : '';
  const cachedPageImg = activeMediaId ? mediaCache[activeMediaId] || '' : '';
  const directPdfUrl = activePage ? extractDirectMediaUrl(activePage.pdfFileRaw) : '';
  const cachedPdfUrl = activePdfId ? mediaCache[activePdfId] || '' : '';
  const resolvedPdfUrl = directPdfUrl || cachedPdfUrl;
  const directCoverImg = extractDirectMediaUrl(snapshot.coverImageRaw);
  const cachedCoverImg = coverMediaId ? mediaCache[coverMediaId] || '' : '';

  const resolvedPageImage =
    directPageImg ||
    cachedPageImg ||
    resolvedBlog?.imageUrl ||
    (activePage?.pageType === 'cover' ? directCoverImg || cachedCoverImg : '');

  const resolvedTitle =
    activePage?.title?.trim() ||
    resolvedBlog?.title ||
    (activePage?.pageType === 'ad'
      ? activePage.adBrand || 'Espacio Publicitario'
      : `Página ${activePage?.pageNumber ?? 1}`);

  const resolvedSubtitle =
    activePage?.subtitle?.trim() || resolvedBlog?.excerpt || '';

  const typeMeta = activePage
    ? PAGE_TYPE_META[activePage.pageType]
    : PAGE_TYPE_META.destination;

  return (
    <div
      style={{
        margin: '16px 0 24px 0',
        border: '1px solid #d0d1d2',
        borderRadius: '14px',
        backgroundColor: '#f9f9f9',
        overflow: 'hidden',
        fontFamily: 'Roboto, system-ui, sans-serif',
        color: '#4d4e4f',
      }}
    >
      {/* Cabecera de la Vista Previa en Vivo */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '12px 16px',
          backgroundColor: '#4d4e4f',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              backgroundColor: '#3cac59',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              padding: '3px 9px',
              borderRadius: '999px',
            }}
          >
            Vista Previa en Vivo · Solo PM
          </span>
          <span
            style={{
              fontFamily: '"Baloo Da 2", Roboto, sans-serif',
              fontSize: '15px',
              fontWeight: 700,
            }}
          >
            {snapshot.editionNumber ? `${snapshot.editionNumber} · ` : ''}
            {totalPages} {totalPages === 1 ? 'página' : 'páginas'} configuradas
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <a
            href={draftPreviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 11px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Vista Previa Borrador ↗
          </a>

          <button
            type="button"
            disabled={publishing}
            onClick={handlePublishFinalEdition}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: publishing ? '#7b7d80' : '#3cac59',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              cursor: publishing ? 'wait' : 'pointer',
            }}
          >
            {publishing ? 'Generando imágenes…' : 'Publicar / Generar Edición Final'}
          </button>

          {snapshot.publishState !== 'draft_only' || publishFeedback?.type === 'success' ? (
            <a
              href={publishFeedback?.publishedUrl || publishedPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 11px',
                borderRadius: '8px',
                backgroundColor: '#1b87c7',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Ver Edición Publicada ↗
            </a>
          ) : null}

          {snapshot.publicShareEnabled && snapshot.publicShareToken ? (
            <button
              type="button"
              onClick={() => {
                const path = `/magazine/share/${snapshot.publicShareToken}`;
                const full =
                  typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;
                navigator.clipboard?.writeText(full).then(() => {
                  setCopiedShare(true);
                  setTimeout(() => setCopiedShare(false), 2000);
                });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 11px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.3)',
                backgroundColor: copiedShare ? '#3cac59' : 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {copiedShare ? 'Enlace copiado ✓' : 'Copiar enlace público'}
            </button>
          ) : null}
        </div>
      </div>

      {/* Barra de estado Borrador vs Publicación Final */}
      <div
        style={{
          padding: '8px 16px',
          backgroundColor:
            snapshot.publishState === 'published_ready'
              ? '#ecfdf5'
              : snapshot.publishState === 'needs_republish'
                ? '#eff6ff'
                : '#f3f4f6',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: '12px',
        }}
      >
        <span>
          <strong>Estado de publicación:</strong>{' '}
          {isFormModified
            ? 'Tenés cambios sin guardar en el formulario. Guardá primero ("Guardar") antes de publicar.'
            : snapshot.publishState === 'published_ready'
              ? `Edición final publicada (${snapshot.publishedPagesCount || totalPages} imágenes listas en Media).`
              : snapshot.publishState === 'needs_republish'
                ? 'Hay cambios en borrador que aún no se publicaron en la edición final.'
                : 'Solo borrador en vivo. Guardá tus cambios y usá "Publicar / Generar Edición Final" cuando esté lista.'}
        </span>
        {publishFeedback ? (
          <span
            style={{
              fontWeight: 700,
              color: publishFeedback.type === 'success' ? '#1f7a38' : '#b91c1c',
            }}
          >
            {publishFeedback.message}
          </span>
        ) : null}
      </div>

      {/* Mapa interactivo de las 20 páginas */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#4d4e4f' }}>
            Mapa de Páginas (hacé clic para previsualizar en tiempo real):
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
            <span style={{ color: '#0e6aa3', fontWeight: 700 }}>● Portada</span>
            <span style={{ color: '#235831', fontWeight: 700 }}>● Destino</span>
            <span style={{ color: '#4d4e4f', fontWeight: 700 }}>● Publicidad</span>
            <span style={{ color: '#1b87c7', fontWeight: 700 }}>● Editorial</span>
          </div>
        </div>

        {totalPages === 0 ? (
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              border: '1px dashed #b0b2b4',
              textAlign: 'center',
              fontSize: '12px',
              color: '#4d4e4f',
            }}
          >
            Todavía no hay páginas en el listado inferior. Agregá páginas para activar la vista previa en vivo.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))',
              gap: '6px',
            }}
          >
            {snapshot.pages.map((p, idx) => {
              const meta = PAGE_TYPE_META[p.pageType];
              const isSelected = idx === safeSelectedIndex;
              const shortLabel =
                p.destinationLabel?.trim() ||
                p.adBrand?.trim() ||
                p.title?.trim() ||
                meta.short;

              return (
                <button
                  key={`mag-pill-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '2px',
                    padding: '6px 8px',
                    borderRadius: '8px',
                    border: isSelected ? `2px solid ${meta.border}` : '1px solid #e5e7eb',
                    backgroundColor: isSelected ? meta.bg : '#f9f9f9',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      fontSize: '10px',
                      fontWeight: 700,
                      color: meta.color,
                    }}
                  >
                    <span>Pág. {String(p.pageNumber).padStart(2, '0')}</span>
                    <span>
                      {p.sourceType === 'pdf_design' ? '📄 ' : ''}
                      {extractId(p.imageRaw) ? '🖼 ' : ''}
                      {extractId(p.blogPostRaw) ? '📝 ' : ''}
                      {p.hotspots.length > 0 ? `🔗${p.hotspots.length} ` : ''}
                      {extractId(p.publishedImageRaw) ? '✓ ' : ''}
                      {meta.short}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: isSelected ? 700 : 500,
                      color: '#4d4e4f',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      width: '100%',
                    }}
                    title={shortLabel}
                  >
                    {shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Previsualización visual en vivo de la hoja seleccionada */}
      {activePage ? (
        <div style={{ padding: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  backgroundColor: typeMeta.bg,
                  color: typeMeta.color,
                  border: `1px solid ${typeMeta.border}`,
                }}
              >
                Página {activePage.pageNumber} de {totalPages} · {typeMeta.label}
              </span>
              {activeBlogId ? (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#3cac59',
                  }}
                >
                  ✓ Vinculada a nota de Blog #{activeBlogId}
                </span>
              ) : null}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                disabled={safeSelectedIndex <= 0}
                onClick={() => setSelectedIndex((prev) => Math.max(0, prev - 1))}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid #d0d1d2',
                  backgroundColor: safeSelectedIndex <= 0 ? '#f3f4f6' : '#ffffff',
                  color: safeSelectedIndex <= 0 ? '#9ca3af' : '#4d4e4f',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: safeSelectedIndex <= 0 ? 'not-allowed' : 'pointer',
                }}
              >
                ← Anterior
              </button>
              <button
                type="button"
                disabled={safeSelectedIndex >= totalPages - 1}
                onClick={() => setSelectedIndex((prev) => Math.min(totalPages - 1, prev + 1))}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid #d0d1d2',
                  backgroundColor: safeSelectedIndex >= totalPages - 1 ? '#f3f4f6' : '#ffffff',
                  color: safeSelectedIndex >= totalPages - 1 ? '#9ca3af' : '#4d4e4f',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: safeSelectedIndex >= totalPages - 1 ? 'not-allowed' : 'pointer',
                }}
              >
                Siguiente →
              </button>
            </div>
          </div>

          {/* Hoja simulada de revista (PDF en vivo, Portada Rolling Stone o Hoja Interior) + Overlay de Zonas */}
          <div style={{ position: 'relative', maxWidth: '460px', margin: '0 auto' }}>
            {activePage.hotspots.length > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 20,
                  pointerEvents: 'none',
                  borderRadius: '18px',
                  overflow: 'hidden',
                }}
              >
                {activePage.hotspots.map((hs, hIdx) => {
                  const hasDestination = Boolean(hs.hasLink && hs.url);
                  const boxStyle: React.CSSProperties =
                    hs.zoneType === 'full_page'
                      ? { left: '0%', top: '0%', width: '100%', height: '100%' }
                      : hs.zoneType === 'top_half'
                        ? { left: '0%', top: '0%', width: '100%', height: '50%' }
                        : hs.zoneType === 'bottom_half'
                          ? { left: '0%', top: '50%', width: '100%', height: '50%' }
                          : {
                              left: `${Math.max(0, Math.min(95, hs.x))}%`,
                              top: `${Math.max(0, Math.min(95, hs.y))}%`,
                              width: `${Math.max(5, Math.min(100, hs.width))}%`,
                              height: `${Math.max(5, Math.min(100, hs.height))}%`,
                            };
                  return (
                    <div
                      key={`live-hs-${hIdx}`}
                      style={{
                        position: 'absolute',
                        ...boxStyle,
                        border: hasDestination ? '2px dashed #3cac59' : '2px dashed #4d4e4f',
                        backgroundColor: hasDestination
                          ? 'rgba(60, 172, 89, 0.16)'
                          : 'rgba(77, 78, 79, 0.12)',
                        boxSizing: 'border-box',
                        padding: '4px',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: '9.5px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '999px',
                          backgroundColor: hasDestination ? '#3cac59' : '#4d4e4f',
                          color: '#ffffff',
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {hasDestination ? '🔗 ' : '○ '}
                        {hs.label || `Zona ${hIdx + 1}`}
                        {hasDestination ? ' · Con destino' : ' · Sin destino'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : null}

          {activePage.sourceType === 'pdf_design' ? (
            <div
              style={{
                maxWidth: '460px',
                margin: '0 auto',
                borderRadius: '18px',
                backgroundColor: '#ffffff',
                border: '1px solid #1b87c7',
                boxShadow: '0 8px 24px rgba(77,78,79,0.12)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#1b87c7',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                <span>📄 PDF DE DISEÑO · HOJA {activePage.pdfPageIndex}</span>
                <span>
                  Pág. {activePage.pageNumber} / {totalPages}
                </span>
              </div>

              {resolvedPdfUrl ? (
                <div style={{ width: '100%', height: '480px', backgroundColor: '#f3f4f6' }}>
                  <iframe
                    src={`${resolvedPdfUrl}#toolbar=0&navpanes=0&page=${activePage.pdfPageIndex}`}
                    title={`Vista previa PDF Página ${activePage.pageNumber}`}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    padding: '44px 20px',
                    textAlign: 'center',
                    backgroundColor: '#f9f9f9',
                    color: '#4d4e4f',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                    Pendiente de subir archivo PDF en esta página
                  </div>
                  <div style={{ fontSize: '11px', opacity: 0.75 }}>
                    Subí un PDF desde Media en la fila de la Página {activePage.pageNumber}. Se
                    convertirá automáticamente a imagen al presionar &quot;Publicar / Generar Edición
                    Final&quot;.
                  </div>
                </div>
              )}

              <div
                style={{
                  padding: '10px 14px',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#4d4e4f',
                }}
              >
                <span>{resolvedTitle}</span>
                {resolvedPdfUrl ? (
                  <a
                    href={resolvedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#1b87c7', fontWeight: 700, textDecoration: 'none' }}
                  >
                    Abrir PDF ↗
                  </a>
                ) : null}
              </div>
            </div>
          ) : activePage.pageType === 'cover' ? (
            <div
              style={{
                position: 'relative',
                maxWidth: '460px',
                minHeight: '560px',
                margin: '0 auto',
                borderRadius: '18px',
                backgroundColor: '#4d4e4f',
                color: '#ffffff',
                border: '1px solid #d0d1d2',
                boxShadow: '0 10px 28px rgba(77,78,79,0.18)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {resolvedPageImage ? (
                <img
                  src={resolvedPageImage}
                  alt={resolvedTitle}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(135deg, #4d4e4f 0%, #1b87c7 55%, #266f39 100%)',
                  }}
                />
              )}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to bottom, rgba(77,78,79,0.85) 0%, rgba(77,78,79,0.25) 45%, rgba(77,78,79,0.95) 100%)',
                }}
              />

              {/* Masthead Rolling Stone */}
              <div style={{ position: 'relative', zIndex: 2, padding: '14px 16px 8px 16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '9px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.14em',
                    borderBottom: '1px solid rgba(255,255,255,0.25)',
                    paddingBottom: '5px',
                    marginBottom: '6px',
                  }}
                >
                  <span>{snapshot.editionNumber || 'EDICIÓN #01'}</span>
                  <span>{snapshot.periodLabel || 'MAGAZINE VIRTUAL'}</span>
                  <span>PÁG. 01/{String(totalPages).padStart(2, '0')}</span>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                      fontSize: '32px',
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                      lineHeight: 1,
                    }}
                  >
                    PROMOVÊRE
                  </div>
                  <div
                    style={{
                      fontSize: '9px',
                      fontWeight: 700,
                      letterSpacing: '0.22em',
                      color: '#64c581',
                      marginTop: '3px',
                    }}
                  >
                    MAGAZINE DIGITAL DEL TRADE
                  </div>
                </div>
              </div>

              {/* Avances de Tapa en Vivo */}
              {snapshot.coverTeasers.length > 0 ? (
                <div
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    padding: '8px 14px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '7px',
                  }}
                >
                  {snapshot.coverTeasers.slice(0, 6).map((t, i) => {
                    const kickerHex =
                      t.accentColor === 'blue'
                        ? '#7bc1ea'
                        : t.accentColor === 'white'
                          ? '#ffffff'
                          : '#64c581';
                    return (
                      <div
                        key={`live-teaser-${i}`}
                        style={{
                          backgroundColor: 'rgba(77,78,79,0.52)',
                          border: '1px solid rgba(255,255,255,0.18)',
                          borderRadius: '8px',
                          padding: '6px 8px',
                          textAlign: i % 2 === 1 ? 'right' : 'left',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '8.5px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            color: kickerHex,
                          }}
                        >
                          {t.kicker || 'DESTACADO'}
                          {t.targetPageNumber ? ` · P.${t.targetPageNumber}` : ''}
                        </div>
                        <div
                          style={{
                            fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                            fontSize: '11px',
                            fontWeight: 700,
                            lineHeight: 1.25,
                            marginTop: '2px',
                          }}
                        >
                          {t.headline}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {/* Titular Principal / Nota Central */}
              <div style={{ position: 'relative', zIndex: 2, padding: '10px 16px 16px 16px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#3cac59',
                    color: '#ffffff',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    marginBottom: '6px',
                  }}
                >
                  {activePage.destinationLabel || 'Nota Central'}
                </span>
                <h3
                  style={{
                    margin: '0 0 5px 0',
                    fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                    fontSize: '21px',
                    fontWeight: 800,
                    lineHeight: 1.12,
                    color: '#ffffff',
                  }}
                >
                  {resolvedTitle}
                </h3>
                {resolvedSubtitle ? (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '12px',
                      lineHeight: 1.4,
                      color: 'rgba(255,255,255,0.88)',
                    }}
                  >
                    {resolvedSubtitle.slice(0, 140)}
                    {resolvedSubtitle.length > 140 ? '…' : ''}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div
              style={{
                maxWidth: '460px',
                margin: '0 auto',
                borderRadius: '18px',
                backgroundColor: '#ffffff',
                border: '1px solid #d0d1d2',
                boxShadow: '0 8px 24px rgba(77,78,79,0.10)',
                overflow: 'hidden',
              }}
            >
            {/* Mini cabecera de hoja */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderBottom: '1px solid #ececec',
                backgroundColor: '#f9f9f9',
                color: '#4d4e4f',
                fontSize: '10px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              <span>Promovêre Magazine</span>
              <span>
                Pág. {activePage.pageNumber} / {totalPages}
              </span>
            </div>

            {/* Visual principal (Imagen desde Media o respaldo corporativo) */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: activePage.pageType === 'ad' ? '16 / 10' : '16 / 9',
                background:
                  activePage.pageType === 'ad'
                    ? 'linear-gradient(135deg, #f0f7fc 0%, #f2fbf4 100%)'
                    : 'linear-gradient(135deg, #4d4e4f 0%, #1b87c7 60%, #3cac59 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {resolvedPageImage ? (
                <img
                  src={resolvedPageImage}
                  alt={resolvedTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '18px',
                    color: activePage.pageType === 'ad' ? '#4d4e4f' : '#ffffff',
                  }}
                >
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      opacity: 0.85,
                      marginBottom: '4px',
                    }}
                  >
                    {activePage.pageType === 'ad'
                      ? activePage.adStatus === 'available'
                        ? 'Espacio Publicitario Disponible'
                        : 'Creatividad Partner (Sin imagen asignada)'
                      : activePage.destinationLabel || typeMeta.short}
                  </div>
                  <div
                    style={{
                      fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                      fontSize: '16px',
                      fontWeight: 700,
                    }}
                  >
                    {activePage.pageType === 'ad'
                      ? activePage.adBrand || 'Subí una imagen desde Media'
                      : 'Promovêre · Respaldo Visual'}
                  </div>
                </div>
              )}
            </div>

            {/* Cuerpo textual de la hoja */}
            <div style={{ padding: '16px' }}>
              {activePage.destinationLabel ? (
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: '10px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    backgroundColor: typeMeta.bg,
                    color: typeMeta.color,
                    marginBottom: '8px',
                  }}
                >
                  {activePage.destinationLabel}
                </div>
              ) : null}

              <h3
                style={{
                  margin: '0 0 6px 0',
                  fontFamily: '"Baloo Da 2", Roboto, sans-serif',
                  fontSize: '19px',
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: '#4d4e4f',
                }}
              >
                {resolvedTitle}
              </h3>

              {resolvedSubtitle ? (
                <p
                  style={{
                    margin: '0 0 8px 0',
                    fontSize: '13px',
                    lineHeight: 1.45,
                    color: '#4d4e4f',
                    opacity: 0.85,
                  }}
                >
                  {resolvedSubtitle}
                </p>
              ) : null}

              {activePage.body?.trim() && activePage.pageType !== 'ad' ? (
                <p
                  style={{
                    margin: '0 0 10px 0',
                    fontSize: '12px',
                    lineHeight: 1.5,
                    color: '#4d4e4f',
                    opacity: 0.75,
                  }}
                >
                  {activePage.body.trim().slice(0, 180)}
                  {activePage.body.trim().length > 180 ? '…' : ''}
                </p>
              ) : null}

              {(activePage.ctaLabel?.trim() || activePage.externalUrl?.trim() || activeBlogId) ? (
                <div
                  style={{
                    marginTop: '10px',
                    paddingTop: '10px',
                    borderTop: '1px solid #ececec',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      backgroundColor: activePage.pageType === 'ad' ? '#3cac59' : '#1b87c7',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    {activePage.ctaLabel?.trim() ||
                      (activePage.externalUrl?.trim()
                        ? 'Abrir enlace externo ↗'
                        : 'Ver nota del Blog ↗')}
                  </span>
                  {activePage.pageType === 'ad' ? (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#4d4e4f', opacity: 0.7 }}>
                      Estado: {activePage.adStatus}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
            </div>
          )}
          </div>

          {activePage.hotspots.length > 0 ? (
            <div
              style={{
                maxWidth: '460px',
                margin: '10px auto 0 auto',
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                fontSize: '11px',
                color: '#4d4e4f',
              }}
            >
              <strong>Zonas interactivas en esta página ({activePage.hotspots.length}):</strong>{' '}
              {activePage.hotspots
                .map(
                  (h, i) =>
                    `${h.label || `Zona ${i + 1}`} (${h.hasLink && h.url ? 'Con destino ↗' : 'Sin destino'})`
                )
                .join(' · ')}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default MagazineLivePagePreviewField;
