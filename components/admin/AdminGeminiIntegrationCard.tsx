'use client'

import React, { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  KeyRound,
  RefreshCw,
  Save,
  Sparkles,
  Zap,
} from 'lucide-react'

interface AiStatusPayload {
  ok: boolean
  apiKeyConfigured: boolean
  apiKeyMasked: string | null
  activeGeminiModel: string
  customGeminiModel: string
  envGeminiModel: string | null
  effectiveModel: string
  effectiveSource: 'panel_custom' | 'panel_select' | 'env' | 'fallback'
  updatedAt: string | null
}

const MODEL_OPTIONS = [
  {
    value: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite — Rápido y económico (Recomendado)',
    speed: 'Máxima velocidad · Consumo mínimo',
    description:
      'Modelo vigente recomendado por Google AI Studio: alta estabilidad, respuestas rápidas y mínimo consumo de tokens para Itinerarios y Copies IA.',
  },
  {
    value: 'gemini-3.5-flash',
    label: 'Gemini 3.5 Flash — Balanceado (Alta calidad)',
    speed: 'Alta velocidad · Bajo consumo',
    description:
      'Excelente calidad comercial. Si experimenta alta demanda temporal, el servidor hace fallback automático a Flash-Lite.',
  },
  {
    value: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash — Avanzado',
    speed: 'Velocidad moderada · Mayor elaboración',
    description:
      'Mayor profundidad de redacción para propuestas complejas. Incluye fallback automático ante picos de demanda.',
  },
  {
    value: 'gemini-flash-lite-latest',
    label: 'Gemini Flash-Lite Latest — Alias siempre vigente',
    speed: 'Máxima velocidad · Actualización automática',
    description:
      'Apunta automáticamente a la última versión estable ligera publicada por Google AI.',
  },
] as const

const SOURCE_LABELS: Record<AiStatusPayload['effectiveSource'], string> = {
  panel_custom: 'Override manual del Panel PM',
  panel_select: 'Seleccionado en Panel PM',
  env: 'Variable de entorno GEMINI_MODEL',
  fallback: 'Fallback seguro por defecto',
}

export const AdminGeminiIntegrationCard: React.FC = () => {
  const [status, setStatus] = useState<AiStatusPayload | null>(null)
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.5-flash-lite')
  const [customModel, setCustomModel] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [testing, setTesting] = useState<boolean>(false)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const fetchStatus = useCallback(async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/ai-status', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudo consultar el estado de Gemini IA.')
      }
      setStatus(json as AiStatusPayload)
      setSelectedModel(json.activeGeminiModel || 'gemini-3.5-flash-lite')
      setCustomModel(json.customGeminiModel || '')
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'Error al verificar la conexión con Gemini IA.',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchStatus()
  }, [fetchStatus])

  const handleTestConnection = async () => {
    setTesting(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/ai-status', {
        method: 'POST',
        credentials: 'include',
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'La prueba de conexión con Gemini falló.')
      }
      const fallbackNote = json.usedFallback
        ? ` (con fallback automático desde ${json.requestedModel})`
        : ''
      setFeedback({
        type: 'ok',
        text: `Conexión exitosa con ${json.testedModel}${fallbackNote} en ${json.latencyMs} ms.`,
      })
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'No se pudo verificar la respuesta de Gemini IA.',
      })
    } finally {
      setTesting(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/ai-status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          activeGeminiModel: selectedModel,
          customGeminiModel: customModel.trim(),
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'No se pudo guardar el modelo seleccionado.')
      }
      setStatus(json as AiStatusPayload)
      setSelectedModel(json.activeGeminiModel || 'gemini-2.5-flash')
      setCustomModel(json.customGeminiModel || '')
      setFeedback({
        type: 'ok',
        text: `Modelo activo guardado correctamente (${json.effectiveModel}). Ya se aplica a las herramientas IA de Comunidad.`,
      })
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || 'Error al guardar la configuración de Gemini IA.',
      })
    } finally {
      setSaving(false)
    }
  }

  const currentOptionMeta =
    MODEL_OPTIONS.find((opt) => opt.value === selectedModel) || MODEL_OPTIONS[0]

  return (
    <section
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '18px',
        border: '1px solid #e5e7eb',
        borderTop: '4px solid #3cac59',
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
              backgroundColor: '#ecfdf5',
              border: '1px solid #3cac5944',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={18} color="#3cac59" />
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
              Integración Gemini IA
            </h2>
            <p
              style={{
                fontSize: '12.5px',
                color: '#4d4e4f',
                opacity: 0.78,
                margin: '2px 0 0 0',
              }}
            >
              Estado de conexión y selección de modelo activo para Itinerarios y Copies IA de Comunidad
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => void handleTestConnection()}
            disabled={loading || saving || testing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 13px',
              borderRadius: '9999px',
              backgroundColor: '#3cac59',
              border: '1px solid #3cac59',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              cursor: testing ? 'wait' : 'pointer',
              opacity: testing ? 0.75 : 1,
            }}
          >
            <Zap size={13} />
            <span>{testing ? 'Probando...' : 'Probar conexión'}</span>
          </button>

          <button
            type="button"
            onClick={() => void fetchStatus()}
            disabled={loading || saving || testing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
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
            <span>{loading ? 'Verificando...' : 'Verificar estado'}</span>
          </button>
        </div>
      </div>

      {/* Estado de GEMINI_API_KEY + Modelo efectivo */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        {/* Bloque 1: Estado de clave */}
        <div
          style={{
            backgroundColor: '#f9f9f9',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              <KeyRound size={14} color="#1b87c7" />
              Estado de GEMINI_API_KEY
            </span>

            {loading ? (
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: '#f3f4f6',
                  color: '#4d4e4f',
                }}
              >
                Consultando...
              </span>
            ) : status?.apiKeyConfigured ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #3cac59',
                  color: '#1f7a38',
                }}
              >
                <CheckCircle2 size={13} color="#3cac59" />
                Conectada {status.apiKeyMasked ? `(${status.apiKeyMasked})` : ''}
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  backgroundColor: '#fef2f2',
                  border: '1px solid #ef4444',
                  color: '#b91c1c',
                }}
              >
                <AlertTriangle size={13} color="#dc2626" />
                No configurada en entorno
              </span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: '#4d4e4f', opacity: 0.8 }}>
            {status?.apiKeyConfigured
              ? 'Clave detectada en el entorno seguro del servidor. Por seguridad nunca se expone el valor completo.'
              : 'Cargá GEMINI_API_KEY en las variables de entorno del servidor (Vercel / .env) para habilitar las herramientas IA.'}
          </p>
        </div>

        {/* Bloque 2: Modelo efectivo */}
        <div
          style={{
            backgroundColor: '#f9f9f9',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#4d4e4f',
              }}
            >
              <Cpu size={14} color="#1b87c7" />
              Modelo activo en producción
            </span>

            <span
              style={{
                padding: '3px 10px',
                borderRadius: '9999px',
                fontSize: '11.5px',
                fontWeight: 700,
                backgroundColor: '#eff6ff',
                border: '1px solid #1b87c744',
                color: '#1b87c7',
                fontFamily: 'monospace',
              }}
            >
              {status?.effectiveModel || selectedModel}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.5, color: '#4d4e4f', opacity: 0.8 }}>
            Origen actual:{' '}
            <strong>
              {status ? SOURCE_LABELS[status.effectiveSource] : 'Panel PM'}
            </strong>
            {status?.envGeminiModel ? ` · Entorno: ${status.envGeminiModel}` : ''}
          </p>
        </div>
      </div>

      {/* Formulario selector de modelo */}
      <form
        onSubmit={handleSave}
        style={{
          backgroundColor: '#f9f9f9',
          borderRadius: '14px',
          border: '1px solid #e5e7eb',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '14px',
            alignItems: 'start',
          }}
        >
          <div>
            <label
              htmlFor="pm-gemini-model-select"
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#4d4e4f',
                marginBottom: '6px',
              }}
            >
              Seleccionar GEMINI_MODEL activo
            </label>
            <select
              id="pm-gemini-model-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={loading || saving}
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#4d4e4f',
                fontSize: '13px',
                fontWeight: 600,
                fontFamily: 'Roboto, sans-serif',
              }}
            >
              {MODEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div
              style={{
                marginTop: '7px',
                padding: '8px 10px',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                fontSize: '12px',
                lineHeight: 1.45,
                color: '#4d4e4f',
              }}
            >
              <div style={{ fontWeight: 700, color: '#1b87c7', marginBottom: '2px' }}>
                {currentOptionMeta.speed}
              </div>
              <span style={{ opacity: 0.85 }}>{currentOptionMeta.description}</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="pm-gemini-custom-model"
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#4d4e4f',
                marginBottom: '6px',
              }}
            >
              Override manual de identificador (Opcional)
            </label>
            <input
              id="pm-gemini-custom-model"
              type="text"
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              disabled={loading || saving}
              placeholder="Dejar vacío para usar el selector (ej: gemini-3.5-flash-lite)"
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#4d4e4f',
                fontSize: '13px',
                fontFamily: 'Roboto, sans-serif',
              }}
            />
            <p
              style={{
                margin: '6px 0 0 0',
                fontSize: '11.5px',
                lineHeight: 1.45,
                color: '#4d4e4f',
                opacity: 0.78,
              }}
            >
              Permite probar un modelo nuevo a futuro sin editar código. Prioridad: Override manual →
              Selector PM → Variable <code>GEMINI_MODEL</code> → <code>gemini-3.5-flash-lite</code>.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            paddingTop: '6px',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '12px',
              color: '#146293',
              backgroundColor: '#eff6ff',
              border: '1px solid #1b87c733',
              borderRadius: '8px',
              padding: '7px 11px',
              flex: '1 1 320px',
            }}
          >
            <Info size={14} color="#1b87c7" style={{ flexShrink: 0 }} />
            <span>
              <strong>Migración a Promovêre:</strong> al traspasar a las credenciales definitivas de
              Promovêre, solo se reemplaza <code>GEMINI_API_KEY</code> en Vercel sin tocar el código.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || saving}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              borderRadius: '9999px',
              backgroundColor: '#1b87c7',
              border: '1px solid #1b87c7',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              fontFamily: 'Roboto, sans-serif',
              cursor: saving ? 'wait' : 'pointer',
              opacity: saving ? 0.75 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            <Save size={14} />
            <span>{saving ? 'Guardando...' : 'Guardar modelo'}</span>
          </button>
        </div>

        {feedback ? (
          <div
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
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
      </form>
    </section>
  )
}

export default AdminGeminiIntegrationCard
