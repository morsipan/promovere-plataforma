'use client'

import React, { useState } from 'react'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

export const UserActivationInviteField: React.FC = () => {
  const { id } = useDocumentInfo()
  const approvalStatus = useFormFields(([fields]) => fields?.approvalStatus?.value)
  const [sending, setSending] = useState(false)
  const [sendingBatch, setSendingBatch] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (!id) return null

  const isInvited = approvalStatus === 'invited'

  const sendSingle = async () => {
    setSending(true)
    setMessage(null)
    try {
      const res = await fetch('/api/crm/users/send-activation-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userIds: [id] }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage(data?.error || 'No se pudo enviar la invitación.')
        return
      }
      setMessage(
        data?.message ||
          `Invitación procesada: ${data?.summary?.sent ?? 0} enviados, ${data?.summary?.skipped ?? 0} omitidos.`
      )
    } catch {
      setMessage('Error de red al enviar la invitación.')
    } finally {
      setSending(false)
    }
  }

  const sendBatch = async () => {
    setSendingBatch(true)
    setMessage(null)
    try {
      const res = await fetch('/api/crm/users/send-activation-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ sendToAllInvited: true, batchSize: 20 }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage(data?.error || 'No se pudo procesar el lote.')
        return
      }
      setMessage(
        data?.message ||
          `Lote procesado (${data?.summary?.total ?? 0}): ${data?.summary?.sent ?? 0} enviados.`
      )
    } catch {
      setMessage('Error de red al enviar lote de invitaciones.')
    } finally {
      setSendingBatch(false)
    }
  }

  return (
    <div
      style={{
        marginTop: '12px',
        padding: '14px',
        borderRadius: '10px',
        border: '1px solid rgba(27, 135, 199, 0.3)',
        backgroundColor: '#f9f9f9',
        fontFamily: "'Roboto', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          fontFamily: "'Baloo Da 2', system-ui, sans-serif",
          fontSize: '14px',
          fontWeight: 700,
          color: '#4d4e4f',
          marginBottom: '8px',
        }}
      >
        Activación desde Notion (Correo 1)
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          type="button"
          disabled={!isInvited || sending}
          onClick={sendSingle}
          style={{
            backgroundColor: !isInvited || sending ? '#9ca3af' : '#1b87c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '9px 12px',
            fontSize: '12.5px',
            fontWeight: 700,
            cursor: !isInvited || sending ? 'not-allowed' : 'pointer',
          }}
        >
          {sending ? 'Enviando...' : 'Enviar invitación para generar clave'}
        </button>

        <button
          type="button"
          disabled={sendingBatch}
          onClick={sendBatch}
          style={{
            backgroundColor: '#ffffff',
            color: '#4d4e4f',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: sendingBatch ? 'not-allowed' : 'pointer',
          }}
        >
          {sendingBatch ? 'Procesando lote...' : 'Enviar lote a invitados (máx. 20)'}
        </button>
      </div>

      {!isInvited ? (
        <p style={{ margin: '8px 0 0', fontSize: '11.5px', color: '#6b7280' }}>
          Disponible individualmente cuando el estado es &ldquo;Invitado&rdquo;.
        </p>
      ) : null}

      {message ? (
        <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#146293', fontWeight: 600 }}>
          {message}
        </p>
      ) : null}
    </div>
  )
}

export default UserActivationInviteField
