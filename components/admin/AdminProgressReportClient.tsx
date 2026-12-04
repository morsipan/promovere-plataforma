'use client'

import React, { useState } from 'react'
import {
  AlertCircle,
  BookMarked,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  FileWarning,
  Lock,
  Pencil,
  Rocket,
  Save,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from 'lucide-react'
import type { ProgressReportOverrides } from '@/lib/progressReportStore'
import { AdminGeminiIntegrationCard } from './AdminGeminiIntegrationCard'
import { AdminRolesCapabilitiesCard } from './AdminRolesCapabilitiesCard'

export interface ProgressLiveCounts {
  pages: number
  blogPosts: number
  pressItems: number
  representations: number
  users: number
  polls: number
}

interface AdminProgressReportClientProps {
  adminName: string
  liveCounts: ProgressLiveCounts
  initialOverrides?: ProgressReportOverrides
}

const DEFAULT_STAGE_PROGRESS_PERCENT = 91

const MATERIAL_STATUS_OPTIONS = [
  'Pendiente de entrega',
  'En revisión',
  'Validación final',
  'Pendiente parcial',
  'A coordinar',
  'Completado',
]

function formatDeterministicIsoDate(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const yyyy = d.getUTCFullYear()
  return `${dd}/${mm}/${yyyy}`
}

const MILESTONES = [
  {
    date: '7 de diciembre',
    tag: 'Tentativo',
    title: 'Traspaso y migración llave en mano',
    description:
      'Coordinación de dominio productivo, variables de entorno finales y verificación end-to-end de la plataforma en régimen de producción.',
    accent: '#1b87c7',
    bg: '#eff6ff',
    icon: Rocket,
  },
  {
    date: '8 de diciembre',
    tag: 'Agendado',
    title: 'Auditoría y refuerzo de ciberseguridad',
    description:
      'Revisión integral de seguridad ("trabajo invisible"): cabeceras HTTP, permisos RBAC por rol, endurecimiento de endpoints y validaciones.',
    accent: '#4d4e4f',
    bg: '#f9f9f9',
    icon: ShieldCheck,
  },
  {
    date: '15 de diciembre',
    tag: 'Cierre tentativo',
    title: 'Cierre de etapa y puesta en régimen',
    description:
      'Validación final de todos los frentes (Sitios, News, Comunidad, SEO/AEO y analíticas) y entrega formal de la etapa.',
    accent: '#3cac59',
    bg: '#ecfdf5',
    icon: CheckCircle2,
  },
]

interface TimelineResourceLink {
  label: string
  href: string
  kind: 'doc' | 'video'
}

interface TimelineEntry {
  date: string
  phase: string
  status: 'done' | 'current' | 'upcoming'
  summary: string
  resources?: TimelineResourceLink[]
  archivedNote?: string
}

const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    date: '13/11/2026',
    phase: 'Inicio · Identidad y Arquitectura Base',
    status: 'done',
    summary:
      'Definición del sistema visual Promovêre (#4d4e4f, #3cac59, #1b87c7, #f9f9f9; Baloo Da 2 y Roboto), estructura Next.js App Router y maquetación base del sitio institucional.',
    archivedNote: 'Transcripción archivada en el cuaderno del proyecto',
  },
  {
    date: '15–16/11/2026',
    phase: 'Setup CMS, Base de Datos y Roadmap',
    status: 'done',
    summary:
      'Instalación y configuración de Payload CMS 3.0, conexión a PostgreSQL (Supabase), almacenamiento de medios en Vercel Blob, colecciones núcleo y hoja de ruta por etapas.',
  },
  {
    date: '18/11/2026',
    phase: 'Cierre de Semana 1',
    status: 'done',
    summary:
      'Páginas modulares administrables con Live Preview, bloques base de Home, Servicios y Representaciones (REPs), Header/Footer globales y primeros flujos de carga editorial.',
  },
  {
    date: '20/11/2026',
    phase: '[Sync] Proyecto Promovere · Reunión de Alineación y Acuerdos',
    status: 'done',
    summary:
      'Revisión conjunta de avances y prioridades: validación de estructura comercial/editorial, definición del portal Comunidad B2B por roles (admin, editor, mayorista, minorista) y criterios de UX.',
    resources: [
      {
        label: 'Ver transcripción / notas (20/11)',
        href: 'https://docs.google.com/document/d/18Pgi7ku7gVR6Q1EGFJXjxJupggwjiyKVe1cysc4fyLY/edit?usp=drivesdk&ouid=105733426105854498364',
        kind: 'doc',
      },
    ],
  },
  {
    date: '24–26/11/2026',
    phase: 'Prensa, Videos, Banners, Sidebar y Analíticas',
    status: 'done',
    summary:
      'Reorganización del sidebar en Sitios y News (colapsados por defecto), BlogSettings con vistas previas en vivo y banners desktop/mobile, apertura externa target="_blank" en Prensa, modal único de video, Knowledge Base y Dashboard de Analíticas 360°.',
  },
  {
    date: '27/11/2026',
    phase: '[Sync] Proyecto Promovere · Revisión de Avances y Definiciones',
    status: 'done',
    summary:
      'Sincronización de seguimiento sobre el estado de Sitios, News, Prensa/Videos, Analíticas y prioridades finales para el portal de Comunidad y cierre de etapa.',
    resources: [
      {
        label: 'Ver notas de reunión (27/11)',
        href: 'https://docs.google.com/document/d/1XNx7PhrG7dgrFhlojasXkNJ7kW7XyHqEsHdWFVsPvMo/edit?usp=drivesdk&ouid=105733426105854498364',
        kind: 'doc',
      },
      {
        label: 'Ver grabación (27/11)',
        href: 'https://drive.google.com/file/d/1G6q3cxh6uKIsEUJ6NEzuRmULA1gcWiHW/view?usp=drivesdk',
        kind: 'video',
      },
    ],
  },
  {
    date: '30/11/2026',
    phase: 'Ajustes de Sitio y Ecosistema Comunidad',
    status: 'done',
    summary:
      'Consolidación de Comunidad: 3 herramientas IA (itinerarios, redes, piezas), Branding de Agencia, Mis Contratos (solo mayorista), 10 encuestas encadenadas + insignia, PromoSelectLinks, landings enriquecidas de las 8 REPs, grilla balanceada de Webinars, notionSync y gmailMailer.',
    archivedNote: 'Transcripción archivada en el cuaderno del proyecto',
  },
  {
    date: '01/12/2026',
    phase: 'Recta Final · FAQs, SEO/AEO Completado, Live Preview Total y Reporte',
    status: 'done',
    summary:
      'Restricción de FAQs exclusivamente a Home, Nosotros y Comunidad pública; columnas SEO Ready y AEO Ready con carga base completada en Páginas (13/13), Blog (55/55) y Prensa (94/94); Live Preview completo para Blog, Prensa, Contenidos y Marcas/REPs; y Reporte de Progreso exclusivo para dirección.',
  },
  {
    date: '04/12/2026',
    phase: '[Sync] Proyecto Promovere · Revisión Integral, Pausa Temporal y Kit Comercial',
    status: 'current',
    summary:
      'Revisión general de la web institucional de Promovêre y del portal Comunidad / Portal Trade (vista mobile-first responsive, roles diferenciados, CRM comercial con plantillas de activación por perfil, gestión de estados de usuario, límites diarios de consultas IA con Gemini 3.5 Flash, analíticas de clics por sección/banner, agenda personal de Google Calendar en /admin e indicadores SEO Ready / AEO Ready). Acuerdo de pausa temporal y congelamiento: se detienen modificaciones manuales en la página de promoción (salvo ajustes mínimos de textos/logos) y se establece una pausa temporal en nuevos desarrollos para auditar, reordenar y consolidar la navegación, el acceso público al catálogo como gancho de registro y la separación de vistas mayorista vs. minorista. Nuevo frente registrado para análisis: especificación del Kit Comercial (/kit-comercial público oculto con noindex, nofollow, navegación por tabs, vista en contexto mobile-first, Mini Banner de mitad de alto, espacio Interblog con doble instancia / rotación cada 5s, cards de REPs, campañas/marcas y enlace "Ver ejemplo en vivo").',
    resources: [
      {
        label: 'Ver notas y transcripción (04/12)',
        href: 'https://docs.google.com/document/d/1XUCYh4O8FdsHVUJcxyG466EE-xAqZjraKJCPF4jdnrU/edit?usp=sharing',
        kind: 'doc',
      },
    ],
  },
  {
    date: '07–15/12/2026',
    phase: 'Migración, Ciberseguridad y Cierre Tentativo',
    status: 'upcoming',
    summary:
      'Traspaso técnico a GitHub y Vercel de Lucas (tentativo próximo lunes), configuración dual Notion + Supabase, auditoría de ciberseguridad y DNS, enlace de APIs productivas y cierre tentativo de etapa el 15/12.',
  },
]

const PENDING_MATERIALS = [
  {
    title: 'Números y datos oficiales de Facts / Métricas',
    status: 'Pendiente de entrega',
    detail:
      'Cifras definitivas y verificadas para los contadores de impacto, alcance regional y trayectoria institucional.',
  },
  {
    title: 'Textos definitivos por sección',
    status: 'En revisión',
    detail:
      'Validación y cierre de redacción final en páginas institucionales, servicios y revisión de meta descripciones / resúmenes AEO en /admin.',
  },
  {
    title: '4 FAQs definitivas y Términos y Condiciones',
    status: 'Validación final',
    detail:
      'Aprobación del contenido final de las 4 preguntas frecuentes (Home, Nosotros y Comunidad pública) y revisión legal de Términos y Condiciones.',
  },
  {
    title: 'Testimonios recortados y autorizados',
    status: 'Pendiente de entrega',
    detail:
      'Citas breves editadas para tarjetas limpias, con nombre completo, cargo y marca/empresa confirmada.',
  },
  {
    title: 'Banners adaptados a versión Mobile',
    status: 'Pendiente de entrega',
    detail:
      'Piezas gráficas en formato mobile para los espacios de Promo News y Prensa (el soporte responsive en BlogSettings ya está operativo).',
  },
  {
    title: 'Logos y assets faltantes',
    status: 'Pendiente parcial',
    detail:
      'Miniaturas faltantes en artículos puntuales de Blog (7) y Prensa (11), más eventuales logos en alta calidad/SVG de marcas o partners.',
  },
  {
    title: 'Definiciones de integraciones y migración (7/12)',
    status: 'A coordinar',
    detail:
      'Accesos DNS/dominio definitivo, validación de cuota/escritura en Supabase, credenciales productivas y alcance posterior de agenda compartida (Lucas, Cata y Carla).',
  },
]

const COMPLETED_ITEMS = [
  {
    title: 'Arquitectura Cloud consolidada',
    detail:
      'Next.js (App Router), Payload CMS 3.0, PostgreSQL en Supabase y almacenamiento de medios optimizado en Vercel Blob.',
  },
  {
    title: 'Estructura editorial en Sitios y News + Live Preview completo',
    detail:
      'Páginas modulares, Blog, Prensa (apertura target="_blank"), Contenidos, BlogSettings y las 8 Marcas/REPs con vista previa en vivo completa en /admin, FAQs restringidas a Home, Nosotros y Comunidad pública.',
  },
  {
    title: 'SEO Ready / AEO Ready auditado y completado en base de datos',
    detail:
      'Columnas de diagnóstico en tiempo real y carga base idempotente completada en 13/13 Páginas (100 % SEO y AEO), 55/55 BlogPosts y 94/94 PressItems (100 % AEO), 100 % editables desde /admin.',
  },
  {
    title: 'Portal privado de Comunidad y roles',
    detail:
      'Control RBAC (admin, editor, mayorista, minorista), 3 herramientas IA (itinerarios, redes, piezas), Branding de Agencia, Mis Contratos, 10 encuestas encadenadas, PromoSelectLinks, Notion Sync y Gmail Mailer.',
  },
]

interface ProgressStateItem {
  title: string
  detail: string
  bullets?: string[]
}

const IN_PROGRESS_ITEMS: ProgressStateItem[] = [
  {
    title: 'En pausa controlada / Validación interna (Equipo Promovêre — Lucas / Carly / Comunicación / Comercial)',
    detail:
      'Pausa temporal de nuevos desarrollos acordada el 04/12 para consolidar criterios editoriales y comerciales hacia el cierre tentativo del 15 de diciembre:',
    bullets: [
      'Revisión interna de la web de Promovêre (únicamente ajustes mínimos de textos y logos).',
      'Definición definitiva de estructura de accesos (Mayorista vs. Minorista), acceso público al catálogo como gancho de registro y componentes de portada en Comunidad.',
      'Mapeo de redirecciones de producto (destinos, representaciones y marcas comerciales) y entrega de datos finales para el componente de itinerarios.',
    ],
  },
  {
    title: 'Integraciones y APIs pendientes de enlazar / migrar',
    detail:
      'Credenciales y conexiones productivas programadas para quedar operativas junto con la migración:',
    bullets: [
      'Migración de Google AI / Gemini API (límites diarios de consultas IA y generación inteligente).',
      'Enlace productivo de Notion (administración comercial sincronizada con Supabase).',
      'Configuración de Google / Gmail API con envíos graduales escalonados para evitar bloqueos o clasificación como spam.',
    ],
  },
]

const NEXT_STEPS_AND_BACKLOG: ProgressStateItem[] = [
  {
    title: 'Migración técnica — Agustín (tentativa próximo lunes)',
    detail:
      'Traspaso del proyecto a GitHub y Vercel de Lucas, y configuración productiva de la arquitectura dual de bases de datos (Notion para administración comercial + Supabase como base funcional operativa).',
  },
  {
    title: 'Auditoría de ciberseguridad y DNS — Agustín',
    detail:
      'Blindaje completo de accesos, permisos RBAC por rol, endpoints, cabeceras HTTP y configuración de DNS en producción.',
  },
  {
    title: 'Integraciones y APIs productivas — Agustín',
    detail:
      'Migración de Google AI / Gemini API, enlace de Notion y configuración de Google / Gmail API con envíos graduales escalonados para evitar bloqueos/spam.',
  },
  {
    title: 'Análisis técnico del Kit Comercial (/kit-comercial)',
    detail:
      'Preparación y validación del muestrario comercial público oculto (noindex, nofollow) con navegación por tabs, vista mobile-first, Mini Banner de mitad de alto, espacio Interblog de doble instancia cada 5s y enlaces "Ver ejemplo en vivo".',
  },
  {
    title: 'Backlog posterior al 15 de diciembre',
    detail:
      'Agenda compartida para Lucas, Cata y Carla e incorporación de nuevas piezas audiovisuales en etapa siguiente.',
  },
]

export const AdminProgressReportClient: React.FC<AdminProgressReportClientProps> = ({
  adminName,
  liveCounts,
  initialOverrides,
}) => {
  const [savedOverrides, setSavedOverrides] = useState<ProgressReportOverrides>({
    stageProgress: initialOverrides?.stageProgress ?? null,
    executiveNote: initialOverrides?.executiveNote ?? '',
    itemStatuses: initialOverrides?.itemStatuses ?? {},
    itemNotes: initialOverrides?.itemNotes ?? {},
    updatedBy: initialOverrides?.updatedBy ?? null,
    updatedAt: initialOverrides?.updatedAt ?? null,
  })

  const [isEditing, setIsEditing] = useState(false)
  const [draftProgress, setDraftProgress] = useState<number>(
    initialOverrides?.stageProgress ?? DEFAULT_STAGE_PROGRESS_PERCENT,
  )
  const [draftExecutiveNote, setDraftExecutiveNote] = useState<string>(
    initialOverrides?.executiveNote ?? '',
  )
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>(
    initialOverrides?.itemStatuses ?? {},
  )
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>(
    initialOverrides?.itemNotes ?? {},
  )
  const [isSaving, setIsSaving] = useState(false)
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const currentProgress = isEditing
    ? draftProgress
    : (savedOverrides.stageProgress ?? DEFAULT_STAGE_PROGRESS_PERCENT)
  const activeStatuses = isEditing ? draftStatuses : savedOverrides.itemStatuses
  const activeNotes = isEditing ? draftNotes : savedOverrides.itemNotes
  const activeExecutiveNote = isEditing ? draftExecutiveNote : savedOverrides.executiveNote

  const startEditing = () => {
    setDraftProgress(savedOverrides.stageProgress ?? DEFAULT_STAGE_PROGRESS_PERCENT)
    setDraftExecutiveNote(savedOverrides.executiveNote ?? '')
    setDraftStatuses({ ...savedOverrides.itemStatuses })
    setDraftNotes({ ...savedOverrides.itemNotes })
    setFeedbackMsg(null)
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setFeedbackMsg(null)
  }

  const handleSave = async () => {
    setIsSaving(true)
    setFeedbackMsg(null)
    try {
      const res = await fetch('/api/admin/progress-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stageProgress: Math.max(0, Math.min(100, Math.round(draftProgress))),
          executiveNote: draftExecutiveNote,
          itemStatuses: draftStatuses,
          itemNotes: draftNotes,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudieron guardar los cambios.')
      }
      setSavedOverrides(json.overrides)
      setIsEditing(false)
      setFeedbackMsg({ type: 'ok', text: 'Cambios guardados en base de datos.' })
    } catch (err: any) {
      setFeedbackMsg({
        type: 'err',
        text: err?.message || 'Ocurrió un error al guardar los cambios.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const remainingMaterialsCount = PENDING_MATERIALS.filter((item) => {
    const key = `material:${item.title}`
    const st = activeStatuses[key] || item.status
    return st !== 'Completado'
  }).length

  const kpis = [
    { label: 'Páginas (Sitios)', value: liveCounts.pages, accent: '#1b87c7' },
    { label: 'Artículos de Blog', value: liveCounts.blogPosts, accent: '#1b87c7' },
    { label: 'Coberturas de Prensa', value: liveCounts.pressItems, accent: '#4d4e4f' },
    { label: 'Marcas REPs', value: liveCounts.representations, accent: '#3cac59' },
    { label: 'Encuestas Comunidad', value: liveCounts.polls, accent: '#1b87c7' },
    { label: 'Usuarios Plataforma', value: liveCounts.users, accent: '#4d4e4f' },
  ]

  return (
    <div
      style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '28px 24px 56px',
        fontFamily: 'Roboto, sans-serif',
        color: '#4d4e4f',
      }}
    >
      {/* 1. Informe General y Cercanía al Cierre (15 de diciembre) */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          border: '1px solid #e5e7eb',
          padding: '28px 30px',
          marginBottom: '22px',
          boxShadow: '0 2px 10px rgba(77, 78, 79, 0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '9999px',
              backgroundColor: '#f9f9f9',
              border: '1px solid #d1d5db',
              color: '#4d4e4f',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            <Lock size={12} />
            Vista Ejecutiva · Exclusiva Administrador
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '9999px',
                backgroundColor: '#ecfdf5',
                border: '1px solid #3cac59',
                color: '#1f7a38',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <CalendarClock size={14} />
              Objetivo de cierre tentativo: 15 de diciembre
            </span>

            {!isEditing ? (
              <button
                type="button"
                onClick={startEditing}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  backgroundColor: '#1b87c7',
                  border: '1px solid #1b87c7',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Pencil size={13} />
                Editar reporte
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 12px',
                    borderRadius: '9999px',
                    backgroundColor: '#3cac59',
                    border: '1px solid #3cac59',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: isSaving ? 'not-allowed' : 'pointer',
                    opacity: isSaving ? 0.7 : 1,
                  }}
                >
                  <Save size={13} />
                  {isSaving ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={isSaving}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '5px 11px',
                    borderRadius: '9999px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #d1d5db',
                    color: '#4d4e4f',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <X size={13} />
                  Cancelar
                </button>
              </>
            )}
          </div>
        </div>

        {feedbackMsg ? (
          <div
            style={{
              marginBottom: '14px',
              padding: '9px 14px',
              borderRadius: '10px',
              fontSize: '12.5px',
              fontWeight: 600,
              backgroundColor: feedbackMsg.type === 'ok' ? '#ecfdf5' : '#fef2f2',
              border: `1px solid ${feedbackMsg.type === 'ok' ? '#3cac59' : '#ef4444'}`,
              color: feedbackMsg.type === 'ok' ? '#1f7a38' : '#b91c1c',
            }}
          >
            {feedbackMsg.text}
          </div>
        ) : null}

        <h1
          style={{
            fontFamily: '"Baloo Da 2", sans-serif',
            fontSize: '30px',
            fontWeight: 800,
            color: '#4d4e4f',
            margin: '0 0 8px 0',
            lineHeight: 1.15,
          }}
        >
          Reporte de Progreso del Proyecto — Promovêre
        </h1>

        <p
          style={{
            fontSize: '14px',
            lineHeight: 1.65,
            color: '#4d4e4f',
            opacity: 0.85,
            margin: '0 0 22px 0',
            maxWidth: '900px',
          }}
        >
          Hola {adminName}: este informe ejecutivo consolida el avance acumulado desde el inicio del
          proyecto (13/11/2026) y la cercanía al cierre tentativo del{' '}
          <strong>15 de diciembre</strong>. La base arquitectónica, editorial, de marcas REPs y de
          Comunidad B2B ya está construida; en la recta final restan completar insumos editoriales
          pendientes, ejecutar la migración llave en mano (<strong>7/12 tentativo</strong>) y
          realizar la auditoría/refuerzo de ciberseguridad (<strong>8/12</strong>).
        </p>

        {/* Barra de Avance Estimado */}
        <div
          style={{
            backgroundColor: '#f9f9f9',
            borderRadius: '14px',
            border: '1px solid #e5e7eb',
            padding: '18px 20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '10px',
            }}
          >
            <span
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '16px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              Nivel de avance general de la etapa hacia el 15 de diciembre
            </span>
            <span
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '22px',
                fontWeight: 800,
                color: '#3cac59',
              }}
            >
              {currentProgress}% completado
            </span>
          </div>

          {isEditing ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: '#ffffff',
                border: '1px solid #d1d5db',
              }}
            >
              <label
                htmlFor="progress-percent-range"
                style={{ fontSize: '12px', fontWeight: 700, color: '#4d4e4f' }}
              >
                Ajustar porcentaje de avance:
              </label>
              <input
                id="progress-percent-range"
                type="range"
                min={0}
                max={100}
                value={draftProgress}
                onChange={(e) => setDraftProgress(Number(e.target.value))}
                style={{ flex: 1, minWidth: '160px', accentColor: '#3cac59' }}
              />
              <input
                type="number"
                min={0}
                max={100}
                value={draftProgress}
                onChange={(e) =>
                  setDraftProgress(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                style={{
                  width: '68px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#4d4e4f',
                  textAlign: 'center',
                }}
              />
            </div>
          ) : null}

          <div
            role="progressbar"
            aria-valuenow={currentProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Nivel de avance general de la etapa"
            style={{
              width: '100%',
              height: '12px',
              backgroundColor: '#e5e7eb',
              borderRadius: '9999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${currentProgress}%`,
                height: '100%',
                borderRadius: '9999px',
                background: 'linear-gradient(90deg, #1b87c7 0%, #3cac59 100%)',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '10px',
              marginTop: '10px',
              fontSize: '12px',
              color: '#4d4e4f',
              opacity: 0.8,
            }}
          >
            <span>Base cloud, CMS, Sitios, News, REPs, Comunidad y SEO/AEO operativos</span>
            <span>Resta: cierre de insumos + migración (7/12) + ciberseguridad (8/12)</span>
          </div>
        </div>

        {/* Nota Ejecutiva / Seguimiento PM editable */}
        {isEditing ? (
          <div
            style={{
              marginTop: '16px',
              padding: '14px 16px',
              borderRadius: '12px',
              backgroundColor: '#eff6ff',
              border: '1px solid #1b87c744',
            }}
          >
            <label
              htmlFor="pm-executive-note"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 700,
                color: '#146293',
                marginBottom: '6px',
              }}
            >
              Nota Ejecutiva / Seguimiento de Dirección y Project Manager (opcional)
            </label>
            <textarea
              id="pm-executive-note"
              rows={3}
              value={draftExecutiveNote}
              onChange={(e) => setDraftExecutiveNote(e.target.value)}
              placeholder="Ej: Prioridades de la semana, acuerdos de la última call, observaciones de cierre..."
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                fontFamily: 'Roboto, sans-serif',
                color: '#4d4e4f',
                backgroundColor: '#ffffff',
                resize: 'vertical',
              }}
            />
          </div>
        ) : activeExecutiveNote ? (
          <div
            style={{
              marginTop: '16px',
              padding: '14px 16px',
              borderRadius: '12px',
              backgroundColor: '#eff6ff',
              borderLeft: '4px solid #1b87c7',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '4px',
                fontSize: '11.5px',
                fontWeight: 700,
                color: '#146293',
              }}
            >
              <span>Nota Ejecutiva · Seguimiento PM</span>
              {savedOverrides.updatedBy ? (
                <span style={{ fontWeight: 500, opacity: 0.85 }}>
                  Actualizado por {savedOverrides.updatedBy}
                  {savedOverrides.updatedAt
                    ? ` · ${formatDeterministicIsoDate(savedOverrides.updatedAt)}`
                    : ''}
                </span>
              ) : null}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                lineHeight: 1.55,
                color: '#4d4e4f',
                whiteSpace: 'pre-wrap',
              }}
            >
              {activeExecutiveNote}
            </p>
          </div>
        ) : null}
      </div>

      {/* Hitos Clave de la Recta Final */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        {MILESTONES.map((milestone) => {
          const Icon = milestone.icon
          return (
            <div
              key={milestone.title}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e5e7eb',
                borderTop: `4px solid ${milestone.accent}`,
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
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
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: milestone.accent,
                  }}
                >
                  <Icon size={15} />
                  {milestone.date}
                </span>
                <span
                  style={{
                    padding: '2px 9px',
                    borderRadius: '9999px',
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: milestone.bg,
                    color: milestone.accent,
                    border: `1px solid ${milestone.accent}33`,
                  }}
                >
                  {milestone.tag}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: '"Baloo Da 2", sans-serif',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#4d4e4f',
                  margin: '2px 0 0 0',
                  lineHeight: 1.25,
                }}
              >
                {milestone.title}
              </h2>

              <p
                style={{
                  fontSize: '13px',
                  lineHeight: 1.55,
                  color: '#4d4e4f',
                  opacity: 0.82,
                  margin: 0,
                }}
              >
                {milestone.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* Integración Gemini IA (Estado de GEMINI_API_KEY + Selector de GEMINI_MODEL) */}
      <AdminGeminiIntegrationCard />

      {/* Roles y Capacidades del Sistema (exclusivo Project Manager / Admin) */}
      <AdminRolesCapabilitiesCard />

      {/* Pulso Real de Contenidos en Plataforma */}
      <div
        style={{
          backgroundColor: '#f9f9f9',
          borderRadius: '16px',
          border: '1px solid #e5e7eb',
          padding: '18px 20px',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            fontSize: '12px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: '#4d4e4f',
            opacity: 0.75,
            marginBottom: '12px',
          }}
        >
          Pulso real de contenidos y registros en plataforma
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px',
          }}
        >
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                padding: '12px 14px',
              }}
            >
              <div
                style={{
                  fontFamily: '"Baloo Da 2", sans-serif',
                  fontSize: '24px',
                  fontWeight: 800,
                  color: kpi.accent,
                  lineHeight: 1.1,
                }}
              >
                {kpi.value}
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: '#4d4e4f',
                  opacity: 0.8,
                  marginTop: '4px',
                }}
              >
                {kpi.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Progreso Detallado por Fecha (Cronología desde el 13/11/2026) */}
      <section
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          border: '1px solid #e5e7eb',
          padding: '24px 26px',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={20} color="#1b87c7" />
            <h2
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '22px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
              }}
            >
              Cronología de Trabajo y Entregables por Fecha
            </h2>
          </div>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#4d4e4f',
              opacity: 0.72,
            }}
          >
            Historial continuo desde el 13/11/2026 hasta el cierre tentativo
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {TIMELINE_ENTRIES.map((entry) => {
            const timelineKey = `timeline:${entry.date}`
            const resolvedStatus = (activeStatuses[timelineKey] as TimelineEntry['status']) || entry.status
            const dotColor =
              resolvedStatus === 'done'
                ? '#3cac59'
                : resolvedStatus === 'current'
                  ? '#1b87c7'
                  : '#4d4e4f'
            const statusText =
              resolvedStatus === 'done'
                ? 'Completado'
                : resolvedStatus === 'current'
                  ? 'En curso'
                  : 'Agendado'
            const badgeBg =
              resolvedStatus === 'done'
                ? '#ecfdf5'
                : resolvedStatus === 'current'
                  ? '#eff6ff'
                  : '#f3f4f6'

            return (
              <div
                key={entry.date}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(115px, 130px) 1fr',
                  gap: '14px',
                  alignItems: 'start',
                  backgroundColor: '#f9f9f9',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  borderLeft: `4px solid ${dotColor}`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: '"Baloo Da 2", sans-serif',
                      fontSize: '14px',
                      fontWeight: 800,
                      color: dotColor,
                    }}
                  >
                    {entry.date}
                  </div>
                  {isEditing ? (
                    <select
                      aria-label={`Estado para ${entry.date}`}
                      value={resolvedStatus}
                      onChange={(e) =>
                        setDraftStatuses((prev) => ({
                          ...prev,
                          [timelineKey]: e.target.value,
                        }))
                      }
                      style={{
                        marginTop: '6px',
                        width: '100%',
                        padding: '3px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#4d4e4f',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <option value="done">Completado</option>
                      <option value="current">En curso</option>
                      <option value="upcoming">Agendado</option>
                    </select>
                  ) : (
                    <span
                      style={{
                        display: 'inline-block',
                        marginTop: '4px',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        backgroundColor: badgeBg,
                        color: dotColor,
                      }}
                    >
                      {statusText}
                    </span>
                  )}
                </div>

                <div>
                  <h3
                    style={{
                      fontFamily: '"Baloo Da 2", sans-serif',
                      fontSize: '16px',
                      fontWeight: 800,
                      color: '#4d4e4f',
                      margin: '0 0 4px 0',
                      lineHeight: 1.25,
                    }}
                  >
                    {entry.phase}
                  </h3>
                  <p
                    style={{
                      fontSize: '13px',
                      lineHeight: 1.55,
                      color: '#4d4e4f',
                      opacity: 0.84,
                      margin: 0,
                    }}
                  >
                    {entry.summary}
                  </p>

                  {entry.resources && entry.resources.length > 0 ? (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginTop: '10px',
                      }}
                    >
                      {entry.resources.map((res) => (
                        <a
                          key={res.href}
                          href={res.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 11px',
                            borderRadius: '9999px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #1b87c7',
                            color: '#1b87c7',
                            fontSize: '12px',
                            fontWeight: 700,
                            textDecoration: 'none',
                          }}
                        >
                          {res.kind === 'video' ? <Video size={13} /> : <FileText size={13} />}
                          <span>{res.label}</span>
                          <ExternalLink size={12} />
                        </a>
                      ))}
                    </div>
                  ) : null}

                  {entry.archivedNote ? (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        marginTop: '10px',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #d1d5db',
                        color: '#4d4e4f',
                        fontSize: '11.5px',
                        fontWeight: 600,
                      }}
                    >
                      <BookMarked size={12} />
                      <span>{entry.archivedNote}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. Apartado Explícito de Materiales e Insumos Adeudados / Pendientes */}
      <section
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '18px',
          border: '1px solid #e5e7eb',
          borderTop: '4px solid #1b87c7',
          padding: '24px 26px',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileWarning size={20} color="#1b87c7" />
            <h2
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '22px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
              }}
            >
              Materiales e Insumos Pendientes / Adeudados
            </h2>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 10px',
              borderRadius: '9999px',
              backgroundColor: remainingMaterialsCount === 0 ? '#ecfdf5' : '#eff6ff',
              border: `1px solid ${remainingMaterialsCount === 0 ? '#3cac59' : '#1b87c7'}`,
              color: remainingMaterialsCount === 0 ? '#1f7a38' : '#146293',
              fontSize: '11.5px',
              fontWeight: 700,
            }}
          >
            <AlertCircle size={13} />
            {remainingMaterialsCount} ítems a cerrar para el lanzamiento
          </span>
        </div>

        <p
          style={{
            fontSize: '13.5px',
            lineHeight: 1.55,
            color: '#4d4e4f',
            opacity: 0.82,
            margin: '0 0 16px 0',
          }}
        >
          Detalle de definiciones, contenidos y piezas gráficas necesarias por parte del equipo para
          cerrar la etapa sin bloqueos antes del 15 de diciembre:
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '12px',
          }}
        >
          {PENDING_MATERIALS.map((item) => {
            const matKey = `material:${item.title}`
            const currentStatus = activeStatuses[matKey] || item.status
            const currentNote = activeNotes[matKey] || ''
            const isCompleted = currentStatus === 'Completado'

            return (
              <div
                key={item.title}
                style={{
                  backgroundColor: isCompleted ? '#ecfdf5' : '#f9f9f9',
                  borderRadius: '12px',
                  border: `1px solid ${isCompleted ? '#3cac5955' : '#e5e7eb'}`,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: '13.5px',
                      color: '#4d4e4f',
                      lineHeight: 1.3,
                    }}
                  >
                    {item.title}
                  </span>
                  {isEditing ? (
                    <select
                      aria-label={`Estado para ${item.title}`}
                      value={currentStatus}
                      onChange={(e) =>
                        setDraftStatuses((prev) => ({
                          ...prev,
                          [matKey]: e.target.value,
                        }))
                      }
                      style={{
                        padding: '3px 7px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: '#ffffff',
                        color: isCompleted ? '#1f7a38' : '#1b87c7',
                        border: '1px solid #cbd5e1',
                      }}
                    >
                      {MATERIAL_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        backgroundColor: '#ffffff',
                        color: isCompleted ? '#1f7a38' : '#1b87c7',
                        border: `1px solid ${isCompleted ? '#3cac5966' : '#1b87c744'}`,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {currentStatus}
                    </span>
                  )}
                </div>
                <p
                  style={{
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: '#4d4e4f',
                    opacity: 0.82,
                    margin: 0,
                  }}
                >
                  {item.detail}
                </p>
                {isEditing ? (
                  <input
                    type="text"
                    value={currentNote}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({
                        ...prev,
                        [matKey]: e.target.value,
                      }))
                    }
                    placeholder="Nota de seguimiento (opcional)..."
                    style={{
                      marginTop: '4px',
                      width: '100%',
                      padding: '5px 8px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      fontSize: '11.5px',
                      color: '#4d4e4f',
                      backgroundColor: '#ffffff',
                    }}
                  />
                ) : currentNote ? (
                  <div
                    style={{
                      marginTop: '4px',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      backgroundColor: '#ffffff',
                      borderLeft: '3px solid #1b87c7',
                      fontSize: '11.5px',
                      color: '#4d4e4f',
                    }}
                  >
                    <strong>Nota PM:</strong> {currentNote}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. Bloques de Estado General */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '18px',
          alignItems: 'stretch',
        }}
      >
        {/* Bloque 1: Completado */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="#3cac59" />
            <h3
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '19px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
              }}
            >
              Completado / Base consolidada
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {COMPLETED_ITEMS.map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: '#f9f9f9',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  borderLeft: '3px solid #3cac59',
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '13px',
                    color: '#4d4e4f',
                    marginBottom: '4px',
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: '#4d4e4f',
                    opacity: 0.82,
                  }}
                >
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bloque 2: En curso / Validación */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardCheck size={20} color="#1b87c7" />
            <h3
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '19px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
              }}
            >
              En curso / Validación
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {IN_PROGRESS_ITEMS.map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: '#f9f9f9',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  borderLeft: '3px solid #1b87c7',
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '13px',
                    color: '#4d4e4f',
                    marginBottom: '4px',
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: '#4d4e4f',
                    opacity: 0.82,
                  }}
                >
                  {item.detail}
                </div>
                {item.bullets && item.bullets.length > 0 ? (
                  <ul
                    style={{
                      margin: '8px 0 0 0',
                      paddingLeft: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      fontSize: '12px',
                      lineHeight: 1.45,
                      color: '#4d4e4f',
                      opacity: 0.9,
                    }}
                  >
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {/* Bloque 3: Próximos pasos e ideas futuras */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="#4d4e4f" />
            <h3
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '19px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
              }}
            >
              Próximos pasos e ideas futuras
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {NEXT_STEPS_AND_BACKLOG.map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: '#f9f9f9',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  borderLeft: '3px solid #4d4e4f',
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '13px',
                    color: '#4d4e4f',
                    marginBottom: '4px',
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: '#4d4e4f',
                    opacity: 0.82,
                  }}
                >
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminProgressReportClient
