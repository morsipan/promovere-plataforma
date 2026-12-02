'use client'

import React from 'react'
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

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
}

const STAGE_PROGRESS_PERCENT = 88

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

const COMPLETED_ITEMS = [
  {
    title: 'Arquitectura Cloud consolidada',
    detail:
      'Next.js (App Router), Payload CMS 3.0, PostgreSQL en Supabase y almacenamiento de medios optimizado en Vercel Blob.',
  },
  {
    title: 'Estructura editorial en Sitios y News',
    detail:
      'Páginas modulares con Live Preview, Header/Footer/FAQs (restringidas a Home, Nosotros y Comunidad pública), Blog, Prensa (apertura externa target="_blank"), Contenidos y Ajustes de blog.',
  },
  {
    title: 'Web pública y 8 REPs con ecosistemas conectados',
    detail:
      'Home, Servicios, landings dedicadas de las 8 marcas representadas, Términos y Condiciones y analíticas editoriales 360°.',
  },
  {
    title: 'Portal privado de Comunidad y roles',
    detail:
      'Control RBAC (admin, editor, mayorista, minorista), 3 herramientas IA (itinerarios, redes, piezas), Branding de Agencia, Mis Contratos, 10 encuestas encadenadas, PromoSelectLinks, Notion Sync y Gmail Mailer.',
  },
]

const IN_PROGRESS_ITEMS = [
  {
    title: 'Correspondencia y carga SEO Ready / AEO Ready',
    detail:
      'Columnas de diagnóstico en tiempo real activas en Páginas, Blog y Prensa para que el equipo complete meta descripciones y resúmenes AEO faltantes.',
  },
  {
    title: 'Revisiones finales de experiencia e interfaz',
    detail:
      'Pulido de grillas balanceadas, consistencia visual desktop/mobile y validación de flujos críticos sin regresiones.',
  },
  {
    title: 'Checklist técnico de pre-lanzamiento',
    detail:
      'Verificación de variables productivas, backups, correos transaccionales y monitoreo previo al traspaso del 7 de diciembre.',
  },
]

const NEXT_STEPS_AND_BACKLOG = [
  {
    title: 'Trabajo técnico "invisible" y ciberseguridad (8 dic)',
    detail:
      'Hardening de cabeceras, auditoría de rutas API/admin, control de sesiones y pruebas preventivas de seguridad.',
  },
  {
    title: 'Migración y traspaso llave en mano (7 dic tentativo)',
    detail:
      'Puesta en línea sobre el dominio definitivo, verificación de SSL/DNS y validación de activos multimedia y formularios.',
  },
  {
    title: 'Backlog futuro: Agenda para Lucas, Cata y Carla',
    detail:
      'Integración de acceso a agenda compartida para coordinación interna del equipo directivo y comercial.',
  },
  {
    title: 'Backlog futuro: Piezas audiovisuales posteriores',
    detail:
      'Producción e incorporación de nuevas cápsulas, videos de marca y materiales audiovisuales en etapa siguiente.',
  },
]

export const AdminProgressReportClient: React.FC<AdminProgressReportClientProps> = ({
  adminName,
  liveCounts,
}) => {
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
      {/* Cabecera Ejecutiva */}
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
        </div>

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
            maxWidth: '860px',
          }}
        >
          Hola {adminName}: este tablero resume el estado real de la plataforma y la recta final
          hacia el cierre tentativo del <strong>15 de diciembre</strong>. La base tecnológica,
          editorial y de Comunidad ya está consolidada; nos encontramos afinando validaciones
          SEO/AEO, detalles finales de interfaz y preparando los hitos clave de migración (7 de
          diciembre, tentativo) y ciberseguridad (8 de diciembre).
        </p>

        {/* Barra de Avance Estimado de la Etapa */}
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
              Avance estimado de la etapa hacia el 15 de diciembre
            </span>
            <span
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '22px',
                fontWeight: 800,
                color: '#3cac59',
              }}
            >
              {STAGE_PROGRESS_PERCENT}% completado
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={STAGE_PROGRESS_PERCENT}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Avance estimado de la etapa"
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
                width: `${STAGE_PROGRESS_PERCENT}%`,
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
            <span>Base arquitectónica, CMS, Comunidad y REPs listos</span>
            <span>Resta: afinado final + migración (7 dic) + ciberseguridad (8 dic)</span>
          </div>
        </div>
      </div>

      {/* Hitos de la Recta Final */}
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

      {/* Activos Reales en Base de Datos */}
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

      {/* 3 Bloques de Estado */}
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
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f', marginBottom: '4px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#4d4e4f', opacity: 0.82 }}>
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
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f', marginBottom: '4px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#4d4e4f', opacity: 0.82 }}>
                  {item.detail}
                </div>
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
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f', marginBottom: '4px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '12.5px', lineHeight: 1.5, color: '#4d4e4f', opacity: 0.82 }}>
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
