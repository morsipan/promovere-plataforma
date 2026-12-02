'use client'

import React from 'react'
import { Calendar, ExternalLink } from 'lucide-react'
import { useFormFields } from '@payloadcms/ui'

function getSafeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export const UserAgendaQuickAccessField: React.FC = () => {
  const agendaValue = useFormFields(([fields]) => fields?.agendaUrl?.value)
  const roleValue = useFormFields(([fields]) => fields?.role?.value)

  const roleStr = typeof roleValue === 'string' ? roleValue.toLowerCase() : ''
  if (roleStr && !['admin', 'editor'].includes(roleStr)) {
    return null
  }

  const safeUrl = getSafeHttpUrl(agendaValue)

  return (
    <div
      style={{
        marginTop: '-4px',
        marginBottom: '18px',
        padding: '12px 14px',
        borderRadius: '10px',
        backgroundColor: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-150)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <Calendar size={16} color="#1b87c7" style={{ flexShrink: 0 }} />
        <span
          style={{
            fontSize: '12.5px',
            color: 'var(--theme-text)',
            opacity: 0.85,
            lineHeight: 1.4,
          }}
        >
          {safeUrl
            ? 'Tu enlace de agenda personal está listo. También aparecerá como acceso rápido en tu tarjeta del menú lateral.'
            : 'Pegá el enlace de tu agenda (Google Calendar, Calendly, Cal.com, etc.) y guardá para activar el acceso rápido en /admin.'}
        </span>
      </div>

      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '8px',
            backgroundColor: '#1b87c7',
            color: '#ffffff',
            fontSize: '12.5px',
            fontWeight: 700,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <Calendar size={14} />
          <span>Abrir Mi Agenda</span>
          <ExternalLink size={12} />
        </a>
      ) : null}
    </div>
  )
}

export default UserAgendaQuickAccessField
