import React from 'react'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { AdminProgressReportClient, type ProgressLiveCounts } from './AdminProgressReportClient'
import {
  EMPTY_PROGRESS_OVERRIDES,
  getProgressReportOverrides,
  type ProgressReportOverrides,
} from '@/lib/progressReportStore'

export const AdminProgressReportView: React.FC<AdminViewServerProps> = async ({
  initPageResult,
  params,
  searchParams,
}) => {
  const user = initPageResult?.req?.user as any
  const isAdmin = user?.role === 'admin'
  const payload = initPageResult?.req?.payload

  let liveCounts: ProgressLiveCounts = {
    pages: 0,
    blogPosts: 0,
    pressItems: 0,
    representations: 0,
    users: 0,
    polls: 0,
  }

  let initialOverrides: ProgressReportOverrides = { ...EMPTY_PROGRESS_OVERRIDES }

  // Protección estricta: solo consultamos métricas reales y overrides si el usuario autenticado es `admin`
  if (isAdmin && payload) {
    try {
      const [pagesRes, blogRes, pressRes, repsRes, usersRes, pollsRes, loadedOverrides] =
        await Promise.all([
          payload.count({ collection: 'pages' }).catch(() => ({ totalDocs: 0 })),
          payload.count({ collection: 'blog-posts' }).catch(() => ({ totalDocs: 0 })),
          payload.count({ collection: 'press-items' }).catch(() => ({ totalDocs: 0 })),
          payload.count({ collection: 'representations' }).catch(() => ({ totalDocs: 0 })),
          payload.count({ collection: 'users' }).catch(() => ({ totalDocs: 0 })),
          payload.count({ collection: 'community-polls' }).catch(() => ({ totalDocs: 0 })),
          getProgressReportOverrides().catch(() => ({ ...EMPTY_PROGRESS_OVERRIDES })),
        ])

      liveCounts = {
        pages: pagesRes?.totalDocs ?? 0,
        blogPosts: blogRes?.totalDocs ?? 0,
        pressItems: pressRes?.totalDocs ?? 0,
        representations: repsRes?.totalDocs ?? 0,
        users: usersRes?.totalDocs ?? 0,
        polls: pollsRes?.totalDocs ?? 0,
      }
      initialOverrides = loadedOverrides
    } catch {
      // Fallback seguro en 0 sin romper la vista
    }
  }

  const adminDisplayName =
    (typeof user?.name === 'string' && user.name.trim()) ||
    (typeof user?.firstName === 'string' && user.firstName.trim()) ||
    'Lucas'

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={initPageResult.req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={initPageResult.req.user || undefined}
      visibleEntities={initPageResult.visibleEntities}
    >
      {isAdmin ? (
        <AdminProgressReportClient
          adminName={adminDisplayName}
          liveCounts={liveCounts}
          initialOverrides={initialOverrides}
        />
      ) : (
        <div
          style={{
            padding: '56px 24px',
            maxWidth: '560px',
            margin: '48px auto',
            textAlign: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
            fontFamily: 'Roboto, sans-serif',
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '9999px',
              backgroundColor: '#f9f9f9',
              border: '1px solid #e5e7eb',
              color: '#4d4e4f',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '12px',
            }}
          >
            Acceso Exclusivo Administrador
          </div>
          <h1
            style={{
              fontFamily: '"Baloo Da 2", sans-serif',
              fontSize: '24px',
              fontWeight: 800,
              color: '#4d4e4f',
              margin: '0 0 8px 0',
            }}
          >
            Acceso restringido
          </h1>
          <p
            style={{
              fontSize: '14px',
              color: '#4d4e4f',
              opacity: 0.78,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            El Reporte de Progreso del Proyecto es una vista ejecutiva disponible únicamente
            para usuarios con rol <strong>admin</strong>.
          </p>
        </div>
      )}
    </DefaultTemplate>
  )
}

export default AdminProgressReportView
