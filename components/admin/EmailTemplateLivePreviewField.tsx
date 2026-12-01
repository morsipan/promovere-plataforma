'use client'

import React, { useMemo } from 'react'
import { useFormFields } from '@payloadcms/ui'
import {
  buildStructuredEmailHtml,
  interpolateEmailVars,
  SAMPLE_EMAIL_VARS,
} from '@/lib/emailTemplateRenderer'

export const EmailTemplateLivePreviewField: React.FC = () => {
  const fields = useFormFields(([all]) => ({
    subject: all?.subject?.value as string | undefined,
    preheader: all?.preheader?.value as string | undefined,
    eyebrow: all?.eyebrow?.value as string | undefined,
    heading: all?.heading?.value as string | undefined,
    bodyContent: all?.bodyContent?.value as string | undefined,
    highlightBox: all?.highlightBox?.value as string | undefined,
    ctaLabel: all?.ctaLabel?.value as string | undefined,
    ctaDefaultUrl: all?.ctaDefaultUrl?.value as string | undefined,
    ctaColor: all?.ctaColor?.value as string | undefined,
    footerNote: all?.footerNote?.value as string | undefined,
    htmlBody: all?.htmlBody?.value as string | undefined,
  }))

  const previewSubject = useMemo(
    () => interpolateEmailVars(fields.subject || 'Vista previa del asunto...', SAMPLE_EMAIL_VARS),
    [fields.subject]
  )

  const previewHtml = useMemo(
    () => buildStructuredEmailHtml(fields, SAMPLE_EMAIL_VARS),
    [fields]
  )

  return (
    <div
      style={{
        marginTop: '20px',
        padding: '20px',
        borderRadius: '14px',
        border: '1px solid #e5e7eb',
        borderTop: '4px solid #1b87c7',
        backgroundColor: '#ffffff',
        fontFamily: "'Roboto', system-ui, sans-serif",
      }}
    >
      <div style={{ marginBottom: '12px' }}>
        <h3
          style={{
            margin: 0,
            fontFamily: "'Baloo Da 2', system-ui, sans-serif",
            fontSize: '18px',
            fontWeight: 700,
            color: '#4d4e4f',
          }}
        >
          Vista Previa en Vivo del Correo
        </h3>
        <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#6b7280' }}>
          Simulación con datos de ejemplo: <strong>Daniela</strong> · <strong>Viajes del Sur</strong> (Agencia Minorista, Argentina).
        </p>
      </div>

      <div
        style={{
          padding: '10px 14px',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9',
          border: '1px solid #e5e7eb',
          marginBottom: '12px',
          fontSize: '13px',
          color: '#4d4e4f',
        }}
      >
        <strong>Asunto:</strong> {previewSubject}
      </div>

      <iframe
        title="Vista previa del correo HTML"
        srcDoc={previewHtml}
        sandbox=""
        style={{
          width: '100%',
          height: '580px',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          backgroundColor: '#f9f9f9',
        }}
      />
    </div>
  )
}

export default EmailTemplateLivePreviewField
