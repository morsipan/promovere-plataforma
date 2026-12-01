'use client'

import React, { useEffect, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'

interface UserAnalyticsResponse {
  ok: boolean
  kpis: {
    totalInteractions: number
    aiToolsUsed: number
    articlesRead: number
    lastActivityAt: string | null
    inferredMainInterest: string | null
  }
  topArticles: Array<{ title: string; count: number }>
  topToolsAndSections: Array<{ name: string; count: number }>
  recentActivity: Array<{
    id: string | number
    createdAt: string
    eventType: string
    label: string
    section: string
    detail: string
    device: string
  }>
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Sin actividad'
  try {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export const UserAnalyticsBlock: React.FC = () => {
  const { id } = useDocumentInfo()
  const [data, setData] = useState<UserAnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    let active = true
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`/api/crm/users/${id}/analytics`, {
          credentials: 'include',
        })
        if (!res.ok) return
        const json = await res.json()
        if (active && json?.ok) {
          setData(json)
        }
      } catch {
        // Silencioso
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  if (!id) {
    return (
      <div
        style={{
          marginTop: '20px',
          padding: '16px 20px',
          borderRadius: '12px',
          border: '1px dashed #cbd5e1',
          backgroundColor: '#f9f9f9',
          fontSize: '13px',
          color: '#6b7280',
          fontFamily: "'Roboto', system-ui, sans-serif",
        }}
      >
        Guardá este usuario para visualizar su Analítica Individual y exportar su historial en CSV.
      </div>
    )
  }

  const kpis = data?.kpis || {
    totalInteractions: 0,
    aiToolsUsed: 0,
    articlesRead: 0,
    lastActivityAt: null,
    inferredMainInterest: null,
  }

  return (
    <section
      style={{
        marginTop: '24px',
        padding: '22px',
        borderRadius: '14px',
        border: '1px solid #e5e7eb',
        borderTop: '4px solid #1b87c7',
        backgroundColor: '#ffffff',
        fontFamily: "'Roboto', system-ui, sans-serif",
        color: '#4d4e4f',
      }}
    >
      {/* Cabecera + Botón Exportar CSV */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '20px',
              fontWeight: 700,
              color: '#4d4e4f',
            }}
          >
            Analítica Individual del Agente
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#6b7280' }}>
            Actividad real registrada en Comunidad Promovêre, herramientas IA, lecturas y descargas.
          </p>
        </div>

        <a
          href={`/api/crm/users/${id}/export-analytics`}
          download
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#3cac59',
            color: '#ffffff',
            padding: '9px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          Exportar Analítica (CSV)
        </a>
      </div>

      {loading ? (
        <div style={{ padding: '16px', fontSize: '13px', color: '#6b7280' }}>
          Cargando métricas del agente...
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
              marginBottom: '18px',
            }}
          >
            <div style={{ backgroundColor: '#f9f9f9', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>
                Interacciones
              </div>
              <div style={{ fontFamily: "'Baloo Da 2', sans-serif", fontSize: '26px', fontWeight: 700, color: '#1b87c7' }}>
                {kpis.totalInteractions}
              </div>
            </div>

            <div style={{ backgroundColor: '#f9f9f9', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>
                Herramientas IA
              </div>
              <div style={{ fontFamily: "'Baloo Da 2', sans-serif", fontSize: '26px', fontWeight: 700, color: '#3cac59' }}>
                {kpis.aiToolsUsed}
              </div>
            </div>

            <div style={{ backgroundColor: '#f9f9f9', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>
                Notas / Guías
              </div>
              <div style={{ fontFamily: "'Baloo Da 2', sans-serif", fontSize: '26px', fontWeight: 700, color: '#4d4e4f' }}>
                {kpis.articlesRead}
              </div>
            </div>

            <div style={{ backgroundColor: '#f9f9f9', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>
                Interés Inferido
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#4d4e4f', marginTop: '6px' }}>
                {kpis.inferredMainInterest || 'Sin datos aún'}
              </div>
            </div>

            <div style={{ backgroundColor: '#f9f9f9', borderRadius: '10px', padding: '14px', border: '1px solid #e5e7eb' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>
                Última Actividad
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#4d4e4f', marginTop: '6px' }}>
                {formatDateTime(kpis.lastActivityAt)}
              </div>
            </div>
          </div>

          {/* Top Secciones / Herramientas */}
          {data?.topToolsAndSections && data.topToolsAndSections.length > 0 ? (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#4d4e4f', marginBottom: '8px', textTransform: 'uppercase' }}>
                Secciones y Herramientas más usadas
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {data.topToolsAndSections.map((item) => (
                  <span
                    key={item.name}
                    style={{
                      backgroundColor: 'rgba(27, 135, 199, 0.1)',
                      color: '#146293',
                      fontSize: '12px',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    {item.name}: {item.count}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {/* Últimos 15 movimientos */}
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4d4e4f', marginBottom: '8px', textTransform: 'uppercase' }}>
              Últimos 15 movimientos registrados
            </div>

            {!data?.recentActivity || data.recentActivity.length === 0 ? (
              <div
                style={{
                  padding: '20px',
                  textAlign: 'center',
                  backgroundColor: '#f9f9f9',
                  borderRadius: '10px',
                  fontSize: '13px',
                  color: '#6b7280',
                }}
              >
                Este usuario aún no registra interacciones ni uso de herramientas.
              </div>
            ) : (
              <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: '10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f9f9f9', textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                      <th style={{ padding: '9px 12px', fontWeight: 700 }}>Fecha</th>
                      <th style={{ padding: '9px 12px', fontWeight: 700 }}>Acción</th>
                      <th style={{ padding: '9px 12px', fontWeight: 700 }}>Detalle / Destino</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentActivity.map((ev) => (
                      <tr key={String(ev.id)} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '8px 12px', whiteSpace: 'nowrap', color: '#6b7280' }}>
                          {formatDateTime(ev.createdAt)}
                        </td>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>{ev.label}</td>
                        <td style={{ padding: '8px 12px', color: '#6b7280' }}>{ev.detail || ev.section}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default UserAnalyticsBlock
