'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLivePreview } from '@payloadcms/live-preview-react'
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Globe,
  Images,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Play,
  Shield,
  Sparkles,
  Tag,
  Users,
  Video,
} from 'lucide-react'
import BlogRichText from '@/components/blocks/BlogRichText'
import RepSectionsRenderer, {
  FeaturedVideoBlock,
  StrategicAllianceBlock,
} from '@/components/reps/RepSectionsRenderer'
import { getMediaUrl } from '@/lib/media'
import { resolveBlogSettings } from '@/lib/blogSettings'
import {
  collectPopulatedMedia,
  rehydrateLivePreviewDoc,
  type PopulatedMediaLike,
} from '@/lib/livePreviewMedia'

export type PreviewCollectionSlug =
  | 'blog-posts'
  | 'press-items'
  | 'community-content'
  | 'representations'

interface CollectionLivePreviewClientProps {
  collection: PreviewCollectionSlug
  initialData: Record<string, any>
  blogSettings?: any
}

const MONTHS_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]

function formatPreviewDate(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '00'
  const mIdx = Math.max(0, Math.min(11, Number(get('month')) - 1))
  return `${get('day')} ${MONTHS_SHORT_ES[mIdx]} ${get('year')}`
}

function getYouTubeId(url?: string | null): string | null {
  if (!url) return null
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/,
  )
  return match ? match[1] : null
}

function LiveSubscriber({
  initialData,
  onDataChange,
}: {
  initialData: Record<string, any>
  onDataChange: (doc: Record<string, any>) => void
}) {
  const serverURL = typeof window !== 'undefined' ? window.location.origin : ''
  const { data } = useLivePreview({
    initialData,
    serverURL,
    depth: 2,
  })

  useEffect(() => {
    if (data) {
      onDataChange(data)
    }
  }, [data, onDataChange])

  return null
}

export default function CollectionLivePreviewClient({
  collection,
  initialData,
  blogSettings,
}: CollectionLivePreviewClientProps) {
  const [liveData, setLiveData] = useState<Record<string, any> | null>(null)
  const [inIframe, setInIframe] = useState(false)
  const [fetchedMedia, setFetchedMedia] = useState<Record<string, PopulatedMediaLike>>({})
  const inFlightRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const insideAdmin =
      typeof window !== 'undefined' && (window.self !== window.top || Boolean(window.opener))
    if (insideAdmin) setInIframe(true)
  }, [])

  const mediaMap = useMemo(() => {
    const map = collectPopulatedMedia(initialData)
    if (liveData) collectPopulatedMedia(liveData, map)
    for (const [id, item] of Object.entries(fetchedMedia)) {
      map.set(id, item)
    }
    return map
  }, [initialData, liveData, fetchedMedia])

  const { doc, missingMediaIds } = useMemo(() => {
    if (!inIframe || !liveData) {
      return { doc: initialData || {}, missingMediaIds: [] as string[] }
    }
    const result = rehydrateLivePreviewDoc(liveData, initialData, mediaMap)
    return { doc: result.doc || {}, missingMediaIds: result.missingMediaIds }
  }, [inIframe, liveData, initialData, mediaMap])

  useEffect(() => {
    if (!inIframe || missingMediaIds.length === 0) return
    const toFetch = missingMediaIds.filter(
      (id) => !fetchedMedia[id] && !inFlightRef.current.has(id),
    )
    if (toFetch.length === 0) return

    let cancelled = false
    toFetch.forEach((id) => inFlightRef.current.add(id))

    Promise.all(
      toFetch.map(async (id) => {
        try {
          const res = await fetch(`/api/media/${encodeURIComponent(id)}?depth=0`, {
            credentials: 'include',
          })
          if (!res.ok) return null
          const m = await res.json()
          if (m && (m.url || m.filename)) {
            return [id, { id: m.id, url: m.url, filename: m.filename, alt: m.alt }] as const
          }
          return null
        } catch {
          return null
        } finally {
          inFlightRef.current.delete(id)
        }
      }),
    ).then((entries) => {
      if (cancelled) return
      const next: Record<string, PopulatedMediaLike> = {}
      for (const e of entries) {
        if (e) next[e[0]] = e[1]
      }
      if (Object.keys(next).length > 0) {
        setFetchedMedia((prev) => ({ ...prev, ...next }))
      }
    })

    return () => {
      cancelled = true
    }
  }, [inIframe, missingMediaIds, fetchedMedia])

  const resolvedBlogStyle = resolveBlogSettings(blogSettings)

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      {inIframe ? <LiveSubscriber initialData={initialData} onDataChange={setLiveData} /> : null}

      {/* Barra superior informativa de Vista Previa */}
      <div className="sticky top-0 z-20 bg-[#4d4e4f] text-white px-4 py-2.5 flex items-center justify-between gap-3 text-xs border-b border-white/10">
        <div className="flex items-center gap-2 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#3cac59]" />
          <span>Vista Previa en Vivo — Promovêre</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold uppercase tracking-wider">
          {collection === 'blog-posts'
            ? 'Blog / Promo News'
            : collection === 'press-items'
              ? doc.format === 'video'
                ? 'Prensa · Video / Cobertura'
                : 'Prensa · Nota Externa'
              : collection === 'community-content'
                ? 'Contenidos · Comunidad'
                : 'Marca / Representación (REP)'}
        </span>
      </div>

      {/* 1. BLOG POST PREVIEW */}
      {collection === 'blog-posts' ? (
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div
            className="rounded-3xl p-6 sm:p-10 mb-8 border border-gray-200 overflow-hidden relative"
            style={{
              backgroundColor:
                resolvedBlogStyle.blogHeader.theme === 'dark' ? '#4d4e4f' : '#ffffff',
              color: resolvedBlogStyle.blogHeader.theme === 'dark' ? '#ffffff' : '#4d4e4f',
            }}
          >
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#1b87c7]/15 text-[#1b87c7]">
                <Tag className="w-3 h-3" />
                {doc.category || 'Novedades'}
              </span>
              {doc.brand ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#f9f9f9] text-[#4d4e4f] border border-gray-200">
                  <Building2 className="w-3 h-3" />
                  {doc.brand}
                </span>
              ) : null}
              {doc.publishedDate ? (
                <span className="inline-flex items-center gap-1.5 text-xs opacity-75">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatPreviewDate(doc.publishedDate)}
                </span>
              ) : null}
            </div>

            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold leading-tight mb-4">
              {doc.title || 'Título del artículo de Promo News'}
            </h1>

            <p className="text-sm sm:text-base opacity-85 leading-relaxed">
              {doc.excerpt || 'Resumen o bajada del artículo...'}
            </p>
          </div>

          {(() => {
            const coverUrl = getMediaUrl(doc.coverImage, doc.coverImageUrl || '')
            return coverUrl ? (
              <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white mb-8 shadow-xs">
                <img
                  src={coverUrl}
                  alt={doc.title || 'Portada del artículo'}
                  className="w-full max-h-[440px] object-cover"
                />
              </div>
            ) : null
          })()}

          <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-xs">
            {doc.content ? (
              <BlogRichText content={doc.content} />
            ) : (
              <p className="text-sm text-[#4d4e4f]/65 italic">
                Escribí el contenido completo del artículo para verlo renderizado aquí en tiempo real.
              </p>
            )}
          </div>
        </article>
      ) : null}

      {/* 2. PRESS ITEM PREVIEW (Nota externa target="_blank" o Video único sin autoplay) */}
      {collection === 'press-items' ? (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
            {(() => {
              const isVideo = doc.format === 'video'
              const ytId = isVideo ? getYouTubeId(doc.videoUrl) : null
              const thumbUrl =
                getMediaUrl(doc.coverImage, doc.coverImageUrl || '') ||
                (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '')

              return (
                <>
                  <div className="relative h-64 sm:h-72 bg-[#4d4e4f] flex items-center justify-center overflow-hidden">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={doc.title || 'Miniatura de prensa'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-white/60 flex flex-col items-center gap-2 text-xs">
                        {isVideo ? <Video className="w-8 h-8" /> : <Newspaper className="w-8 h-8" />}
                        <span>Sin imagen / miniatura cargada</span>
                      </div>
                    )}
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-xs font-bold shadow-sm">
                      {isVideo ? <Video className="w-3.5 h-3.5 text-[#1b87c7]" /> : <Newspaper className="w-3.5 h-3.5 text-[#1b87c7]" />}
                      <span>{doc.mediaOutlet || 'Medio / Fuente'}</span>
                    </div>
                    {isVideo ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-14 h-14 rounded-full bg-white/95 text-[#4d4e4f] flex items-center justify-center shadow-lg">
                          <Play className="w-6 h-6 ml-0.5" />
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4d4e4f]/70 mb-3">
                      <span className="font-bold uppercase tracking-wider text-[#1b87c7]">
                        {isVideo ? 'Entrevista / Cobertura en Video' : 'Nota en Medio Externo'}
                      </span>
                      {doc.publishedDate ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatPreviewDate(doc.publishedDate)}
                        </span>
                      ) : null}
                      {isVideo && doc.duration ? <span>Duración: {doc.duration}</span> : null}
                    </div>

                    <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f] leading-tight mb-3">
                      {doc.title || 'Titular de la nota o entrevista'}
                    </h1>

                    <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed mb-6">
                      {doc.summary || 'Resumen de la cobertura de prensa...'}
                    </p>

                    {!isVideo && doc.articleUrl ? (
                      <a
                        href={doc.articleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] text-white text-sm font-bold hover:opacity-95 transition-opacity"
                      >
                        <span>Leer nota en medio externo</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : null}

                    {isVideo && doc.videoUrl ? (
                      <div className="p-3.5 rounded-xl bg-[#f9f9f9] border border-gray-200 text-xs text-[#4d4e4f]/80 flex items-center justify-between gap-3">
                        <span className="truncate">Video vinculado: {doc.videoUrl}</span>
                        <a
                          href={doc.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 inline-flex items-center gap-1 font-bold text-[#1b87c7]"
                        >
                          <span>Abrir</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      ) : null}

      {/* 3. COMMUNITY CONTENT PREVIEW (Contenidos privados / Webinars sin autoplay) */}
      {collection === 'community-content' ? (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-xs font-bold uppercase tracking-wider">
                {doc.category || 'Contenido Comunidad'}
              </span>
              {Array.isArray(doc.visibleFor) && doc.visibleFor.length > 0 ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f9f9f9] border border-gray-200 text-xs font-semibold text-[#4d4e4f]">
                  <Shield className="w-3 h-3" />
                  Visible para: {doc.visibleFor.join(', ')}
                </span>
              ) : null}
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f] leading-tight mb-3">
              {doc.title || 'Título del contenido de Comunidad'}
            </h1>

            {doc.description || doc.summary ? (
              <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed mb-6">
                {doc.description || doc.summary}
              </p>
            ) : null}

            {(() => {
              const coverUrl = getMediaUrl(doc.coverImage || doc.thumbnail || doc.image, '')
              const ytId = getYouTubeId(doc.videoUrl)
              const imgSrc = coverUrl || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '')
              return imgSrc ? (
                <div className="relative rounded-2xl overflow-hidden border border-gray-200 mb-6">
                  <img src={imgSrc} alt={doc.title || 'Contenido'} className="w-full max-h-80 object-cover" />
                  {doc.videoUrl ? (
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white text-[#4d4e4f] flex items-center justify-center shadow-md">
                        <Play className="w-5 h-5 ml-0.5" />
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null
            })()}

            {doc.content ? (
              <div className="pt-4 border-t border-gray-100">
                <BlogRichText content={doc.content} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 4. REPRESENTATIONS / MARCAS PREVIEW — Landing Completa de Marca (/reps/[slug]) */}
      {collection === 'representations' ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
          {(() => {
            const coverUrl = getMediaUrl(doc.coverImage, doc.coverImageUrl || '')
            const logoUrl = getMediaUrl(doc.logo, '')
            const brochureUrl = getMediaUrl(doc.brochureOrKit, '')
            const primaryWebsite = doc.officialWebsiteUrl || doc.websiteUrl || ''
            const keyStats: Array<{ value?: string; label?: string }> = Array.isArray(doc.keyStats)
              ? doc.keyStats
              : []
            const highlights: Array<{ title?: string; description?: string }> = Array.isArray(
              doc.highlights,
            )
              ? doc.highlights
              : []
            const targetSegments: Array<{ segment?: string }> = Array.isArray(doc.targetSegments)
              ? doc.targetSegments
              : []
            const gallery: Array<{ image?: any; caption?: string }> = Array.isArray(doc.gallery)
              ? doc.gallery
              : []
            const popupHighlightsList =
              typeof doc.popupHighlights === 'string'
                ? doc.popupHighlights
                    .split('·')
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                : []

            return (
              <>
                {/* Hero completo de la Marca */}
                <section className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
                  <div className="relative min-h-[300px] sm:min-h-[360px] bg-[#4d4e4f] flex items-end p-6 sm:p-10 overflow-hidden">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={doc.brand || doc.title || 'Marca representada'}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#4d4e4f]/95 via-[#4d4e4f]/55 to-[#4d4e4f]/20" />

                    <div className="relative z-10 flex flex-wrap items-end justify-between gap-6 w-full">
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          {doc.country ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#4d4e4f] text-xs font-bold">
                              <MapPin className="w-3.5 h-3.5 text-[#1b87c7]" />
                              <span>{doc.country}</span>
                            </span>
                          ) : null}
                          {doc.category ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold">
                              <span>{doc.category}</span>
                            </span>
                          ) : null}
                          {doc.serviceBadge ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b87c7] text-white text-xs font-bold">
                              <span>{doc.serviceBadge}</span>
                            </span>
                          ) : null}
                          {doc.tag ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold">
                              <span>{doc.tag}</span>
                            </span>
                          ) : null}
                        </div>

                        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                          {doc.brand || 'Nombre de la Marca'}
                        </h1>
                        <p className="text-base sm:text-lg text-white/90 font-semibold mt-1">
                          {doc.title || 'Destino o Título Principal'}
                          {doc.locationSubtitle ? ` · ${doc.locationSubtitle}` : ''}
                        </p>
                        {doc.tagline ? (
                          <p className="text-sm sm:text-base text-white/85 mt-3 leading-relaxed">
                            {doc.tagline}
                          </p>
                        ) : null}
                      </div>

                      {logoUrl ? (
                        <div className="bg-white rounded-2xl p-3.5 shadow-lg max-w-[190px]">
                          <img
                            src={logoUrl}
                            alt={`Logo ${doc.brand || ''}`}
                            className="h-14 w-auto object-contain"
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Franja de Hitos y Cifras Clave */}
                  {keyStats.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 bg-[#f9f9f9] border-t border-gray-200">
                      {keyStats.map((stat, idx) => (
                        <div key={`stat-${idx}`} className="p-5 text-center">
                          <div className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1b87c7]">
                            {stat.value || '—'}
                          </div>
                          <div className="text-xs sm:text-sm text-[#4d4e4f]/80 font-medium mt-1">
                            {stat.label || ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>

                {/* Descripción Comercial + Descripción Completa + Alianza + Video */}
                <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-xs space-y-5">
                  <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#4d4e4f]">
                    {doc.introTitle || 'Propuesta de Valor y Descripción de la Marca'}
                  </h2>
                  {doc.description ? (
                    <p className="text-sm sm:text-base text-[#4d4e4f]/90 leading-relaxed font-medium">
                      {doc.description}
                    </p>
                  ) : null}
                  {doc.fullDescription ? (
                    <p className="text-sm sm:text-base text-[#4d4e4f]/80 leading-relaxed whitespace-pre-line">
                      {doc.fullDescription}
                    </p>
                  ) : null}
                  {doc.content ? (
                    <div className="pt-4 border-t border-gray-100">
                      <BlogRichText content={doc.content} />
                    </div>
                  ) : null}
                </section>

                <StrategicAllianceBlock alliance={doc.strategicAlliance} />
                <FeaturedVideoBlock video={doc.featuredVideo} />

                {/* Secciones Modulares de la Landing (Galerías, Carretes, Conectividad, Tour VR 360°, Banner Cierre) */}
                <RepSectionsRenderer sections={Array.isArray(doc.sections) ? doc.sections : []} />

                {/* Pilares y Diferenciales de Venta */}
                {highlights.length > 0 ? (
                  <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-xs">
                    <div className="flex items-center gap-2 mb-5">
                      <Award className="w-5 h-5 text-[#1b87c7]" />
                      <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#4d4e4f]">
                        Pilares y Diferenciales de Venta
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {highlights.map((h, idx) => (
                        <div
                          key={`hl-${idx}`}
                          className="rounded-2xl bg-[#f9f9f9] border border-gray-200 p-5"
                        >
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#1b87c7] shrink-0 mt-1" />
                            <div>
                              <h3 className="font-heading text-base font-bold text-[#4d4e4f]">
                                {h.title || 'Diferencial'}
                              </h3>
                              {h.description ? (
                                <p className="text-sm text-[#4d4e4f]/80 mt-1 leading-relaxed">
                                  {h.description}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Perfiles de Pasajero Ideales */}
                {targetSegments.length > 0 ? (
                  <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="w-5 h-5 text-[#1b87c7]" />
                      <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#4d4e4f]">
                        Perfiles de Pasajero Ideales
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {targetSegments.map((item, idx) =>
                        item.segment ? (
                          <span
                            key={`seg-${idx}`}
                            className="px-3.5 py-1.5 rounded-full bg-[#f9f9f9] border border-gray-200 text-xs sm:text-sm font-semibold text-[#4d4e4f]"
                          >
                            {item.segment}
                          </span>
                        ) : null,
                      )}
                    </div>
                  </section>
                ) : null}

                {/* Galería Complementaria */}
                {gallery.length > 0 ? (
                  <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <Images className="w-5 h-5 text-[#1b87c7]" />
                      <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#4d4e4f]">
                        Galería de la Marca
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {gallery.map((g, idx) => {
                        const imgUrl = getMediaUrl(g.image, '')
                        return imgUrl ? (
                          <figure
                            key={`gal-${idx}`}
                            className="rounded-2xl overflow-hidden border border-gray-200 bg-[#f9f9f9]"
                          >
                            <img
                              src={imgUrl}
                              alt={g.caption || doc.brand || 'Galería'}
                              className="w-full h-44 object-cover"
                            />
                            {g.caption ? (
                              <figcaption className="p-3 text-xs text-[#4d4e4f]/80">
                                {g.caption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ) : null
                      })}
                    </div>
                  </section>
                ) : null}

                {/* Vista del Pop-up de la Home (si tiene contenido) */}
                {doc.popupSummary || popupHighlightsList.length > 0 ? (
                  <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#1b87c7] mb-2">
                      Vista Previa · Pop-up en la Home
                    </div>
                    {doc.popupSummary ? (
                      <p className="text-sm text-[#4d4e4f]/85 leading-relaxed mb-3">
                        {doc.popupSummary}
                      </p>
                    ) : null}
                    {popupHighlightsList.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {popupHighlightsList.map((hl: string, idx: number) => (
                          <span
                            key={`phl-${idx}`}
                            className="px-3 py-1 rounded-full bg-[#f9f9f9] border border-gray-200 text-xs font-bold text-[#4d4e4f]"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {/* Recursos Oficiales y Contacto Comercial */}
                <section className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#4d4e4f] mb-4">
                    Recursos Oficiales y Contacto Comercial
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {primaryWebsite ? (
                      <a
                        href={primaryWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] text-white text-xs sm:text-sm font-bold"
                      >
                        <Globe className="w-4 h-4" />
                        <span>Sitio oficial / Portal B2B</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                    {Array.isArray(doc.customCtas) && doc.customCtas.length > 0
                      ? doc.customCtas.map((cta: any, idx: number) => (
                          <span
                            key={`prev-cta-${idx}`}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1b87c7] text-white text-xs sm:text-sm font-bold"
                          >
                            <span>{cta.label || 'Botón CTA'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        ))
                      : null}
                    {doc.mediaKitUrl ? (
                      <a
                        href={doc.mediaKitUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9f9f9] border border-gray-300 text-[#4d4e4f] text-xs sm:text-sm font-bold"
                      >
                        <Images className="w-4 h-4" />
                        <span>Banco de Fotos / Media Kit</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                    {brochureUrl ? (
                      <a
                        href={brochureUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9f9f9] border border-gray-300 text-[#4d4e4f] text-xs sm:text-sm font-bold"
                      >
                        <FileDown className="w-4 h-4" />
                        <span>Ficha Técnica / Brochure</span>
                      </a>
                    ) : null}
                    {doc.contactEmail ? (
                      <a
                        href={`mailto:${doc.contactEmail}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f9f9f9] border border-gray-300 text-[#4d4e4f] text-xs sm:text-sm font-semibold"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{doc.contactEmail}</span>
                      </a>
                    ) : null}
                    {doc.contactWhatsapp ? (
                      <a
                        href={doc.contactWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3cac59] text-white text-xs sm:text-sm font-bold"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp Comercial</span>
                      </a>
                    ) : null}
                  </div>
                </section>
              </>
            )
          })()}
        </div>
      ) : null}
    </div>
  )
}
