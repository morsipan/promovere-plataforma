'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Shield,
  Users,
} from 'lucide-react'
import {
  CAPABILITY_DEFINITIONS,
  DEFAULT_ROLE_CAPABILITIES,
  ROLE_DEFINITIONS,
  getLockedCapabilityValue,
  type CapabilityKey,
  type RoleCapabilitiesMatrix,
  type RoleKey,
} from '@/lib/roleCapabilities'

interface ManagedUserRow {
  id: string | number
  name: string
  email: string
  role: RoleKey
  agencyName: string
  approvalStatus: string
  isProtectedPm: boolean
}

export const AdminRolesCapabilitiesCard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'capabilities' | 'users'>('capabilities')
  const [matrix, setMatrix] = useState<RoleCapabilitiesMatrix>(DEFAULT_ROLE_CAPABILITIES)
  const [users, setUsers] = useState<ManagedUserRow[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | number | null>(null)
  const [updatedByEmail, setUpdatedByEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [savingCaps, setSavingCaps] = useState<boolean>(false)
  const [savingUserId, setSavingUserId] = useState<string | number | null>(null)
  const [pendingRoleByUser, setPendingRoleByUser] = useState<Record<string, RoleKey>>({})
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/roles-capabilities', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudo cargar Roles y Capacidades.')
      }
      setMatrix(json.matrix || DEFAULT_ROLE_CAPABILITIES)
      setUsers(Array.isArray(json.users) ? json.users : [])
      setCurrentUserId(json.currentUserId ?? null)
      setUpdatedByEmail(json.updatedByEmail ?? null)
      setPendingRoleByUser({})
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'Error al cargar la configuración de roles y capacidades.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const toggleCapability = (role: RoleKey, cap: CapabilityKey) => {
    if (getLockedCapabilityValue(role, cap) !== null) return
    setMatrix((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [cap]: !prev[role][cap],
      },
    }))
    setFeedback(null)
  }

  const handleResetDefaults = () => {
    setMatrix(DEFAULT_ROLE_CAPABILITIES)
    setFeedback({
      type: 'ok',
      text: 'Valores por defecto cargados en borrador. Hacé clic en "Guardar capacidades" para persistirlos.',
    })
  }

  const handleSaveCapabilities = async () => {
    setSavingCaps(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/roles-capabilities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'updateCapabilities',
          matrix,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudieron guardar las capacidades.')
      }
      setMatrix(json.matrix)
      setUpdatedByEmail(json.updatedByEmail ?? null)
      setFeedback({
        type: 'ok',
        text: 'Matriz de capacidades guardada en base de datos y aplicada al sistema.',
      })
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'Error al guardar las capacidades por rol.',
      })
    } finally {
      setSavingCaps(false)
    }
  }

  const handleApplyUserRole = async (u: ManagedUserRow) => {
    const key = String(u.id)
    const nextRole = pendingRoleByUser[key] || u.role
    if (nextRole === u.role) return

    setSavingUserId(u.id)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/roles-capabilities', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'updateUserRole',
          userId: u.id,
          role: nextRole,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudo actualizar el rol del usuario.')
      }

      setUsers((prev) =>
        prev.map((row) => (String(row.id) === key ? { ...row, role: nextRole } : row)),
      )
      setPendingRoleByUser((prev) => {
        const copy = { ...prev }
        delete copy[key]
        return copy
      })
      setFeedback({
        type: 'ok',
        text: `Rol de ${u.name} (${u.email}) actualizado a "${nextRole}" y guardado en base de datos.`,
      })
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'Error al modificar el rol del usuario.',
      })
    } finally {
      setSavingUserId(null)
    }
  }

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.agencyName.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    )
  }, [users, searchQuery])

  return (
    <section
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '18px',
        border: '1px solid #e5e7eb',
        borderTop: '4px solid #1b87c7',
        padding: '22px 24px',
        marginBottom: '22px',
        fontFamily: 'Roboto, sans-serif',
        color: '#4d4e4f',
        boxShadow: '0 2px 10px rgba(77, 78, 79, 0.04)',
      }}
    >
      {/* Encabezado */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: '#eff6ff',
              border: '1px solid #1b87c733',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Shield size={18} color="#1b87c7" />
          </div>
          <div>
            <h2
              style={{
                fontFamily: '"Baloo Da 2", sans-serif',
                fontSize: '20px',
                fontWeight: 800,
                color: '#4d4e4f',
                margin: 0,
                lineHeight: 1.15,
              }}
            >
              Roles y Capacidades del Sistema
            </h2>
            <p
              style={{
                fontSize: '12.5px',
                color: '#4d4e4f',
                opacity: 0.78,
                margin: '2px 0 0 0',
              }}
            >
              Administrá permisos granulares por tipo de usuario y asigná roles de forma segura (exclusivo Project Manager / Admin)
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('capabilities')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 13px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: activeTab === 'capabilities' ? '#1b87c7' : '#f9f9f9',
              color: activeTab === 'capabilities' ? '#ffffff' : '#4d4e4f',
              border: `1px solid ${activeTab === 'capabilities' ? '#1b87c7' : '#d1d5db'}`,
            }}
          >
            <Shield size={13} />
            <span>Matriz de Capacidades</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('users')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 13px',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: activeTab === 'users' ? '#1b87c7' : '#f9f9f9',
              color: activeTab === 'users' ? '#ffffff' : '#4d4e4f',
              border: `1px solid ${activeTab === 'users' ? '#1b87c7' : '#d1d5db'}`,
            }}
          >
            <Users size={13} />
            <span>Roles de Usuarios ({users.length})</span>
          </button>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            title="Recargar datos"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 10px',
              borderRadius: '9999px',
              backgroundColor: '#f9f9f9',
              border: '1px solid #d1d5db',
              color: '#4d4e4f',
              fontSize: '12px',
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          style={{
            marginBottom: '14px',
            padding: '9px 13px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 600,
            backgroundColor: feedback.type === 'ok' ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${feedback.type === 'ok' ? '#3cac59' : '#ef4444'}`,
            color: feedback.type === 'ok' ? '#1f7a38' : '#b91c1c',
          }}
        >
          {feedback.text}
        </div>
      ) : null}

      {activeTab === 'capabilities' ? (
        <div>
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'separate',
                borderSpacing: '0 6px',
                minWidth: '680px',
              }}
            >
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: 'left',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: '#4d4e4f',
                      opacity: 0.75,
                      padding: '6px 10px',
                    }}
                  >
                    Capacidad / Módulo
                  </th>
                  {ROLE_DEFINITIONS.map((roleDef) => (
                    <th
                      key={roleDef.key}
                      style={{
                        textAlign: 'center',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '6px 8px',
                        color: roleDef.accent,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          backgroundColor: roleDef.bg,
                          border: `1px solid ${roleDef.accent}33`,
                        }}
                      >
                        {roleDef.shortLabel}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CAPABILITY_DEFINITIONS.map((capDef) => (
                  <tr
                    key={capDef.key}
                    style={{
                      backgroundColor: '#f9f9f9',
                    }}
                  >
                    <td
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px 0 0 10px',
                        borderTop: '1px solid #e5e7eb',
                        borderBottom: '1px solid #e5e7eb',
                        borderLeft: '1px solid #e5e7eb',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f' }}>
                        {capDef.label}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#4d4e4f', opacity: 0.75 }}>
                        {capDef.description}
                      </div>
                    </td>
                    {ROLE_DEFINITIONS.map((roleDef, idx) => {
                      const lockedVal = getLockedCapabilityValue(roleDef.key, capDef.key)
                      const isLocked = lockedVal !== null
                      const isEnabled = isLocked
                        ? lockedVal
                        : Boolean(matrix[roleDef.key]?.[capDef.key])
                      const isLastCol = idx === ROLE_DEFINITIONS.length - 1

                      return (
                        <td
                          key={`${roleDef.key}-${capDef.key}`}
                          style={{
                            textAlign: 'center',
                            padding: '10px 8px',
                            borderTop: '1px solid #e5e7eb',
                            borderBottom: '1px solid #e5e7eb',
                            ...(isLastCol
                              ? {
                                  borderRight: '1px solid #e5e7eb',
                                  borderRadius: '0 10px 10px 0',
                                }
                              : {}),
                          }}
                        >
                          {isLocked ? (
                            <span
                              title={
                                isEnabled
                                  ? 'Permiso estructural fijo (protegido)'
                                  : 'Restricción estructural fija por seguridad'
                              }
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 9px',
                                borderRadius: '9999px',
                                fontSize: '11px',
                                fontWeight: 700,
                                backgroundColor: isEnabled ? '#ecfdf5' : '#f3f4f6',
                                color: isEnabled ? '#1f7a38' : '#6b7280',
                                border: `1px solid ${isEnabled ? '#3cac5944' : '#d1d5db'}`,
                                opacity: 0.85,
                              }}
                            >
                              <Lock size={11} />
                              <span>{isEnabled ? 'Siempre' : 'Bloqueado'}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleCapability(roleDef.key, capDef.key)}
                              disabled={loading || savingCaps}
                              aria-pressed={isEnabled}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '4px 11px',
                                borderRadius: '9999px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                backgroundColor: isEnabled ? '#3cac59' : '#ffffff',
                                color: isEnabled ? '#ffffff' : '#4d4e4f',
                                border: `1px solid ${isEnabled ? '#3cac59' : '#cbd5e1'}`,
                                transition: 'all 0.15s ease',
                              }}
                            >
                              {isEnabled ? <CheckCircle2 size={12} /> : null}
                              <span>{isEnabled ? 'Activo' : 'Inactivo'}</span>
                            </button>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginTop: '14px',
              paddingTop: '12px',
              borderTop: '1px solid #e5e7eb',
            }}
          >
            <div style={{ fontSize: '11.5px', color: '#4d4e4f', opacity: 0.78 }}>
              Reglas protegidas: <strong>minorista</strong> nunca accede a <em>Mis Contratos</em> ni
              a <code>/admin</code>; <strong>admin</strong> conserva control total.
              {updatedByEmail ? ` · Último cambio por ${updatedByEmail}.` : ''}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={loading || savingCaps}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 12px',
                  borderRadius: '9999px',
                  backgroundColor: '#f9f9f9',
                  border: '1px solid #d1d5db',
                  color: '#4d4e4f',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>Restablecer defaults</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSaveCapabilities()}
                disabled={loading || savingCaps}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  backgroundColor: '#3cac59',
                  border: '1px solid #3cac59',
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: savingCaps ? 'wait' : 'pointer',
                  opacity: savingCaps ? 0.75 : 1,
                }}
              >
                <Save size={14} />
                <span>{savingCaps ? 'Guardando...' : 'Guardar capacidades'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Buscador de usuarios */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
              <Search
                size={14}
                color="#6b7280"
                style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, correo, agencia o rol..."
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12.5px',
                  color: '#4d4e4f',
                  backgroundColor: '#f9f9f9',
                }}
              />
            </div>

            <Link
              href="/admin/collections/users"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1b87c7',
                textDecoration: 'none',
              }}
            >
              <span>Ver colección completa de Usuarios</span>
              <ExternalLink size={12} />
            </Link>
          </div>

          {/* Listado editable de roles de usuarios */}
          <div style={{ overflowX: 'auto', maxHeight: '380px', overflowY: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'separate',
                borderSpacing: '0 6px',
                minWidth: '640px',
              }}
            >
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', fontSize: '11.5px', padding: '4px 10px', opacity: 0.75 }}>
                    Usuario / Agencia
                  </th>
                  <th style={{ textAlign: 'left', fontSize: '11.5px', padding: '4px 10px', opacity: 0.75 }}>
                    Correo
                  </th>
                  <th style={{ textAlign: 'left', fontSize: '11.5px', padding: '4px 10px', opacity: 0.75 }}>
                    Rol asignado
                  </th>
                  <th style={{ textAlign: 'right', fontSize: '11.5px', padding: '4px 10px', opacity: 0.75 }}>
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const key = String(u.id)
                  const draftRole = pendingRoleByUser[key] || u.role
                  const isDirty = draftRole !== u.role
                  const isSelf = currentUserId !== null && String(currentUserId) === key
                  const isLockedAccount = u.isProtectedPm || isSelf
                  const isSavingThis = savingUserId !== null && String(savingUserId) === key

                  return (
                    <tr key={key} style={{ backgroundColor: '#f9f9f9' }}>
                      <td
                        style={{
                          padding: '9px 10px',
                          borderRadius: '8px 0 0 8px',
                          borderTop: '1px solid #e5e7eb',
                          borderBottom: '1px solid #e5e7eb',
                          borderLeft: '1px solid #e5e7eb',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '13px', color: '#4d4e4f' }}>
                          {u.name}
                        </div>
                        {u.agencyName ? (
                          <div style={{ fontSize: '11.5px', opacity: 0.72 }}>{u.agencyName}</div>
                        ) : null}
                      </td>
                      <td
                        style={{
                          padding: '9px 10px',
                          fontSize: '12px',
                          borderTop: '1px solid #e5e7eb',
                          borderBottom: '1px solid #e5e7eb',
                        }}
                      >
                        {u.email}
                      </td>
                      <td
                        style={{
                          padding: '9px 10px',
                          borderTop: '1px solid #e5e7eb',
                          borderBottom: '1px solid #e5e7eb',
                        }}
                      >
                        {isLockedAccount ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '4px 10px',
                              borderRadius: '9999px',
                              backgroundColor: '#eff6ff',
                              border: '1px solid #1b87c744',
                              color: '#1b87c7',
                              fontSize: '11.5px',
                              fontWeight: 700,
                            }}
                          >
                            <Lock size={11} />
                            <span>
                              Administrador {u.isProtectedPm ? '(PM Protegido)' : '(Tu sesión)'}
                            </span>
                          </span>
                        ) : (
                          <select
                            aria-label={`Rol para ${u.email}`}
                            value={draftRole}
                            onChange={(e) =>
                              setPendingRoleByUser((prev) => ({
                                ...prev,
                                [key]: e.target.value as RoleKey,
                              }))
                            }
                            disabled={isSavingThis}
                            style={{
                              padding: '5px 8px',
                              borderRadius: '7px',
                              border: `1px solid ${isDirty ? '#1b87c7' : '#cbd5e1'}`,
                              backgroundColor: '#ffffff',
                              color: '#4d4e4f',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            <option value="admin">Administrador (admin)</option>
                            <option value="editor">Editor (editor)</option>
                            <option value="mayorista">Mayorista (mayorista)</option>
                            <option value="minorista">Minorista (minorista)</option>
                          </select>
                        )}
                      </td>
                      <td
                        style={{
                          padding: '9px 10px',
                          textAlign: 'right',
                          borderRadius: '0 8px 8px 0',
                          borderTop: '1px solid #e5e7eb',
                          borderBottom: '1px solid #e5e7eb',
                          borderRight: '1px solid #e5e7eb',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {!isLockedAccount && isDirty ? (
                          <button
                            type="button"
                            onClick={() => void handleApplyUserRole(u)}
                            disabled={isSavingThis}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '5px 11px',
                              borderRadius: '9999px',
                              backgroundColor: '#3cac59',
                              border: '1px solid #3cac59',
                              color: '#ffffff',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              cursor: isSavingThis ? 'wait' : 'pointer',
                              marginRight: '8px',
                            }}
                          >
                            <Save size={12} />
                            <span>{isSavingThis ? 'Guardando...' : 'Aplicar rol'}</span>
                          </button>
                        ) : null}

                        <Link
                          href={`/admin/collections/users/${u.id}`}
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 600,
                            color: '#1b87c7',
                            textDecoration: 'none',
                          }}
                        >
                          Ficha →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminRolesCapabilitiesCard
