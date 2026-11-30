'use client'

import React, { useEffect, useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'

interface SimpleUser {
  id: string | number
  name?: string
  firstName?: string
  lastName?: string
  email: string
  agencyName?: string
  company?: string
  role?: string
}

export const EmailTemplateSenderField: React.FC = () => {
  const { id: templateId } = useDocumentInfo()
  const [users, setUsers] = useState<SimpleUser[]>([])
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([])
  const [search, setSearch] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  useEffect(() => {
    let active = true
    async function loadUsers() {
      setLoadingUsers(true)
      try {
        const res = await fetch('/api/users?limit=100&sort=-createdAt', {
          credentials: 'include',
        })
        if (!res.ok) return
        const data = await res.json()
        if (active && Array.isArray(data?.docs)) {
          setUsers(data.docs)
        }
      } catch {
        // Silencioso
      } finally {
        if (active) setLoadingUsers(false)
      }
    }
    loadUsers()
    return () => {
      active = false
    }
  }, [])

  const toggleUser = (userId: string | number) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((item) => item !== userId) : [...prev, userId]
    )
  }

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const text = [u.name, u.firstName, u.lastName, u.email, u.agencyName, u.company, u.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return text.includes(q)
  })

  const handleSend = async () => {
    if (!templateId) {
      setFeedback({
        type: 'info',
        text: 'Guardá la plantilla primero antes de disparar un envío.',
      })
      return
    }
    if (selectedIds.length === 0) {
      setFeedback({
        type: 'info',
        text: 'Seleccioná al menos un agente/usuario destinatario.',
      })
      return
    }

    setSending(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/crm/send-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          templateId,
          userIds: selectedIds,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data?.error || 'No se pudo procesar el envío de la plantilla.',
        })
        return
      }

      const sent = data?.summary?.sent ?? 0
      const skipped = data?.summary?.skipped ?? 0
      const failed = data?.summary?.failed ?? 0

      if (skipped > 0 && sent === 0) {
        setFeedback({
          type: 'info',
          text:
            data?.message ||
            'Gmail API aún no está configurada en variables de entorno (.env). Ningún correo fue enviado.',
        })
      } else {
        setFeedback({
          type: failed > 0 && sent === 0 ? 'error' : 'success',
          text: `Envío finalizado: ${sent} enviados, ${failed} fallidos, ${skipped} omitidos.`,
        })
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Error de red al intentar enviar la plantilla.',
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      style={{
        marginTop: '16px',
        padding: '20px',
        borderRadius: '12px',
        border: '1px solid rgba(60, 172, 89, 0.35)',
        backgroundColor: '#f9f9f9',
        fontFamily: "'Roboto', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '18px',
              fontWeight: 700,
              color: '#4d4e4f',
            }}
          >
            Enviar plantilla vía Gmail API
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#4d4e4f', opacity: 0.8 }}>
            Seleccioná uno o varios agentes. El envío aplica una pausa automática de 3 segundos entre destinatarios (límite Google Workspace).
          </p>
        </div>

        <button
          type="button"
          disabled={sending || !templateId || selectedIds.length === 0}
          onClick={handleSend}
          style={{
            backgroundColor: sending || !templateId || selectedIds.length === 0 ? '#9ca3af' : '#3cac59',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 18px',
            fontWeight: 600,
            fontSize: '13.5px',
            cursor: sending || !templateId || selectedIds.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          {sending
            ? 'Enviando...'
            : `Enviar a ${selectedIds.length} destinatario${selectedIds.length === 1 ? '' : 's'}`}
        </button>
      </div>

      {!templateId ? (
        <p style={{ fontSize: '13px', color: '#1b87c7', margin: '8px 0 0' }}>
          Guardá primero esta plantilla para habilitar el envío puntual.
        </p>
      ) : (
        <>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar agentes por nombre, email, agencia o rol..."
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              color: '#4d4e4f',
              fontSize: '13.5px',
              marginBottom: '10px',
            }}
          />

          <div
            style={{
              maxHeight: '210px',
              overflowY: 'auto',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '6px',
            }}
          >
            {loadingUsers ? (
              <div style={{ padding: '12px', fontSize: '13px', color: '#6b7280' }}>
                Cargando agentes...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div style={{ padding: '12px', fontSize: '13px', color: '#6b7280' }}>
                No se encontraron agentes registrados.
              </div>
            ) : (
              filteredUsers.map((u) => {
                const checked = selectedIds.includes(u.id)
                const agency = u.agencyName || u.company || ''
                const displayName =
                  [u.firstName, u.lastName].filter(Boolean).join(' ') || u.name || u.email
                return (
                  <label
                    key={String(u.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '7px 10px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: checked ? 'rgba(60, 172, 89, 0.1)' : 'transparent',
                      fontSize: '13px',
                      color: '#4d4e4f',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleUser(u.id)}
                    />
                    <span style={{ fontWeight: 600 }}>{displayName}</span>
                    <span style={{ color: '#6b7280' }}>({u.email})</span>
                    {agency ? (
                      <span
                        style={{
                          marginLeft: 'auto',
                          fontSize: '12px',
                          backgroundColor: '#f3f4f6',
                          padding: '2px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        {agency}
                      </span>
                    ) : null}
                  </label>
                )
              })
            )}
          </div>
        </>
      )}

      {feedback ? (
        <div
          style={{
            marginTop: '12px',
            padding: '10px 12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            backgroundColor:
              feedback.type === 'success'
                ? 'rgba(60, 172, 89, 0.12)'
                : feedback.type === 'error'
                  ? 'rgba(220, 38, 38, 0.1)'
                  : 'rgba(27, 135, 199, 0.1)',
            color:
              feedback.type === 'success'
                ? '#1f6e34'
                : feedback.type === 'error'
                  ? '#991b1b'
                  : '#146293',
          }}
        >
          {feedback.text}
        </div>
      ) : null}
    </div>
  )
}

export default EmailTemplateSenderField
