import React from 'react'
import Link from 'next/link'
import type { ServerProps } from 'payload'
import { PendingApprovalsQueue, type PendingApprovalUser } from './PendingApprovalsQueue'
import { AdminGeminiIntegrationCard } from './AdminGeminiIntegrationCard'
import { AdminRolesCapabilitiesCard } from './AdminRolesCapabilitiesCard'

function formatSpanishDate(date: Date): string {
  const formatted = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return '—'
  try {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'America/Argentina/Buenos_Aires',
    }).format(new Date(iso))
  } catch {
    return '—'
  }
}

function getGreeting(date: Date): string {
  const hourStr = new Intl.DateTimeFormat('es-AR', {
    hour: 'numeric',
    hour12: false,
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(date)
  const hour = Number.parseInt(hourStr, 10)
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const STATUS_BADGE_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  activo: { bg: 'rgba(60, 172, 89, 0.14)', color: '#217a39', label: 'Activo' },
  pendiente: { bg: 'rgba(27, 135, 199, 0.14)', color: '#146293', label: 'Pendiente' },
  en_proceso: { bg: 'rgba(245, 158, 11, 0.16)', color: '#92400e', label: 'En proceso' },
  respondida: { bg: 'rgba(60, 172, 89, 0.14)', color: '#217a39', label: 'Respondida' },
  vencido: { bg: 'rgba(220, 38, 38, 0.12)', color: '#991b1b', label: 'Vencido' },
}

export const AdminDailyDashboard: React.FC<ServerProps> = async ({ payload, user }) => {
  const role = (user as any)?.role
  if (!user || !role || !['admin', 'editor'].includes(role)) {
    return null
  }

  const now = new Date()
  const sevenDaysAgoIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const userName =
    (user as any)?.firstName ||
    ((user as any)?.name ? String((user as any).name).split(' ')[0] : null) ||
    (user as any)?.email ||
    'Equipo Promovêre'

  // Consultas reales en tiempo real a PostgreSQL (resilientes: 0 o vacío si no hay datos)
  let totalAgents = 0
  let mayoristasCount = 0
  let minoristasCount = 0
  let recentAgents7d = 0
  let activeContractsCount = 0
  let pendingInquiriesCount = 0

  let latestContracts: any[] = []
  let latestInquiries: any[] = []
  let latestUsers: any[] = []
  let pendingApprovalUsers: PendingApprovalUser[] = []

  const safeCount = async (
    collection: 'users' | 'contracts' | 'inquiries',
    where?: Record<string, any>
  ): Promise<number> => {
    try {
      const res = await payload.count({
        collection: collection as any,
        where: where as any,
        overrideAccess: true,
      })
      return res?.totalDocs ?? 0
    } catch {
      return 0
    }
  }

  const safeFind = async (
    collection: 'users' | 'contracts' | 'inquiries',
    limit = 5,
    depth = 1
  ): Promise<any[]> => {
    try {
      const res = await payload.find({
        collection: collection as any,
        sort: '-createdAt',
        limit,
        depth,
        overrideAccess: true,
      })
      return res?.docs || []
    } catch {
      return []
    }
  }

  const [
    mayoristas,
    minoristas,
    new7d,
    activeContracts,
    pendingInquiries,
    contractsList,
    inquiriesList,
    usersList,
    pendingUsersRes,
  ] = await Promise.all([
    safeCount('users', { role: { equals: 'mayorista' } }),
    safeCount('users', { role: { equals: 'minorista' } }),
    safeCount('users', {
      and: [
        { createdAt: { greater_than_equal: sevenDaysAgoIso } },
        { role: { in: ['mayorista', 'minorista'] } },
      ],
    }),
    safeCount('contracts', { status: { equals: 'activo' } }),
    safeCount('inquiries', { status: { equals: 'pendiente' } }),
    safeFind('contracts', 5, 1),
    safeFind('inquiries', 5, 0),
    safeFind('users', 5, 0),
    payload
      .find({
        collection: 'users',
        where: { approvalStatus: { equals: 'pending' } } as any,
        sort: '-createdAt',
        limit: 20,
        depth: 0,
        overrideAccess: true,
      })
      .then((res) => res?.docs || [])
      .catch(() => []),
  ])

  mayoristasCount = mayoristas
  minoristasCount = minoristas
  totalAgents = mayoristasCount + minoristasCount
  recentAgents7d = new7d
  activeContractsCount = activeContracts
  pendingInquiriesCount = pendingInquiries
  latestContracts = contractsList
  latestInquiries = inquiriesList
  latestUsers = usersList.filter((u) => ['mayorista', 'minorista'].includes(u?.role))
  pendingApprovalUsers = (pendingUsersRes || []).map((u: any) => ({
    id: u.id,
    name: u.name,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    agencyName: u.agencyName,
    company: u.company,
    role: u.role,
    country: u.country,
    createdAt: u.createdAt,
  }))

  return (
    <section
      className="promovere-daily-dashboard"
      style={{
        marginBottom: '32px',
        fontFamily: "'Roboto', system-ui, -apple-system, sans-serif",
        color: '#4d4e4f',
      }}
    >
      {/* 1. Encabezado del día */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4d4e4f 0%, #3a3b3c 100%)',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '24px 28px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          borderLeft: '5px solid #3cac59',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)',
        }}
      >
        <div>
          <p
            style={{
              margin: '0 0 4px',
              fontSize: '12.5px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#a7e3b6',
              fontWeight: 600,
            }}
          >
            Centro de Mando Operativo — Promovêre CRM &amp; CMS
          </p>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '28px',
              lineHeight: 1.2,
              fontWeight: 700,
              color: '#ffffff',
            }}
          >
            {getGreeting(now)}, {userName}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '14px', color: 'rgba(255,255,255,0.82)' }}>
            {formatSpanishDate(now)}
          </p>
        </div>

        {/* Accesos rápidos en 1 clic */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link
            href="/admin/collections/users/create"
            style={{
              backgroundColor: '#3cac59',
              color: '#ffffff',
              padding: '9px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            + Nuevo Agente
          </Link>
          <Link
            href="/admin/collections/community-promotions/create"
            style={{
              backgroundColor: '#1b87c7',
              color: '#ffffff',
              padding: '9px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            + Cargar Promo / Evento
          </Link>
          <Link
            href="/admin/collections/email-templates"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              padding: '9px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Enviar Plantilla de Email
          </Link>
          <Link
            href="/admin/analytics"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              padding: '9px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Ver Analíticas
          </Link>
        </div>
      </div>

      {/* 2. KPIs del Negocio en tiempo real */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px solid #e5e7eb',
            borderTop: '4px solid #3cac59',
            borderRadius: '12px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
            Total de Agentes
          </div>
          <div
            style={{
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '34px',
              fontWeight: 700,
              color: '#4d4e4f',
              lineHeight: 1.15,
              margin: '6px 0',
            }}
          >
            {totalAgents}
          </div>
          <div style={{ fontSize: '12.5px', color: '#4d4e4f', display: 'flex', gap: '12px' }}>
            <span>
              <strong>{mayoristasCount}</strong> Mayoristas
            </span>
            <span>·</span>
            <span>
              <strong>{minoristasCount}</strong> Minoristas
            </span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px solid #e5e7eb',
            borderTop: '4px solid #1b87c7',
            borderRadius: '12px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
            Nuevos Registros (7 días)
          </div>
          <div
            style={{
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '34px',
              fontWeight: 700,
              color: '#4d4e4f',
              lineHeight: 1.15,
              margin: '6px 0',
            }}
          >
            {recentAgents7d}
          </div>
          <div style={{ fontSize: '12.5px', color: '#6b7280' }}>
            Altas recientes de Comunidad B2B
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px solid #e5e7eb',
            borderTop: '4px solid #3cac59',
            borderRadius: '12px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
            Contratos / Acuerdos Activos
          </div>
          <div
            style={{
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '34px',
              fontWeight: 700,
              color: '#4d4e4f',
              lineHeight: 1.15,
              margin: '6px 0',
            }}
          >
            {activeContractsCount}
          </div>
          <Link
            href="/admin/collections/contracts"
            style={{ fontSize: '12.5px', color: '#3cac59', fontWeight: 500, textDecoration: 'none' }}
          >
            Gestionar contratos →
          </Link>
        </div>

        <div
          style={{
            backgroundColor: '#f9f9f9',
            border: '1px solid #e5e7eb',
            borderTop: '4px solid #4d4e4f',
            borderRadius: '12px',
            padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>
            Consultas Pendientes
          </div>
          <div
            style={{
              fontFamily: "'Baloo Da 2', system-ui, sans-serif",
              fontSize: '34px',
              fontWeight: 700,
              color: '#4d4e4f',
              lineHeight: 1.15,
              margin: '6px 0',
            }}
          >
            {pendingInquiriesCount}
          </div>
          <Link
            href="/admin/collections/inquiries"
            style={{ fontSize: '12.5px', color: '#1b87c7', fontWeight: 500, textDecoration: 'none' }}
          >
            Ver bandeja comercial →
          </Link>
        </div>
      </div>

      {/* 2.5 Bandeja de Solicitudes de Registro Pendientes (Aprobar / Rechazar en 1 clic) */}
      <PendingApprovalsQueue initialUsers={pendingApprovalUsers} />

      {/* 3. Módulos operativos del día */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Últimos Contratos / Acuerdos */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "'Baloo Da 2', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              Últimos Contratos / Acuerdos
            </h2>
            <Link
              href="/admin/collections/contracts/create"
              style={{ fontSize: '12.5px', color: '#3cac59', fontWeight: 600, textDecoration: 'none' }}
            >
              + Nuevo
            </Link>
          </div>

          {latestContracts.length === 0 ? (
            <div
              style={{
                padding: '24px 16px',
                textAlign: 'center',
                backgroundColor: '#f9f9f9',
                borderRadius: '8px',
                fontSize: '13.5px',
                color: '#6b7280',
              }}
            >
              Aún no hay contratos o acuerdos cargados en el sistema.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {latestContracts.map((c: any) => {
                const agentObj = typeof c.agent === 'object' ? c.agent : null
                const agencyLabel =
                  agentObj?.agencyName || agentObj?.company || agentObj?.name || 'Agencia'
                const repObj = typeof c.representation === 'object' ? c.representation : null
                const brandLabel = c.brandName || repObj?.name || repObj?.title || 'Sin marca'
                const badge = STATUS_BADGE_STYLES[c.status] || STATUS_BADGE_STYLES.pendiente

                return (
                  <Link
                    key={String(c.id)}
                    href={`/admin/collections/contracts/${c.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#f9f9f9',
                      textDecoration: 'none',
                      color: '#4d4e4f',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{agencyLabel}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {brandLabel} · {formatShortDate(c.startDate || c.createdAt)}
                      </div>
                    </div>
                    <span
                      style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {badge.label}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Consultas / Registros recientes */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "'Baloo Da 2', system-ui, sans-serif",
                fontSize: '18px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              Consultas y Registros Recientes
            </h2>
            <Link
              href="/admin/collections/inquiries"
              style={{ fontSize: '12.5px', color: '#1b87c7', fontWeight: 600, textDecoration: 'none' }}
            >
              Ver todo
            </Link>
          </div>

          {latestInquiries.length === 0 && latestUsers.length === 0 ? (
            <div
              style={{
                padding: '24px 16px',
                textAlign: 'center',
                backgroundColor: '#f9f9f9',
                borderRadius: '8px',
                fontSize: '13.5px',
                color: '#6b7280',
              }}
            >
              No se registran consultas pendientes ni altas recientes de la comunidad.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {latestInquiries.map((inq: any) => {
                const badge = STATUS_BADGE_STYLES[inq.status] || STATUS_BADGE_STYLES.pendiente
                return (
                  <Link
                    key={`inq-${inq.id}`}
                    href={`/admin/collections/inquiries/${inq.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#f9f9f9',
                      textDecoration: 'none',
                      color: '#4d4e4f',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                        {inq.name} {inq.agencyName ? `· ${inq.agencyName}` : ''}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {inq.reason || inq.email} · {formatShortDate(inq.createdAt)}
                      </div>
                    </div>
                    <span
                      style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {badge.label}
                    </span>
                  </Link>
                )
              })}

              {latestInquiries.length < 5 &&
                latestUsers.slice(0, 5 - latestInquiries.length).map((u: any) => (
                  <Link
                    key={`usr-${u.id}`}
                    href={`/admin/collections/users/${u.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#f9f9f9',
                      textDecoration: 'none',
                      color: '#4d4e4f',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>
                        {u.name || u.email} {u.agencyName || u.company ? `· ${u.agencyName || u.company}` : ''}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        Registro {u.role} · {formatShortDate(u.createdAt)}
                      </div>
                    </div>
                    <span
                      style={{
                        backgroundColor: 'rgba(27, 135, 199, 0.12)',
                        color: '#1b87c7',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Nuevo agente
                    </span>
                  </Link>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Panel Técnico Project Manager / Admin: Integración Gemini IA + Roles y Capacidades */}
      {role === 'admin' ? (
        <div style={{ marginTop: '20px' }}>
          <AdminGeminiIntegrationCard />
          <AdminRolesCapabilitiesCard />
        </div>
      ) : null}
    </section>
  )
}

export default AdminDailyDashboard
