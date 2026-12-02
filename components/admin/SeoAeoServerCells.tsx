import React, { cache } from 'react'
import type { DefaultServerCellComponentProps } from 'payload'
import {
  auditSeoAeoDocument,
  type AuditCheckResult,
  type SeoAeoCollectionType,
} from '@/lib/seoAeoAudit'

function normalizeCollectionSlug(slug?: string): SeoAeoCollectionType {
  if (slug === 'blog-posts') return 'blog-posts'
  if (slug === 'press-items') return 'press-items'
  return 'pages'
}

function getStatusColors(status: AuditCheckResult['status']) {
  if (status === 'ready') {
    return {
      bg: '#ecfdf5',
      border: '#3cac59',
      text: '#1f7a38',
      dot: '#3cac59',
    }
  }
  if (status === 'partial') {
    return {
      bg: '#eff6ff',
      border: '#1b87c7',
      text: '#146293',
      dot: '#1b87c7',
    }
  }
  return {
    bg: '#fef2f2',
    border: '#dc2626',
    text: '#b91c1c',
    dot: '#dc2626',
  }
}

/**
 * Memoiza por request la lectura completa (depth: 1) del documento para que las
 * columnas SEO Ready y AEO Ready compartan una única consulta por fila, incluso
 * cuando el List View de Payload CMS 3.0 proyecta solo las columnas visibles.
 */
const loadFullDocForAudit = cache(
  async (
    payload: DefaultServerCellComponentProps['payload'],
    collection: SeoAeoCollectionType,
    id: string | number,
  ): Promise<Record<string, unknown> | null> => {
    try {
      const doc = await payload.findByID({
        collection,
        id,
        depth: 1,
      })
      return (doc as unknown as Record<string, unknown>) || null
    } catch {
      return null
    }
  },
)

function AuditCellBadge({ result }: { result: AuditCheckResult }) {
  const palette = getStatusColors(result.status)
  const previewMissing = result.missingItems.slice(0, 2)
  const extraCount = Math.max(0, result.missingItems.length - previewMissing.length)

  const tooltipParts: string[] = [
    `${result.label} (${result.passedChecks}/${result.totalChecks})`,
  ]
  if (result.passedItems.length > 0) {
    tooltipParts.push(`Cargado: ${result.passedItems.join(', ')}`)
  }
  if (result.missingItems.length > 0) {
    tooltipParts.push(`Falta: ${result.missingItems.join(', ')}`)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        minWidth: '165px',
        maxWidth: '240px',
        fontFamily: 'Roboto, sans-serif',
      }}
      title={tooltipParts.join(' | ')}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '11px',
            fontWeight: 700,
            lineHeight: 1.4,
            backgroundColor: palette.bg,
            color: palette.text,
            border: `1px solid ${palette.border}`,
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '9999px',
              backgroundColor: palette.dot,
              display: 'inline-block',
            }}
          />
          {result.label} ({result.passedChecks}/{result.totalChecks})
        </span>
      </div>

      {previewMissing.length > 0 ? (
        <div
          style={{
            fontSize: '11px',
            lineHeight: 1.35,
            color: '#4d4e4f',
            opacity: 0.85,
          }}
        >
          {previewMissing.join(' · ')}
          {extraCount > 0 ? ` (+${extraCount})` : ''}
        </div>
      ) : (
        <div
          style={{
            fontSize: '11px',
            lineHeight: 1.35,
            color: '#1f7a38',
            fontWeight: 500,
          }}
        >
          Completo
        </div>
      )}
    </div>
  )
}

async function resolveAuditedDoc(props: DefaultServerCellComponentProps) {
  const collection = normalizeCollectionSlug(props.collectionSlug)
  const rowId = props.rowData?.id
  const fullDoc =
    props.payload && (typeof rowId === 'string' || typeof rowId === 'number')
      ? await loadFullDocForAudit(props.payload, collection, rowId)
      : null

  return auditSeoAeoDocument(collection, fullDoc || props.rowData)
}

export async function SeoReadyServerCell(props: DefaultServerCellComponentProps) {
  const audit = await resolveAuditedDoc(props)
  return <AuditCellBadge result={audit.seo} />
}

export async function AeoReadyServerCell(props: DefaultServerCellComponentProps) {
  const audit = await resolveAuditedDoc(props)
  return <AuditCellBadge result={audit.aeo} />
}
