'use client'

import React, { useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileDown,
  GraduationCap,
  Play,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import { getBadgeSvgPath } from '@/lib/communityBadges'

export interface DashboardTrainingCapsule {
  id?: string
  title: string
  durationMinutes: number
  summary?: string | null
  videoUrl?: string | null
  resourceUrl?: string | null
}

export interface DashboardTrainingQuestion {
  id?: string
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD?: string | null
}

export interface DashboardTrainingItem {
  id: string | number
  title: string
  brandOrDestination: string
  summary: string
  coverImageUrl?: string | null
  badgeLabel: string
  badgeKey?: string | null
  pointsReward: number
  estimatedTotalMinutes: number
  capsules: DashboardTrainingCapsule[]
  quizQuestions: DashboardTrainingQuestion[]
}

export interface TrainingProgressEntry {
  completedCapsules: number[]
  quizPassed: boolean
  quizScore?: number
  completedAt?: string
}

export interface EarnedCertification {
  key: string
  label: string
  brand?: string
  earnedAt: string
}

interface CommunityTrainingsSectionProps {
  trainings: DashboardTrainingItem[]
  initialProgress: Record<string, TrainingProgressEntry>
  capsulePoints?: number
  passPercent?: number
  onPointsOrCertUpdated?: (payload: {
    totalPoints?: number
    earnedCertifications?: EarnedCertification[]
  }) => void
  onQuickCreate?: () => void
}

function getEmbedUrl(url?: string | null): { type: 'iframe' | 'video' | 'none'; src: string } {
  if (!url || !url.trim()) return { type: 'none', src: '' }
  const clean = url.trim()
  const ytMatch = clean.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/,
  )
  if (ytMatch) {
    return {
      type: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
    }
  }
  const vimeoMatch = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    }
  }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(clean)) {
    return { type: 'video', src: clean }
  }
  return { type: 'none', src: clean }
}

export default function CommunityTrainingsSection({
  trainings,
  initialProgress,
  capsulePoints = 10,
  passPercent = 75,
  onPointsOrCertUpdated,
  onQuickCreate,
}: CommunityTrainingsSectionProps) {
  const [progressMap, setProgressMap] =
    useState<Record<string, TrainingProgressEntry>>(initialProgress || {})
  const [activeTraining, setActiveTraining] = useState<DashboardTrainingItem | null>(null)
  const [activeTab, setActiveTab] = useState<'capsule' | 'quiz'>('capsule')
  const [activeCapsuleIdx, setActiveCapsuleIdx] = useState(0)
  const [savingCapsule, setSavingCapsule] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submittingQuiz, setSubmittingQuiz] = useState(false)
  const [quizFeedback, setQuizFeedback] = useState<{
    passed: boolean
    scorePercent: number
    correctCount: number
    totalQuestions: number
    pointsAwarded: number
    badgeLabel?: string
    results: Array<{
      index: number
      chosen: string
      correct: string
      isCorrect: boolean
      explanation: string
    }>
  } | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const openTraining = (training: DashboardTrainingItem) => {
    const entry = progressMap[String(training.id)]
    const completed = entry?.completedCapsules || []
    const firstPending = training.capsules.findIndex((_, i) => !completed.includes(i))
    setActiveTraining(training)
    setActiveCapsuleIdx(firstPending >= 0 ? firstPending : 0)
    // Priorizar siempre las cápsulas pregrabadas al abrir (sin exponer el test como bloque principal)
    setActiveTab('capsule')
    setAnswers({})
    setQuizFeedback(null)
    setErrorMsg(null)
  }

  const closeModal = () => {
    setActiveTraining(null)
    setQuizFeedback(null)
    setErrorMsg(null)
  }

  const activeEntry = useMemo(() => {
    if (!activeTraining) return { completedCapsules: [], quizPassed: false }
    return (
      progressMap[String(activeTraining.id)] || {
        completedCapsules: [],
        quizPassed: false,
      }
    )
  }, [activeTraining, progressMap])

  const handleCompleteCapsule = async (idx: number) => {
    if (!activeTraining || savingCapsule) return
    setSavingCapsule(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/comunidad/trainings/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete_capsule',
          trainingId: activeTraining.id,
          capsuleIndex: idx,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo guardar el avance de la cápsula.')
        return
      }

      setProgressMap((prev) => ({
        ...prev,
        [String(activeTraining.id)]: data.progress,
      }))
      if (typeof data.totalPoints === 'number') {
        onPointsOrCertUpdated?.({ totalPoints: data.totalPoints })
      }

      // Avanzar automáticamente a la siguiente cápsula o al mini-test
      if (idx + 1 < activeTraining.capsules.length) {
        setActiveCapsuleIdx(idx + 1)
      } else if (activeTraining.quizQuestions.length > 0) {
        setActiveTab('quiz')
      }
    } catch {
      setErrorMsg('Error de conexión al guardar la cápsula.')
    } finally {
      setSavingCapsule(false)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!activeTraining || submittingQuiz) return
    if (Object.keys(answers).length < activeTraining.quizQuestions.length) {
      setErrorMsg('Respondé todas las preguntas del mini-test antes de enviarlo.')
      return
    }
    setSubmittingQuiz(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/comunidad/trainings/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_quiz',
          trainingId: activeTraining.id,
          answers,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo evaluar el mini-test.')
        return
      }

      if (data.progress) {
        setProgressMap((prev) => ({
          ...prev,
          [String(activeTraining.id)]: data.progress,
        }))
      }

      setQuizFeedback({
        passed: Boolean(data.passed),
        scorePercent: data.scorePercent ?? 0,
        correctCount: data.correctCount ?? 0,
        totalQuestions: data.totalQuestions ?? activeTraining.quizQuestions.length,
        pointsAwarded: data.pointsAwarded ?? 0,
        badgeLabel: data.badgeAwarded?.label || (data.passed ? activeTraining.badgeLabel : undefined),
        results: Array.isArray(data.results) ? data.results : [],
      })

      if (data.passed) {
        onPointsOrCertUpdated?.({
          totalPoints: data.totalPoints,
          earnedCertifications: data.earnedCertifications,
        })
      }
    } catch {
      setErrorMsg('Error de conexión al evaluar el mini-test.')
    } finally {
      setSubmittingQuiz(false)
    }
  }

  if (!onQuickCreate && (!trainings || trainings.length === 0)) {
    return null
  }

  return (
    <section
      id="capacitaciones-capsulas"
      className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1b87c7]/10 text-[#1b87c7] text-xs font-bold uppercase tracking-wider mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Capacitaciones On-Demand · Cápsulas Pregrabadas</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f] leading-tight">
            Cápsulas Pregrabadas On-Demand
          </h2>
          <p className="font-sans text-sm text-[#4d4e4f]/75 mt-1 max-w-2xl">
            Accedé a micro-cápsulas pregrabadas de ~5 minutos para capacitarte a tu ritmo en cada
            destino y producto. Próximamente sumaremos nuevos módulos y certificaciones.
          </p>
        </div>

        {onQuickCreate && (
          <button
            type="button"
            onClick={onQuickCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3cac59] hover:bg-[#32964c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo</span>
          </button>
        )}
      </div>

      {!trainings || trainings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f9f9f9] p-8 text-center">
          <p className="text-sm font-semibold text-[#4d4e4f]">
            Aún no hay cápsulas cortas cargadas. Usá el botón &quot;+ Nuevo&quot; para crear la primera.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {trainings.map((training) => {
          const entry = progressMap[String(training.id)]
          const doneCaps = entry?.completedCapsules?.length || 0
          const totalCaps = training.capsules.length || 1
          const pct = Math.min(100, Math.round((doneCaps / totalCaps) * 100))
          const passed = Boolean(entry?.quizPassed)

          return (
            <article
              key={String(training.id)}
              className="rounded-2xl border border-slate-200 bg-[#f9f9f9] hover:border-[#1b87c7]/50 transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 bg-[#4d4e4f] overflow-hidden">
                  {training.coverImageUrl ? (
                    <img
                      src={training.coverImageUrl}
                      alt={training.title}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#4d4e4f]/90 via-[#4d4e4f]/35 to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white text-[#4d4e4f] text-[11px] font-bold shadow-xs">
                      {training.brandOrDestination}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4d4e4f]/85 text-white text-[11px] font-semibold">
                      <Clock className="w-3 h-3" />
                      {training.estimatedTotalMinutes} min · {training.capsules.length} cápsulas
                    </span>
                  </div>
                  {passed ? (
                    <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3cac59] text-white text-[11px] font-bold shadow-xs">
                      <Award className="w-3.5 h-3.5" />
                      <span>Certificado</span>
                    </div>
                  ) : null}
                </div>

                <div className="p-5">
                  <h3 className="font-heading text-lg font-extrabold text-[#4d4e4f] leading-snug mb-1.5">
                    {training.title}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#4d4e4f]/80 leading-relaxed mb-4">
                    {training.summary}
                  </p>

                  {/* Progreso de cápsulas */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#4d4e4f] mb-1">
                      <span>
                        Avance: {doneCaps}/{training.capsules.length} cápsulas
                      </span>
                      <span className="text-[#1b87c7] font-bold">
                        +{training.pointsReward} pts al aprobar
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1b87c7] transition-all duration-300"
                        style={{ width: `${passed ? 100 : pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4d4e4f]/85">
                    <img
                      src={getBadgeSvgPath(training.badgeKey || training.brandOrDestination)}
                      alt={training.badgeLabel}
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <span>Insignia: {training.badgeLabel}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => openTraining(training)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#3cac59] hover:bg-[#33964d] text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {passed
                      ? 'Repasar cápsulas y certificación'
                      : doneCaps > 0
                        ? 'Continuar capacitación'
                        : 'Comenzar cápsulas'}
                  </span>
                </button>
              </div>
            </article>
          )
        })}

        {/* Estado Próximamente siempre visible */}
        <article className="rounded-2xl border border-dashed border-slate-300 bg-[#f9f9f9] p-6 flex flex-col items-center justify-center text-center min-h-[260px] gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-[#4d4e4f] text-[10px] font-bold uppercase tracking-wider">
            Próximamente
          </span>
          <h3 className="font-heading text-lg font-extrabold text-[#4d4e4f] leading-snug">
            Nuevas cápsulas on demand
          </h3>
          <p className="font-sans text-xs sm:text-sm text-[#4d4e4f]/70 max-w-xs leading-relaxed">
            Estamos produciendo nuevas cápsulas pregrabadas junto a nuestras marcas y destinos representados.
          </p>
        </article>
      </div>
      )}

      {/* Modal Interactivo de Cápsulas + Mini-Test */}
      {activeTraining ? (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={activeTraining.title}
        >
          <div className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Cabecera del Modal */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
                  {activeTraining.brandOrDestination} · Insignia: {activeTraining.badgeLabel}
                </div>
                <h3 className="font-heading text-xl font-extrabold text-[#4d4e4f] leading-tight mt-0.5">
                  {activeTraining.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar capacitación"
                className="p-2 rounded-xl hover:bg-slate-100 text-[#4d4e4f] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navegación de Cápsulas + Mini-Test */}
            <div className="px-6 pt-4 flex flex-wrap gap-2 border-b border-slate-100 pb-4">
              {activeTraining.capsules.map((cap, idx) => {
                const isDone = activeEntry.completedCapsules.includes(idx)
                const isSelected = activeTab === 'capsule' && activeCapsuleIdx === idx
                return (
                  <button
                    key={cap.id || `cap-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveTab('capsule')
                      setActiveCapsuleIdx(idx)
                      setErrorMsg(null)
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1b87c7] text-white border-[#1b87c7]'
                        : isDone
                          ? 'bg-[#ecfdf5] text-[#1f7a38] border-[#3cac59]/40'
                          : 'bg-[#f9f9f9] text-[#4d4e4f] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                    <span>
                      Cápsula {idx + 1} ({cap.durationMinutes}m)
                    </span>
                  </button>
                )
              })}

              {activeTraining.quizQuestions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('quiz')
                    setErrorMsg(null)
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    activeTab === 'quiz'
                      ? 'bg-[#1b87c7]/12 text-[#1b87c7] border-[#1b87c7]/40'
                      : activeEntry.quizPassed
                        ? 'bg-[#ecfdf5] text-[#1f7a38] border-[#3cac59]/40'
                        : 'bg-white text-[#4d4e4f]/75 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    Evaluación opcional ({activeTraining.quizQuestions.length} preg.)
                  </span>
                </button>
              ) : null}
            </div>

            <div className="p-6 space-y-5">
              {errorMsg ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              ) : null}

              {/* VISTA DE CÁPSULA ACTIVA */}
              {activeTab === 'capsule' && activeTraining.capsules[activeCapsuleIdx] ? (
                (() => {
                  const cap = activeTraining.capsules[activeCapsuleIdx]
                  const embed = getEmbedUrl(cap.videoUrl)
                  const isCapDone = activeEntry.completedCapsules.includes(activeCapsuleIdx)

                  return (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-heading text-lg font-extrabold text-[#4d4e4f]">
                          {activeCapsuleIdx + 1}. {cap.title}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1b87c7]">
                          <Clock className="w-3.5 h-3.5" />~{cap.durationMinutes} min
                        </span>
                      </div>

                      {embed.type === 'iframe' ? (
                        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-200">
                          <iframe
                            src={embed.src}
                            title={cap.title}
                            className="w-full h-full"
                            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : embed.type === 'video' ? (
                        <video
                          src={embed.src}
                          controls
                          className="w-full rounded-2xl bg-black border border-slate-200 max-h-80"
                        />
                      ) : null}

                      {cap.summary ? (
                        <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-slate-200 text-sm text-[#4d4e4f]/85 leading-relaxed">
                          {cap.summary}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        {cap.resourceUrl ? (
                          <a
                            href={cap.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f9f9f9] border border-slate-300 text-xs font-bold text-[#4d4e4f] hover:bg-slate-100"
                          >
                            <FileDown className="w-4 h-4" />
                            <span>Descargar material de apoyo</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <div />
                        )}

                        <button
                          type="button"
                          disabled={savingCapsule}
                          onClick={() => handleCompleteCapsule(activeCapsuleIdx)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3cac59] hover:bg-[#33964d] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {savingCapsule
                              ? 'Guardando...'
                              : isCapDone
                                ? activeCapsuleIdx + 1 < activeTraining.capsules.length
                                  ? 'Cápsula lista · Siguiente'
                                  : 'Cápsula lista · Ir al Mini-Test'
                                : `Marcar cápsula completada (+${capsulePoints} pts)`}
                          </span>
                        </button>
                      </div>
                    </div>
                  )
                })()
              ) : null}

              {/* VISTA DE MINI-TEST DE CIERRE */}
              {activeTab === 'quiz' ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm text-[#4d4e4f]">
                      Respondé las <strong>{activeTraining.quizQuestions.length} preguntas clave</strong>{' '}
                      (aprobás con ≥ {passPercent}%) para obtener{' '}
                      <strong>+{activeTraining.pointsReward} pts</strong> y tu insignia{' '}
                      <strong>{activeTraining.badgeLabel}</strong>.
                    </div>
                  </div>

                  {quizFeedback ? (
                    <div
                      className={`p-5 rounded-2xl border ${
                        quizFeedback.passed
                          ? 'bg-[#ecfdf5] border-[#3cac59]'
                          : 'bg-amber-50 border-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-heading text-lg font-extrabold text-[#4d4e4f] mb-1">
                        <Sparkles
                          className={`w-5 h-5 ${quizFeedback.passed ? 'text-[#3cac59]' : 'text-amber-600'}`}
                        />
                        <span>
                          {quizFeedback.passed
                            ? `¡Felicitaciones! Aprobaste con ${quizFeedback.scorePercent}% (${quizFeedback.correctCount}/${quizFeedback.totalQuestions})`
                            : `Obtuviste ${quizFeedback.scorePercent}% (${quizFeedback.correctCount}/${quizFeedback.totalQuestions}) — podés reintentar`}
                        </span>
                      </div>
                      {quizFeedback.passed ? (
                        <p className="text-xs sm:text-sm text-[#1f7a38] font-semibold">
                          {quizFeedback.pointsAwarded > 0
                            ? `Sumaste +${quizFeedback.pointsAwarded} puntos a tu perfil y desbloqueaste la insignia "${quizFeedback.badgeLabel}".`
                            : `Tu insignia "${quizFeedback.badgeLabel}" ya figura activa en tu perfil.`}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="space-y-4">
                    {activeTraining.quizQuestions.map((q, qIdx) => {
                      const opts: Array<{ key: string; text: string }> = [
                        { key: 'A', text: q.optionA },
                        { key: 'B', text: q.optionB },
                        { key: 'C', text: q.optionC },
                        ...(q.optionD ? [{ key: 'D', text: q.optionD }] : []),
                      ]
                      const feedbackRow = quizFeedback?.results.find((r) => r.index === qIdx)

                      return (
                        <div
                          key={q.id || `q-${qIdx}`}
                          className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3"
                        >
                          <div className="font-heading text-base font-bold text-[#4d4e4f]">
                            {qIdx + 1}. {q.question}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {opts.map((opt) => {
                              const selected = answers[String(qIdx)] === opt.key
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  onClick={() =>
                                    setAnswers((prev) => ({ ...prev, [String(qIdx)]: opt.key }))
                                  }
                                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-[#1b87c7]/10 border-[#1b87c7] text-[#1b87c7] font-bold'
                                      : 'bg-[#f9f9f9] border-slate-200 text-[#4d4e4f] hover:border-slate-300'
                                  }`}
                                >
                                  <span className="font-bold mr-1.5">{opt.key}.</span>
                                  {opt.text}
                                </button>
                              )
                            })}
                          </div>
                          {feedbackRow ? (
                            <div
                              className={`text-xs p-2.5 rounded-xl ${
                                feedbackRow.isCorrect
                                  ? 'bg-[#ecfdf5] text-[#1f7a38]'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              <strong>
                                {feedbackRow.isCorrect
                                  ? '✓ Correcta.'
                                  : `✗ Respuesta esperada: ${feedbackRow.correct}.`}
                              </strong>{' '}
                              {feedbackRow.explanation}
                            </div>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={submittingQuiz}
                      onClick={handleSubmitQuiz}
                      className="px-6 py-3 rounded-xl bg-[#3cac59] hover:bg-[#33964d] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
                    >
                      {submittingQuiz ? 'Evaluando mini-test...' : 'Enviar Mini-Test y certificarme'}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
