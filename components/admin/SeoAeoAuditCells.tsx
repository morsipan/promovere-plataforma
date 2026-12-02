'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import {
  auditSeoAeoDocument,
  type AuditCheckResult,
  type SeoAeoCollectionType,
} from '@/lib/seoAeoAudit'

interface CellProps {
  collectionSlug?: string
  rowData?: Record<string, unknown>
}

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

function AuditCellBadge({ result }: { result: AuditCheckResult }) {
  const palette = getStatusColors(result.status)
  const previewMissing = result.missingItems.slice(0, 2)
  const extraCount = Math.max(0, result.missingItems.length - previewMissing.length)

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
      title={
        result.missingItems.length > 0
          ? `${result.label} (${result.passedChecks}/${result.totalChecks}): ${result.missingItems.join(' · ')}`
          : `${result.label} (${result.passedChecks}/${result.totalChecks})`
      }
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

export const SeoReadyCell: React.FC<CellProps> = ({ collectionSlug, rowData }) => {
  const collection = normalizeCollectionSlug(collectionSlug)
  const audit = auditSeoAeoDocument(collection, rowData)
  return <AuditCellBadge result={audit.seo} />
}

export const AeoReadyCell: React.FC<CellProps> = ({ collectionSlug, rowData }) => {
  const collection = normalizeCollectionSlug(collectionSlug)
  const audit = auditSeoAeoDocument(collection, rowData)
  return <AuditCellBadge result={audit.aeo} />
}

/**
 * Campo oculto para las columnas UI de listado (evita ruido duplicado en el formulario de edición).
 */
export const SeoAeoHiddenField: React.FC = () => null

interface LiveAuditBannerProps {
  collection: SeoAeoCollectionType
}

function readFieldValue(fields: Record<string, any>, key: string): unknown {
  return fields?.[key]?.value
}

function buildArrayFromFlatFields(
  fields: Record<string, any>,
  prefix: string,
  subKey: string,
): Array<Record<string, unknown>> {
  const items: Array<Record<string, unknown>> = []
  const pattern = new RegExp(`^${prefix.replace(/\./g, '\\.')}\\.(\\d+)\\.${subKey}$`)
  for (const [k, fieldState] of Object.entries(fields || {})) {
    const match = k.match(pattern)
    if (match) {
      const idx = Number(match[1])
      if (!items[idx]) items[idx] = {}
      items[idx][subKey] = fieldState?.value
    }
  }
  return items.filter(Boolean)
}

function LiveAuditPanel({ collection }: LiveAuditBannerProps) {
  const docSnapshot = useFormFields(([fields]) => {
    if (collection === 'pages') {
      const layoutBlockCount = Number(readFieldValue(fields, 'layout') || 0)
      const syntheticLayout = Array.from({ length: layoutBlockCount }, (_, idx) => ({
        blockType: readFieldValue(fields, `layout.${idx}.blockType`) || 'block',
        title: readFieldValue(fields, `layout.${idx}.title`),
        heading: readFieldValue(fields, `layout.${idx}.heading`),
        sectionTitle: readFieldValue(fields, `layout.${idx}.sectionTitle`),
        headline: readFieldValue(fields, `layout.${idx}.headline`),
        subtitle: readFieldValue(fields, `layout.${idx}.subtitle`),
        description: readFieldValue(fields, `layout.${idx}.description`),
        backgroundImage: readFieldValue(fields, `layout.${idx}.backgroundImage`),
        image: readFieldValue(fields, `layout.${idx}.image`),
      }))
      return {
        title: readFieldValue(fields, 'title'),
        slug: readFieldValue(fields, 'slug'),
        layout: syntheticLayout,
        meta: {
          title: readFieldValue(fields, 'meta.title'),
          description: readFieldValue(fields, 'meta.description'),
          image: readFieldValue(fields, 'meta.image'),
        },
        aeo: {
          summary: readFieldValue(fields, 'aeo.summary'),
          targetQuery: readFieldValue(fields, 'aeo.targetQuery'),
          keyTakeaways: buildArrayFromFlatFields(fields, 'aeo.keyTakeaways', 'point'),
          faqs: buildArrayFromFlatFields(fields, 'aeo.faqs', 'question'),
        },
      }
    }

    if (collection === 'blog-posts') {
      return {
        title: readFieldValue(fields, 'title'),
        slug: readFieldValue(fields, 'slug'),
        excerpt: readFieldValue(fields, 'excerpt'),
        content: readFieldValue(fields, 'content'),
        coverImage: readFieldValue(fields, 'coverImage'),
        coverImageUrl: readFieldValue(fields, 'coverImageUrl'),
        seo: {
          metaTitle: readFieldValue(fields, 'seo.metaTitle'),
          metaDescription: readFieldValue(fields, 'seo.metaDescription'),
          ogImage: readFieldValue(fields, 'seo.ogImage'),
        },
        aeo: {
          summary: readFieldValue(fields, 'aeo.summary'),
          targetQuery: readFieldValue(fields, 'aeo.targetQuery'),
          keyTakeaways: buildArrayFromFlatFields(fields, 'aeo.keyTakeaways', 'point'),
        },
      }
    }

    return {
      title: readFieldValue(fields, 'title'),
      mediaOutlet: readFieldValue(fields, 'mediaOutlet'),
      format: readFieldValue(fields, 'format'),
      summary: readFieldValue(fields, 'summary'),
      articleUrl: readFieldValue(fields, 'articleUrl'),
      videoUrl: readFieldValue(fields, 'videoUrl'),
      coverImage: readFieldValue(fields, 'coverImage'),
      coverImageUrl: readFieldValue(fields, 'coverImageUrl'),
      seo: {
        metaTitle: readFieldValue(fields, 'seo.metaTitle'),
        metaDescription: readFieldValue(fields, 'seo.metaDescription'),
      },
      aeo: {
        summary: readFieldValue(fields, 'aeo.summary'),
        keyTakeaways: buildArrayFromFlatFields(fields, 'aeo.keyTakeaways', 'point'),
      },
    }
  })

  const audit = auditSeoAeoDocument(collection, docSnapshot)
  const seoColors = getStatusColors(audit.seo.status)
  const aeoColors = getStatusColors(audit.aeo.status)

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '12px',
        padding: '14px 16px',
        borderRadius: '12px',
        backgroundColor: '#f9f9f9',
        border: '1px solid #e5e7eb',
        marginBottom: '16px',
        fontFamily: 'Roboto, sans-serif',
      }}
    >
      {[
        { title: 'SEO Ready', result: audit.seo, colors: seoColors },
        { title: 'AEO Ready', result: audit.aeo, colors: aeoColors },
      ].map(({ title, result, colors }) => (
        <div
          key={title}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            padding: '12px 14px',
            border: '1px solid #e5e7eb',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              marginBottom: '6px',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f' }}>{title}</span>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: colors.bg,
                color: colors.text,
                border: `1px solid ${colors.border}`,
              }}
            >
              {result.label} · {result.score}%
            </span>
          </div>

          {result.passedItems.length > 0 ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px',
                marginBottom: result.missingItems.length > 0 ? '8px' : 0,
              }}
            >
              {result.passedItems.map((item) => (
                <span
                  key={item}
                  style={{
                    fontSize: '11px',
                    padding: '2px 7px',
                    borderRadius: '9999px',
                    backgroundColor: '#ecfdf5',
                    color: '#1f7a38',
                    border: '1px solid #bbf7d0',
                    fontWeight: 500,
                  }}
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          ) : null}

          {result.missingItems.length > 0 ? (
            <ul
              style={{
                margin: 0,
                paddingLeft: '16px',
                fontSize: '12px',
                color: '#4d4e4f',
                lineHeight: 1.5,
              }}
            >
              {result.missingItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: '12px', color: '#1f7a38', fontWeight: 500 }}>
              Todos los requisitos verificados están completos.
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export const PagesSeoAeoBanner: React.FC = () => <LiveAuditPanel collection="pages" />
export const BlogSeoAeoBanner: React.FC = () => <LiveAuditPanel collection="blog-posts" />
export const PressSeoAeoBanner: React.FC = () => <LiveAuditPanel collection="press-items" />
