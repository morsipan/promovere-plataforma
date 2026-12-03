'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'

export interface AiMediaRecord {
  id: string
  tool: 'itinerary' | 'social_copy'
  destination: string
  travelMonth: string
  travelProfile: string
  hotelType: string
  resultText: string
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    agencyName: string
    role: string
  }
}

interface AdminAiMediaClientProps {
  records: AiMediaRecord[]
}

function formatUtcDate(iso: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const dd = String(date.getUTCDate()).padStart(2, '0')
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const yyyy = date.getUTCFullYear()
  return `${dd}/${mm}/${yyyy}`
}

const TOOL_META: Record<'itinerary' | 'social_copy', { label: string; bg: string; color: string }> = {
  itinerary: {
    label: 'Itinerario IA',
    bg: '#e6f4fb',
    color: '#1b87c7',
  },
  social_copy: {
    label: 'Copy Redes IA',
    bg: '#e9f7ed',
    color: '#2e8b46',
  },
}

export const AdminAiMediaClient: React.FC<AdminAiMediaClientProps> = ({ records }) => {
  const [selectedUserId, setSelectedUserId] = useState<string>('all')
  const [selectedTool, setSelectedTool] = useState<'all' | 'itinerary' | 'social_copy'>('all')
  const [query, setQuery] = useState<string>('')
  const [viewMode, setViewMode] = useState<'grouped' | 'list'>('grouped')
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const usersSummary = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; email: string; agencyName: string; role: string; count: number }
    >()
    for (const rec of records) {
      const existing = map.get(rec.user.id)
      if (existing) {
        existing.count += 1
      } else {
        map.set(rec.user.id, { ...rec.user, count: 1 })
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [records])

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase()
    return records.filter((rec) => {
      if (selectedUserId !== 'all' && rec.user.id !== selectedUserId) return false
      if (selectedTool !== 'all' && rec.tool !== selectedTool) return false
      if (!q) return true
      const haystack = [
        rec.destination,
        rec.travelMonth,
        rec.travelProfile,
        rec.hotelType,
        rec.user.name,
        rec.user.email,
        rec.user.agencyName,
        rec.resultText,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [records, selectedUserId, selectedTool, query])

  const groupedByUser = useMemo(() => {
    const map = new Map<
      string,
      {
        user: AiMediaRecord['user']
        items: AiMediaRecord[]
      }
    >()
    for (const rec of filteredRecords) {
      const existing = map.get(rec.user.id)
      if (existing) {
        existing.items.push(rec)
      } else {
        map.set(rec.user.id, { user: rec.user, items: [rec] })
      }
    }
    return Array.from(map.values()).sort((a, b) => b.items.length - a.items.length)
  }, [filteredRecords])

  const itineraryCount = useMemo(
    () => records.filter((r) => r.tool === 'itinerary').length,
    [records],
  )
  const socialCopyCount = useMemo(
    () => records.filter((r) => r.tool === 'social_copy').length,
    [records],
  )

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleCopy = async (id: string, text: string) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev))
      }, 1800)
    } catch {
      // Clipboard no disponible
    }
  }

  const renderCard = (rec: AiMediaRecord) => {
    const meta = TOOL_META[rec.tool]
    const isExpanded = Boolean(expandedIds[rec.id])
    const preview =
      rec.resultText.length > 260 && !isExpanded
        ? `${rec.resultText.slice(0, 260).trim()}…`
        : rec.resultText

    return (
      <div
        key={rec.id}
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  backgroundColor: meta.bg,
                  color: meta.color,
                }}
              >
                {meta.label}
              </span>
              <span style={{ fontSize: '11.5px', color: '#9ca3af' }}>
                {formatUtcDate(rec.createdAt)}
              </span>
            </div>
            <h3
              style={{
                margin: '6px 0 0',
                fontSize: '15.5px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              {rec.destination}
            </h3>
            <div style={{ marginTop: '4px', fontSize: '12px', color: '#6b7280' }}>
              {[rec.travelMonth, rec.travelProfile, rec.hotelType].filter(Boolean).join(' · ') ||
                'Recurso generado con IA'}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {rec.resultText ? (
              <button
                type="button"
                onClick={() => handleCopy(rec.id, rec.resultText)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: copiedId === rec.id ? '#e9f7ed' : '#ffffff',
                  color: copiedId === rec.id ? '#2e8b46' : '#4d4e4f',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {copiedId === rec.id ? 'Copiado' : 'Copiar texto'}
              </button>
            ) : null}
            <Link
              href={`/admin/collections/ai-generations/${rec.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '6px 10px',
                borderRadius: '8px',
                border: '1px solid #1b87c7',
                backgroundColor: '#ffffff',
                color: '#1b87c7',
                fontSize: '12px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Ver registro
            </Link>
          </div>
        </div>

        {viewMode === 'list' ? (
          <div style={{ fontSize: '12px', color: '#4d4e4f' }}>
            <strong>Usuario:</strong> {rec.user.name}
            {rec.user.agencyName ? ` (${rec.user.agencyName})` : ''}
            {rec.user.email ? ` · ${rec.user.email}` : ''}
          </div>
        ) : null}

        {preview ? (
          <div
            style={{
              backgroundColor: '#f9f9f9',
              border: '1px solid #eceef1',
              borderRadius: '8px',
              padding: '10px 12px',
              fontSize: '12.5px',
              lineHeight: 1.55,
              color: '#4d4e4f',
              whiteSpace: 'pre-wrap',
            }}
          >
            {preview}
          </div>
        ) : null}

        {rec.resultText.length > 260 ? (
          <div>
            <button
              type="button"
              onClick={() => toggleExpand(rec.id)}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#1b87c7',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {isExpanded ? 'Ocultar contenido completo' : 'Ver contenido completo'}
            </button>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div
      style={{
        padding: '28px 32px 56px',
        maxWidth: '1320px',
        margin: '0 auto',
        fontFamily: "'Roboto', sans-serif",
        color: '#4d4e4f',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '20px',
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#1b87c7',
              marginBottom: '6px',
            }}
          >
            Multimedia · Promovêre
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: '28px',
              fontWeight: 700,
              color: '#4d4e4f',
              fontFamily: "'Baloo Da 2', sans-serif",
              lineHeight: 1.15,
            }}
          >
            Medios generados por IA
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#6b7280', maxWidth: '720px' }}>
            Repositorio centralizado de recursos generados por IA organizados por usuario (itinerarios
            inteligentes y copies para redes del Portal Trade).
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link
            href="/admin/collections/media"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              color: '#4d4e4f',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Ir a Biblioteca
          </Link>
          <Link
            href="/admin/collections/ai-generations"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #1b87c7',
              backgroundColor: '#1b87c7',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Abrir colección completa
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '14px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
            Total recursos IA
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#4d4e4f',
              marginTop: '4px',
              fontFamily: "'Baloo Da 2', sans-serif",
            }}
          >
            {records.length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
            Usuarios con recursos
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#1b87c7',
              marginTop: '4px',
              fontFamily: "'Baloo Da 2', sans-serif",
            }}
          >
            {usersSummary.length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>Itinerarios IA</div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#1b87c7',
              marginTop: '4px',
              fontFamily: "'Baloo Da 2', sans-serif",
            }}
          >
            {itineraryCount}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
            Copies para Redes IA
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#3cac59',
              marginTop: '4px',
              fontFamily: "'Baloo Da 2', sans-serif",
            }}
          >
            {socialCopyCount}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div
        style={{
          backgroundColor: '#f9f9f9',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          padding: '14px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por usuario, agencia, destino o contenido…"
          style={{
            flex: '1 1 240px',
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            backgroundColor: '#ffffff',
            fontSize: '13px',
            color: '#4d4e4f',
          }}
        />

        <select
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          aria-label="Filtrar por usuario"
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            backgroundColor: '#ffffff',
            fontSize: '13px',
            color: '#4d4e4f',
          }}
        >
          <option value="all">Todos los usuarios ({usersSummary.length})</option>
          {usersSummary.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.count})
            </option>
          ))}
        </select>

        <select
          value={selectedTool}
          onChange={(e) => setSelectedTool(e.target.value as 'all' | 'itinerary' | 'social_copy')}
          aria-label="Filtrar por herramienta IA"
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            backgroundColor: '#ffffff',
            fontSize: '13px',
            color: '#4d4e4f',
          }}
        >
          <option value="all">Todas las herramientas</option>
          <option value="itinerary">Itinerarios IA</option>
          <option value="social_copy">Copies para Redes IA</option>
        </select>

        <div
          style={{
            display: 'inline-flex',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            overflow: 'hidden',
            backgroundColor: '#ffffff',
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('grouped')}
            style={{
              padding: '7px 12px',
              border: 'none',
              backgroundColor: viewMode === 'grouped' ? '#1b87c7' : '#ffffff',
              color: viewMode === 'grouped' ? '#ffffff' : '#4d4e4f',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Por usuario
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            style={{
              padding: '7px 12px',
              border: 'none',
              borderLeft: '1px solid #d1d5db',
              backgroundColor: viewMode === 'list' ? '#1b87c7' : '#ffffff',
              color: viewMode === 'list' ? '#ffffff' : '#4d4e4f',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cronológico
          </button>
        </div>
      </div>

      {/* Quick User Chips */}
      {usersSummary.length > 0 ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '24px',
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedUserId('all')}
            style={{
              padding: '5px 11px',
              borderRadius: '999px',
              border: `1px solid ${selectedUserId === 'all' ? '#1b87c7' : '#d1d5db'}`,
              backgroundColor: selectedUserId === 'all' ? '#e6f4fb' : '#ffffff',
              color: selectedUserId === 'all' ? '#1b87c7' : '#4d4e4f',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Todos ({records.length})
          </button>
          {usersSummary.map((u) => {
            const active = selectedUserId === u.id
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUserId(active ? 'all' : u.id)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '999px',
                  border: `1px solid ${active ? '#1b87c7' : '#d1d5db'}`,
                  backgroundColor: active ? '#e6f4fb' : '#ffffff',
                  color: active ? '#1b87c7' : '#4d4e4f',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {u.name} · {u.count}
              </button>
            )
          })}
        </div>
      ) : null}

      {/* Content */}
      {records.length === 0 ? (
        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px dashed #d1d5db',
            borderRadius: '14px',
            padding: '40px 24px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 700, color: '#4d4e4f' }}>
            Aún no se registran recursos generados por IA
          </h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#6b7280', maxWidth: '520px', marginInline: 'auto' }}>
            Cuando los usuarios generen itinerarios inteligentes o copies para redes desde el Portal
            Trade, aparecerán aquí automáticamente organizados por usuario.
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px dashed #d1d5db',
            borderRadius: '14px',
            padding: '32px 24px',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
            No hay resultados que coincidan con los filtros seleccionados.
          </p>
        </div>
      ) : viewMode === 'grouped' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {groupedByUser.map((group) => (
            <section
              key={group.user.id}
              style={{
                backgroundColor: '#f9f9f9',
                border: '1px solid #e5e7eb',
                borderRadius: '14px',
                padding: '18px 20px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  marginBottom: '14px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#4d4e4f' }}>
                    {group.user.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                    {[group.user.agencyName, group.user.email, group.user.role]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    backgroundColor: '#e6f4fb',
                    color: '#1b87c7',
                  }}
                >
                  {group.items.length} {group.items.length === 1 ? 'recurso' : 'recursos'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {group.items.map(renderCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredRecords.map(renderCard)}
        </div>
      )}
    </div>
  )
}
