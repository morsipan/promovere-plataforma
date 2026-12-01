'use client'

import React, { useState } from 'react'
import { EMAIL_MERGE_VARIABLES } from '@/lib/emailTemplateRenderer'

export const EmailVariablesGuideField: React.FC = () => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  const handleCopy = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token)
      setCopiedToken(token)
      setTimeout(() => setCopiedToken(null), 1800)
    } catch {
      // Clipboard fallback silencioso
    }
  }

  return (
    <div
      style={{
        marginBottom: '20px',
        padding: '18px 20px',
        borderRadius: '12px',
        border: '1px solid rgba(27, 135, 199, 0.28)',
        borderLeft: '4px solid #1b87c7',
        backgroundColor: '#f9f9f9',
        fontFamily: "'Roboto', system-ui, sans-serif",
      }}
    >
      <div style={{ marginBottom: '10px' }}>
        <h3
          style={{
            margin: 0,
            fontFamily: "'Baloo Da 2', system-ui, sans-serif",
            fontSize: '17px',
            fontWeight: 700,
            color: '#4d4e4f',
          }}
        >
          Guía de Variables Combinables Disponibles
        </h3>
        <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#6b7280' }}>
          Hacé clic en cualquier variable para copiarla y pegarla en el asunto, titular, cuerpo o recuadro destacado. Se reemplazarán automáticamente con los datos reales de cada agente al enviar.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '8px',
        }}
      >
        {EMAIL_MERGE_VARIABLES.map((item) => {
          const isCopied = copiedToken === item.token
          return (
            <button
              key={item.token}
              type="button"
              onClick={() => handleCopy(item.token)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '8px',
                border: isCopied
                  ? '1px solid #3cac59'
                  : '1px solid #e5e7eb',
                backgroundColor: isCopied ? 'rgba(60, 172, 89, 0.1)' : '#ffffff',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <code
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#1b87c7',
                    display: 'block',
                  }}
                >
                  {item.token}
                </code>
                <span style={{ fontSize: '11px', color: '#6b7280' }}>
                  {item.description}
                </span>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: isCopied ? '#1f6e34' : '#4d4e4f',
                  backgroundColor: isCopied ? 'rgba(60, 172, 89, 0.16)' : '#f3f4f6',
                  padding: '3px 7px',
                  borderRadius: '6px',
                  whiteSpace: 'nowrap',
                }}
              >
                {isCopied ? '¡Copiada!' : 'Copiar'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default EmailVariablesGuideField
