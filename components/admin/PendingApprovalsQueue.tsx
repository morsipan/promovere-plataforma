'use client'

import React, { useState } from 'react'

export interface PendingApprovalUser {
  id: string | number
  name?: string | null
  firstName?: string | null
  lastName?: string | null
  email: string
  agencyName?: string | null
  company?: string | null
  role?: string | null
  country?: string | null
  createdAt?: string | null
}

interface PendingApprovalsQueueProps {
  initialUsers: PendingApprovalUser[]
}

export const PendingApprovalsQueue: React.FC<PendingApprovalsQueueProps> = ({
  initialUsers,
}) => {
  const [items, setItems] = useState<PendingApprovalUser[]>(initialUsers)
  const [busyId, setBusyId] = useState<string | number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleAction = async (userId: string | number, action: 'approve' | 'reject') => {
    setBusyId(userId)
    setNotice(null)
    try {
      const res = await fetch('/api/crm/approve-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, action }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice(data?.error || 'No se pudo procesar la acción.')
        return
      }
      setItems((prev) => prev.filter((u) => u.id !== userId))
      setNotice(
        data?.message ||
          (action === 'approve' ? 'Agente aprobado correctamente.' : 'Solicitud rechazada.')
      )
    } catch {
      setNotice('Error de red al procesar la solicitud.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderLeft: '4px solid #3cac59',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '12px',
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '18px',
              fontWeight: 700,
              color: '#4d4e4f',
            }}
          >
            Solicitudes de Registro Pendientes ({items.length})
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#6b7280' }}>
            Al aprobar en 1 clic se actualiza Notion y se envía el correo de bienvenida según rol (Mayorista o Minorista).
          </p>
        </div>
      </div>

      {notice ? (
        <div
          style={{
            marginBottom: '12px',
            padding: '9px 12px',
            borderRadius: '8px',
            backgroundColor: 'rgba(60, 172, 89, 0.12)',
            color: '#1f6e34',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {notice}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div
          style={{
            padding: '18px 16px',
            textAlign: 'center',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px',
            fontSize: '13.5px',
            color: '#6b7280',
          }}
        >
          No hay solicitudes de registro pendientes de validación en este momento.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {items.map((u) => {
            const fullName =
              [u.firstName, u.lastName].filter(Boolean).join(' ') || u.name || u.email
            const agency = u.agencyName || u.company || 'Sin agencia'
            const isBusy = busyId === u.id
            const roleBadge =
              u.role === 'mayorista'
                ? { bg: 'rgba(27, 135, 199, 0.12)', color: '#146293', label: 'Mayorista' }
                : { bg: 'rgba(60, 172, 89, 0.12)', color: '#1f6e34', label: 'Minorista' }

            return (
              <div
                key={String(u.id)}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  backgroundColor: '#f9f9f9',
                  border: '1px solid #e5e7eb',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <strong style={{ fontSize: '14px', color: '#4d4e4f' }}>{fullName}</strong>
                    <span
                      style={{
                        backgroundColor: roleBadge.bg,
                        color: roleBadge.color,
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {roleBadge.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#6b7280', marginTop: '2px' }}>
                    {agency} · {u.email} {u.country ? `· ${u.country}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAction(u.id, 'approve')}
                    style={{
                      backgroundColor: isBusy ? '#9ca3af' : '#3cac59',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: isBusy ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {isBusy ? 'Procesando...' : 'Aprobar'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAction(u.id, 'reject')}
                    style={{
                      backgroundColor: '#ffffff',
                      color: '#4d4e4f',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: isBusy ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default PendingApprovalsQueue
