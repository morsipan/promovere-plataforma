import React from 'react'
import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { BG_PRESETS, BG_PRESET_CATEGORIES } from '@/lib/bgPresets'
import { getMediaUrl } from '@/lib/media'

interface CustomBackgroundItem {
  id: string
  name: string
  category: string
  notes: string
  imageUrl: string
  filename: string
}

const CATEGORY_LABELS: Record<string, string> = {
  hero: 'Hero / Portada',
  section: 'Sección / Fondo general',
  banner: 'Banner / Franja',
  portal: 'Comunidad / Portal Trade',
  pattern: 'Textura / Patrón',
}

export const AdminBackgroundsRepositoryView: React.FC<AdminViewServerProps> = async ({
  initPageResult,
  params,
  searchParams,
}) => {
  const user = initPageResult?.req?.user as any
  const isStaff = Boolean(user?.role && ['admin', 'editor'].includes(user.role))
  const payload = initPageResult?.req?.payload

  let customBackgrounds: CustomBackgroundItem[] = []

  if (isStaff && payload) {
    try {
      const siteSettings = (await payload.findGlobal({
        slug: 'site-settings',
        depth: 1,
        overrideAccess: true,
      })) as any

      const rawList = Array.isArray(siteSettings?.backgroundRepository)
        ? siteSettings.backgroundRepository
        : []

      customBackgrounds = rawList
        .map((item: any, idx: number): CustomBackgroundItem | null => {
          const imageUrl = getMediaUrl(item?.image)
          if (!imageUrl) return null
          const rawCategory = typeof item?.category === 'string' ? item.category : 'section'
          return {
            id: String(item?.id || `custom-bg-${idx}`),
            name:
              (typeof item?.name === 'string' && item.name.trim()) ||
              (typeof item?.image?.alt === 'string' && item.image.alt.trim()) ||
              `Fondo corporativo #${idx + 1}`,
            category: CATEGORY_LABELS[rawCategory] || rawCategory,
            notes: typeof item?.notes === 'string' ? item.notes.trim() : '',
            imageUrl,
            filename:
              (typeof item?.image?.filename === 'string' && item.image.filename) ||
              imageUrl.split('/').pop() ||
              '',
          }
        })
        .filter((item: CustomBackgroundItem | null): item is CustomBackgroundItem => Boolean(item))
    } catch {
      customBackgrounds = []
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
            Solo usuarios con rol Administrador o Editor pueden acceder al Repositorio de fondos.
          </p>
        </div>
      ) : (
        <div
          style={{
            padding: '28px 32px 56px',
            maxWidth: '1320px',
            margin: '0 auto',
            fontFamily: "'Roboto', sans-serif",
            color: '#4d4e4f',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              marginBottom: '28px',
              paddingBottom: '20px',
              borderBottom: '1px solid #e5e7eb',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#1b87c7',
                  marginBottom: '6px',
                }}
              >
                Multimedia · Promovêre
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: '28px',
                  fontWeight: 700,
                  color: '#4d4e4f',
                  fontFamily: "'Baloo Da 2', sans-serif",
                  lineHeight: 1.15,
                }}
              >
                Repositorio de fondos
              </h1>
              <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#6b7280', maxWidth: '720px' }}>
                Catálogo visual de fondos corporativos disponibles para secciones, banners y portadas:
                fondos personalizados cargados por el equipo y los {BG_PRESETS.length} presets SVG
                oficiales del sistema.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Link
                href="/admin/collections/media"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: '#4d4e4f',
                  fontSize: '13px',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Ir a Biblioteca
              </Link>
              <Link
                href="/admin/globals/site-settings"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: '1px solid #1b87c7',
                  backgroundColor: '#1b87c7',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                + Gestionar fondos personalizados
              </Link>
            </div>
          </div>

          {/* KPI Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '14px',
              marginBottom: '32px',
            }}
          >
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px 18px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
                Fondos personalizados
              </div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#1b87c7',
                  marginTop: '4px',
                  fontFamily: "'Baloo Da 2', sans-serif",
                }}
              >
                {customBackgrounds.length}
              </div>
              <div style={{ fontSize: '11.5px', color: '#9ca3af', marginTop: '2px' }}>
                Cargados en Ajustes generales
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px 18px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
                Presets SVG oficiales
              </div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#3cac59',
                  marginTop: '4px',
                  fontFamily: "'Baloo Da 2', sans-serif",
                }}
              >
                {BG_PRESETS.length}
              </div>
              <div style={{ fontSize: '11.5px', color: '#9ca3af', marginTop: '2px' }}>
                Listos para usar en cualquier bloque
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px 18px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>
                Categorías SVG
              </div>
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#4d4e4f',
                  marginTop: '4px',
                  fontFamily: "'Baloo Da 2', sans-serif",
                }}
              >
                {BG_PRESET_CATEGORIES.length}
              </div>
              <div style={{ fontSize: '11.5px', color: '#9ca3af', marginTop: '2px' }}>
                {BG_PRESET_CATEGORIES.join(' · ')}
              </div>
            </div>
          </div>

          {/* Section 1: Fondos personalizados */}
          <section style={{ marginBottom: '40px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '14px',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: '19px',
                  fontWeight: 700,
                  color: '#4d4e4f',
                  fontFamily: "'Baloo Da 2', sans-serif",
                }}
              >
                Fondos personalizados ({customBackgrounds.length})
              </h2>
              <Link
                href="/admin/globals/site-settings"
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#1b87c7',
                  textDecoration: 'none',
                }}
              >
                Editar en Ajustes generales →
              </Link>
            </div>

            {customBackgrounds.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#f9f9f9',
                  border: '1px dashed #d1d5db',
                  borderRadius: '14px',
                  padding: '28px 24px',
                  textAlign: 'center',
                }}
              >
                <p style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 600, color: '#4d4e4f' }}>
                  Todavía no hay fondos personalizados cargados
                </p>
                <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#6b7280' }}>
                  Podés subir fondos corporativos (WebP, PNG, JPG o SVG) desde Ajustes generales →
                  Branding y Fondos.
                </p>
                <Link
                  href="/admin/globals/site-settings"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#1b87c7',
                    color: '#ffffff',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  Cargar primer fondo personalizado
                </Link>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '16px',
                }}
              >
                {customBackgrounds.map((bg) => (
                  <div
                    key={bg.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div
                      style={{
                        height: '148px',
                        backgroundColor: '#4d4e4f',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <img
                        src={bg.imageUrl}
                        alt={bg.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: '10px',
                          left: '10px',
                          backgroundColor: 'rgba(27, 135, 199, 0.92)',
                          color: '#ffffff',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        {bg.category}
                      </span>
                    </div>
                    <div style={{ padding: '12px 14px', flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#4d4e4f' }}>
                        {bg.name}
                      </div>
                      {bg.notes ? (
                        <p
                          style={{
                            margin: '4px 0 6px',
                            fontSize: '12px',
                            color: '#6b7280',
                            lineHeight: 1.4,
                          }}
                        >
                          {bg.notes}
                        </p>
                      ) : null}
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                          fontFamily: 'monospace',
                          wordBreak: 'break-all',
                        }}
                      >
                        {bg.filename}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: Presets SVG oficiales */}
          <section>
            <h2
              style={{
                margin: '0 0 18px',
                fontSize: '19px',
                fontWeight: 700,
                color: '#4d4e4f',
                fontFamily: "'Baloo Da 2', sans-serif",
              }}
            >
              Presets SVG oficiales de Promovêre ({BG_PRESETS.length})
            </h2>

            {BG_PRESET_CATEGORIES.map((category) => {
              const items = BG_PRESETS.filter((preset) => preset.category === category)
              if (items.length === 0) return null

              return (
                <div key={category} style={{ marginBottom: '28px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: '14.5px',
                        fontWeight: 700,
                        color: '#4d4e4f',
                      }}
                    >
                      {category}
                    </h3>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: '#f3f4f6',
                        color: '#6b7280',
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {items.length}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                      gap: '14px',
                    }}
                  >
                    {items.map((preset) => (
                      <div
                        key={preset.id}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '124px',
                            backgroundColor: '#4d4e4f',
                            position: 'relative',
                            overflow: 'hidden',
                          }}
                        >
                          <img
                            src={preset.src}
                            alt={preset.label}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        </div>
                        <div style={{ padding: '10px 12px' }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#4d4e4f' }}>
                            {preset.label}
                          </div>
                          <div
                            style={{
                              marginTop: '3px',
                              fontSize: '11px',
                              color: '#6b7280',
                              fontFamily: 'monospace',
                            }}
                          >
                            ID: {preset.id}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </section>
        </div>
      )}
    </DefaultTemplate>
  )
}
