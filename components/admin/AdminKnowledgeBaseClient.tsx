'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  MODULES_KNOWLEDGE_BASE,
  MODULE_CATEGORIES,
  CMS_GENERAL_BEST_PRACTICES,
  MASTER_MEDIA_SPECS,
  type ModuleCategory,
} from '@/data/modulesKnowledgeBase';

export const AdminKnowledgeBaseClient: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'modules' | 'media' | 'manual'>('modules');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ModuleCategory>('Todos');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string>(MODULES_KNOWLEDGE_BASE[0].slug);

  // Soporta enlace directo desde el modal contextual (/admin/knowledge-base?module=hero)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mod = params.get('module');
    if (mod && MODULES_KNOWLEDGE_BASE.some((m) => m.slug === mod)) {
      setSelectedSlug(mod);
      setActiveTab('modules');
    }
  }, []);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MODULES_KNOWLEDGE_BASE.filter((m) => {
      if (selectedCategory !== 'Todos' && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.whyToUse.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  const activeModule = useMemo(() => {
    return (
      filteredModules.find((m) => m.slug === selectedSlug) ||
      filteredModules[0] ||
      MODULES_KNOWLEDGE_BASE[0]
    );
  }, [filteredModules, selectedSlug]);

  return (
    <div
      style={{
        padding: '24px 28px 48px',
        maxWidth: '1280px',
        margin: '0 auto',
        color: '#4d4e4f',
        fontFamily: 'var(--font-roboto, Roboto, sans-serif)',
      }}
    >
      {/* Cabecera */}
      <div
        style={{
          borderRadius: '18px',
          padding: '24px 28px',
          background: 'linear-gradient(135deg, #4d4e4f 0%, #1b87c7 68%, #3cac59 100%)',
          color: '#ffffff',
          marginBottom: '22px',
          boxShadow: '0 12px 30px rgba(27, 135, 199, 0.18)',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            backgroundColor: 'rgba(255,255,255,0.18)',
            padding: '4px 12px',
            borderRadius: '9999px',
            marginBottom: '10px',
          }}
        >
          Soporte Interno · Solo Admin & Editor
        </div>
        <h1
          style={{
            margin: '0 0 6px',
            fontSize: '28px',
            fontWeight: 900,
            color: '#ffffff',
            lineHeight: 1.15,
          }}
        >
          Knowledge Base — Promovêre CMS
        </h1>
        <p style={{ margin: 0, fontSize: '14px', color: 'rgba(249,249,249,0.92)', maxWidth: '760px' }}>
          Guía operativa de los {MODULES_KNOWLEDGE_BASE.length} bloques y módulos de la plataforma,
          estándares de branding, medidas recomendadas de imágenes y videos por dispositivo, y
          buenas prácticas de edición con Live Preview.
        </p>
      </div>

      {/* Pestañas Principales */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
        {[
          { id: 'modules' as const, label: `Guía por Módulo (${MODULES_KNOWLEDGE_BASE.length})` },
          { id: 'media' as const, label: 'Tabla Maestra de Medidas y Videos' },
          { id: 'manual' as const, label: 'Manual y Buenas Prácticas' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                border: isActive ? '1px solid #1b87c7' : '1px solid #cbd5e1',
                backgroundColor: isActive ? '#1b87c7' : '#ffffff',
                color: isActive ? '#ffffff' : '#4d4e4f',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: GUÍA POR MÓDULO */}
      {activeTab === 'modules' && (
        <div>
          {/* Buscador y Filtros */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '18px',
              padding: '14px 16px',
              backgroundColor: '#f9f9f9',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
            }}
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar módulo por nombre, uso o slug (ej. hero, video, carrete, prensa)..."
              style={{
                flex: '1 1 260px',
                padding: '9px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                fontSize: '13px',
                color: '#4d4e4f',
              }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(['Todos', ...MODULE_CATEGORIES] as const).map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '9999px',
                      border: isSelected ? '1px solid #3cac59' : '1px solid #cbd5e1',
                      backgroundColor: isSelected ? '#3cac59' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#4d4e4f',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(250px, 320px) 1fr',
              gap: '18px',
              alignItems: 'start',
            }}
          >
            {/* Lista lateral de módulos */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                maxHeight: '680px',
                overflowY: 'auto',
                paddingRight: '4px',
              }}
            >
              {filteredModules.map((mod) => {
                const isSelected = activeModule?.slug === mod.slug;
                return (
                  <button
                    key={mod.slug}
                    type="button"
                    onClick={() => setSelectedSlug(mod.slug)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: isSelected ? '2px solid #1b87c7' : '1px solid #e2e8f0',
                      backgroundColor: isSelected ? 'rgba(27, 135, 199, 0.08)' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: isSelected ? '#1b87c7' : '#4d4e4f',
                        marginBottom: '2px',
                      }}
                    >
                      {mod.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{mod.category}</div>
                  </button>
                );
              })}
              {filteredModules.length === 0 && (
                <div style={{ padding: '16px', fontSize: '13px', color: '#64748b' }}>
                  No encontramos módulos con ese filtro.
                </div>
              )}
            </div>

            {/* Ficha detallada del módulo activo */}
            {activeModule && (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '22px 24px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#3cac59',
                      backgroundColor: 'rgba(60, 172, 89, 0.12)',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      marginBottom: '8px',
                    }}
                  >
                    {activeModule.category} · slug: {activeModule.slug}
                  </span>
                  <h2 style={{ margin: '0 0 6px', fontSize: '22px', fontWeight: 800 }}>
                    {activeModule.name}
                  </h2>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b', lineHeight: 1.55 }}>
                    {activeModule.summary}
                  </p>
                </div>

                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: '#f9f9f9',
                    borderLeft: '4px solid #3cac59',
                  }}
                >
                  <h3 style={{ margin: '0 0 6px', fontSize: '14px', fontWeight: 800 }}>
                    ¿Por qué usarlo?
                  </h3>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55 }}>
                    {activeModule.whyToUse}
                  </p>
                </div>

                <div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 800, color: '#1b87c7' }}>
                    Cómo ejecutarlo y modificarlo
                  </h3>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      fontSize: '13px',
                      lineHeight: 1.55,
                    }}
                  >
                    {activeModule.howToUse.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                {activeModule.avoid.length > 0 && (
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                    }}
                  >
                    <h3 style={{ margin: '0 0 6px', fontSize: '13px', fontWeight: 800, color: '#b91c1c' }}>
                      Qué evitar
                    </h3>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        fontSize: '12.5px',
                        lineHeight: 1.5,
                      }}
                    >
                      {activeModule.avoid.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 800 }}>
                    Dimensiones y formatos por dispositivo
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'left' }}>
                          <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>Recurso</th>
                          <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>Desktop</th>
                          <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>Mobile / Responsive</th>
                          <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>Formato y Peso</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeModule.mediaSpecs.map((spec, idx) => (
                          <tr
                            key={idx}
                            style={{
                              borderBottom: '1px solid #e2e8f0',
                              backgroundColor: idx % 2 === 1 ? '#f9f9f9' : '#ffffff',
                            }}
                          >
                            <td style={{ padding: '8px 10px', fontWeight: 700 }}>
                              {spec.slot}
                              {spec.notes ? (
                                <div style={{ fontWeight: 400, color: '#64748b', marginTop: '2px' }}>
                                  {spec.notes}
                                </div>
                              ) : null}
                            </td>
                            <td style={{ padding: '8px 10px' }}>{spec.desktop}</td>
                            <td style={{ padding: '8px 10px' }}>{spec.mobile}</td>
                            <td style={{ padding: '8px 10px' }}>
                              <strong>{spec.formats}</strong>
                              <div style={{ color: '#3cac59', fontWeight: 700 }}>{spec.maxWeight}</div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TABLA MAESTRA DE MEDIDAS */}
      {activeTab === 'media' && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '22px 24px',
          }}
        >
          <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 800 }}>
            Tabla Maestra de Dimensiones de Imágenes, Videos y Logos
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b' }}>
            Todos los activos deben subirse mediante <strong>Biblioteca multimedia</strong> para
            servirse de forma consistente desde <code>/api/media/file/[filename]</code>.
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Ubicación / Tipo</th>
                  <th style={{ padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Desktop</th>
                  <th style={{ padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Mobile / Responsive</th>
                  <th style={{ padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Formatos</th>
                  <th style={{ padding: '10px 12px', borderBottom: '1px solid #cbd5e1' }}>Peso Máximo</th>
                </tr>
              </thead>
              <tbody>
                {MASTER_MEDIA_SPECS.map((row, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: '1px solid #e2e8f0',
                      backgroundColor: idx % 2 === 1 ? '#f9f9f9' : '#ffffff',
                    }}
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 700 }}>
                      {row.slot}
                      {row.notes ? (
                        <div style={{ fontWeight: 400, fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {row.notes}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ padding: '10px 12px' }}>{row.desktop}</td>
                    <td style={{ padding: '10px 12px' }}>{row.mobile}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>{row.formats}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: '#3cac59' }}>
                      {row.maxWeight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANUAL Y BUENAS PRÁCTICAS */}
      {activeTab === 'manual' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '16px',
          }}
        >
          {CMS_GENERAL_BEST_PRACTICES.map((block, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '20px 22px',
                borderTop: `4px solid ${idx % 2 === 0 ? '#1b87c7' : '#3cac59'}`,
              }}
            >
              <h3 style={{ margin: '0 0 10px', fontSize: '16px', fontWeight: 800 }}>
                {block.title}
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '13px',
                  lineHeight: 1.55,
                }}
              >
                {block.points.map((pt, pIdx) => (
                  <li key={pIdx}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminKnowledgeBaseClient;
