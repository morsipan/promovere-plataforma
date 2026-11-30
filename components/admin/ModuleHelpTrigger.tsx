'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getModuleDoc } from '@/data/modulesKnowledgeBase';

interface ModuleHelpTriggerProps {
  field?: {
    name?: string;
    admin?: {
      custom?: {
        moduleSlug?: string;
      };
    };
  };
}

export const ModuleHelpTrigger: React.FC<ModuleHelpTriggerProps> = ({ field }) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const slugFromCustom = field?.admin?.custom?.moduleSlug;
  const slugFromName = field?.name?.startsWith('moduleHelp_')
    ? field.name.replace(/^moduleHelp_/, '')
    : undefined;
  const moduleSlug = slugFromCustom || slugFromName || '';
  const doc = getModuleDoc(moduleSlug);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!doc) return null;

  const kbUrl = `/admin/knowledge-base?module=${encodeURIComponent(doc.slug)}`;

  return (
    <>
      <div
        suppressHydrationWarning
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          padding: '8px 12px',
          marginBottom: '14px',
          borderRadius: '10px',
          backgroundColor: 'rgba(27, 135, 199, 0.06)',
          border: '1px solid rgba(27, 135, 199, 0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '20px',
              height: '20px',
              borderRadius: '9999px',
              backgroundColor: '#1b87c7',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ?
          </span>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#4d4e4f',
            }}
          >
            {doc.name}
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#3cac59',
              backgroundColor: 'rgba(60, 172, 89, 0.12)',
              padding: '2px 8px',
              borderRadius: '9999px',
            }}
          >
            {doc.category}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          style={{
            background: 'none',
            border: 'none',
            padding: '4px 8px',
            borderRadius: '6px',
            color: '#1b87c7',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          ¿Por qué y cómo usar este módulo? · Guía y medidas
        </button>
      </div>

      {mounted && open
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Guía del módulo ${doc.name}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(3px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: '760px',
                  maxHeight: '88vh',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
                  border: '1px solid #e2e8f0',
                  color: '#4d4e4f',
                  fontFamily: 'var(--font-roboto, Roboto, sans-serif)',
                }}
              >
                {/* Header Modal */}
                <div
                  style={{
                    padding: '18px 22px',
                    background: 'linear-gradient(135deg, #4d4e4f 0%, #1b87c7 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        backgroundColor: 'rgba(255,255,255,0.18)',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        marginBottom: '6px',
                      }}
                    >
                      {doc.category} · Knowledge Base
                    </span>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: '20px',
                        fontWeight: 800,
                        lineHeight: 1.2,
                        color: '#ffffff',
                      }}
                    >
                      {doc.name}
                    </h2>
                    <p
                      style={{
                        margin: '6px 0 0',
                        fontSize: '13px',
                        color: 'rgba(249,249,249,0.9)',
                        lineHeight: 1.45,
                      }}
                    >
                      {doc.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Cerrar guía"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpen(false);
                    }}
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.18)',
                      border: 'none',
                      color: '#ffffff',
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      fontSize: '18px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Body scrollable */}
                <div
                  style={{
                    padding: '20px 22px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '18px',
                  }}
                >
                  {/* Por qué usarlo */}
                  <section
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      backgroundColor: '#f9f9f9',
                      borderLeft: '4px solid #3cac59',
                    }}
                  >
                    <h3
                      style={{
                        margin: '0 0 6px',
                        fontSize: '14px',
                        fontWeight: 800,
                        color: '#4d4e4f',
                      }}
                    >
                      ¿Por qué usarlo?
                    </h3>
                    <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55 }}>
                      {doc.whyToUse}
                    </p>
                  </section>

                  {/* Cómo ejecutarlo y modificarlo */}
                  <section>
                    <h3
                      style={{
                        margin: '0 0 8px',
                        fontSize: '14px',
                        fontWeight: 800,
                        color: '#1b87c7',
                      }}
                    >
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
                        lineHeight: 1.5,
                      }}
                    >
                      {doc.howToUse.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </section>

                  {/* Qué evitar */}
                  {doc.avoid.length > 0 && (
                    <section
                      style={{
                        padding: '12px 16px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.05)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                      }}
                    >
                      <h3
                        style={{
                          margin: '0 0 6px',
                          fontSize: '13px',
                          fontWeight: 800,
                          color: '#b91c1c',
                        }}
                      >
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
                        {doc.avoid.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Dimensiones y formatos */}
                  <section>
                    <h3
                      style={{
                        margin: '0 0 8px',
                        fontSize: '14px',
                        fontWeight: 800,
                        color: '#4d4e4f',
                      }}
                    >
                      Dimensiones y formatos recomendados por dispositivo
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontSize: '12px',
                        }}
                      >
                        <thead>
                          <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'left' }}>
                            <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>
                              Recurso
                            </th>
                            <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>
                              Desktop
                            </th>
                            <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>
                              Mobile / Responsive
                            </th>
                            <th style={{ padding: '8px 10px', borderBottom: '1px solid #cbd5e1' }}>
                              Formato / Peso
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {doc.mediaSpecs.map((spec, idx) => (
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
                                <div style={{ color: '#3cac59', fontWeight: 700 }}>
                                  {spec.maxWeight}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>

                {/* Footer Modal */}
                <div
                  style={{
                    padding: '12px 22px',
                    backgroundColor: '#f9f9f9',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <a
                    href={kbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#1b87c7',
                      textDecoration: 'underline',
                    }}
                  >
                    Abrir Knowledge Base completo en nueva pestaña →
                  </a>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpen(false);
                    }}
                    style={{
                      padding: '7px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#4d4e4f',
                      color: '#ffffff',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};

export default ModuleHelpTrigger;
