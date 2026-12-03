import React from 'react'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { AdminAiMediaClient, type AiMediaRecord } from './AdminAiMediaClient'

export const AdminAiMediaView: React.FC<AdminViewServerProps> = async ({
  initPageResult,
  params,
  searchParams,
}) => {
  const user = initPageResult?.req?.user as any
  const isStaff = Boolean(user?.role && ['admin', 'editor'].includes(user.role))
  const payload = initPageResult?.req?.payload

  let records: AiMediaRecord[] = []

  if (isStaff && payload) {
    try {
      const res = await payload.find({
        collection: 'ai-generations',
        depth: 1,
        sort: '-createdAt',
        limit: 200,
        overrideAccess: true,
      })

      const docs = Array.isArray(res?.docs) ? res.docs : []
      records = docs.map((doc: any): AiMediaRecord => {
        const relUser = doc?.user && typeof doc.user === 'object' ? doc.user : null
        const userId = relUser?.id != null ? String(relUser.id) : doc?.user != null ? String(doc.user) : 'sin-usuario'
        const firstName = typeof relUser?.firstName === 'string' ? relUser.firstName.trim() : ''
        const lastName = typeof relUser?.lastName === 'string' ? relUser.lastName.trim() : ''
        const fullName =
          (typeof relUser?.name === 'string' && relUser.name.trim()) ||
          [firstName, lastName].filter(Boolean).join(' ') ||
          (typeof relUser?.email === 'string' && relUser.email.trim()) ||
          `Usuario #${userId}`

        return {
          id: String(doc.id),
          tool: doc?.tool === 'social_copy' ? 'social_copy' : 'itinerary',
          destination:
            (typeof doc?.destination === 'string' && doc.destination.trim()) || 'Sin título',
          travelMonth: typeof doc?.travelMonth === 'string' ? doc.travelMonth.trim() : '',
          travelProfile: typeof doc?.travelProfile === 'string' ? doc.travelProfile.trim() : '',
          hotelType: typeof doc?.hotelType === 'string' ? doc.hotelType.trim() : '',
          resultText: typeof doc?.resultText === 'string' ? doc.resultText : '',
          createdAt: typeof doc?.createdAt === 'string' ? doc.createdAt : '',
          user: {
            id: userId,
            name: fullName,
            email: typeof relUser?.email === 'string' ? relUser.email : '',
            agencyName: typeof relUser?.agencyName === 'string' ? relUser.agencyName.trim() : '',
            role: typeof relUser?.role === 'string' ? relUser.role : '',
          },
        }
      })
    } catch {
      records = []
    }
  }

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
      {!isStaff ? (
        <div
          style={{
            padding: '56px 24px',
            maxWidth: '560px',
            margin: '48px auto',
            textAlign: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e5e7eb',
          }}
        >
          <h2 style={{ margin: '0 0 8px', color: '#4d4e4f', fontSize: '20px', fontWeight: 700 }}>
            Acceso restringido
          </h2>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            Solo usuarios con rol Administrador o Editor pueden acceder a Medios generados por IA.
          </p>
        </div>
      ) : (
        <AdminAiMediaClient records={records} />
      )}
    </DefaultTemplate>
  )
}
