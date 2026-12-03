import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'

export const FullWidthImageBlock: Block = {
  slug: 'fullWidthImage',
  labels: {
    singular: 'Módulo de Banner / Imagen Full-Width (Ancho Completo)',
    plural: 'Módulos de Banner / Imagen Full-Width',
  },
  fields: [
    createModuleHelpField('fullWidthImage'),
    {
      name: 'backgroundVideo',
      type: 'upload',
      relationTo: 'media',
      label: 'Video de Fondo (MP4 / WebM — Opcional)',
      filterOptions: {
        mimeType: { in: ['video/mp4', 'video/webm'] },
      },
      admin: {
        description:
          'Video ligero desde Biblioteca Multimedia para escritorio. Usa la imagen principal/móvil como poster y respaldo en celulares.',
      },
    },
    {
      name: 'useImageOnMobile',
      type: 'checkbox',
      label: 'Priorizar imagen estática en Mobile (evita reproducir video en celulares)',
      defaultValue: true,
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.backgroundVideo),
      },
    },
    {
      name: 'backgroundPreset',
      type: 'text',
      label: 'Fondo Gráfico del Repositorio (SVG Promovêre)',
      admin: {
        components: {
          Field: '/components/admin/BgPresetPicker#BgPresetPicker',
        },
        description:
          'Elegí un fondo vectorial del repositorio para usar como base del banner (opcional si subís una imagen propia debajo).',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: false,
          label: 'Imagen Principal (Desktop / Alta Resolución)',
          admin: {
            width: '50%',
            description: 'Imagen horizontal de alta calidad para ocupar el ancho completo (tiene prioridad sobre el fondo SVG).',
          },
        },
        {
          name: 'mobileImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen Adaptativa para Móvil (Opcional)',
          admin: {
            width: '50%',
            description:
              'Recomendado: 768 × 320 px a 1080 × 450 px en WebP o JPG (≤ 200 KB). Evitá subir GIFs o piezas diseñadas solo para escritorio sin adaptar (pierden legibilidad o se recortan en celular). Priorizá encuadre limpio y texto legible en pantalla chica. Si se deja vacío, se usa la imagen principal como respaldo automático.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'height',
          type: 'select',
          enumName: 'enum_fwi_height',
          label: 'Altura del Módulo',
          defaultValue: 'medium',
          options: [
            { label: '100% Altura Real de la Imagen (Proporción exacta, ej: 1200x150)', value: 'natural' },
            { label: 'Auto (Proporción panorámica 21:9)', value: 'auto' },
            { label: 'Compacta (320px)', value: 'small' },
            { label: 'Estándar (480px)', value: 'medium' },
            { label: 'Amplia / Hero (640px)', value: 'large' },
            { label: 'Pantalla Completa (100vh)', value: 'screen' },
          ],
          admin: { width: '33.3%' },
        },
        {
          name: 'overlay',
          type: 'select',
          enumName: 'enum_fwi_overlay',
          label: 'Capa Superpuesta (Overlay)',
          defaultValue: 'none',
          options: [
            { label: 'Ninguna (Imagen limpia)', value: 'none' },
            { label: 'Sutil (20% oscuridad)', value: 'subtle' },
            { label: 'Media (40% oscuridad)', value: 'medium' },
            { label: 'Intensa (60% contraste)', value: 'strong' },
            { label: 'Degradado Inferior Elegante', value: 'gradient' },
            { label: 'Degradado Corporativo (Azul a Verde)', value: 'brand' },
          ],
          admin: { width: '33.3%' },
        },
        {
          name: 'fullBleed',
          type: 'checkbox',
          label: 'Borde a borde (Full Bleed sin márgenes)',
          defaultValue: true,
          admin: { width: '16.6%' },
        },
        {
          name: 'enableHoverEffect',
          type: 'checkbox',
          label: 'Efecto hover (zoom/animación al pasar el cursor)',
          defaultValue: true,
          admin: { width: '16.7%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'overlayColor',
          type: 'text',
          label: 'Color del Overlay',
          defaultValue: 'antracita',
          admin: {
            width: '50%',
            components: {
              Field: '/components/admin/OverlayColorPicker#OverlayColorPicker',
            },
            description: 'Color del overlay individual para este banner.',
          },
        },
        {
          name: 'overlayIntensity',
          type: 'number',
          label: 'Intensidad del Overlay (0% a 95%)',
          min: 0,
          max: 95,
          defaultValue: 0,
          admin: {
            width: '50%',
            components: {
              Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
            },
            description: '0% sin overlay; máximo 95%. Si se define > 0, aplica este color e intensidad.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Título Superpuesto (Opcional)',
          admin: { width: '50%' },
        },
        {
          name: 'subtitle',
          type: 'text',
          label: 'Subtítulo / Bajada Superpuesta (Opcional)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'linkType',
          type: 'select',
          enumName: 'enum_fwi_link_type',
          label: 'Comportamiento del Enlace',
          defaultValue: 'cta',
          options: [
            { label: 'Enlace en botón CTA (solo cliqueable en el botón)', value: 'cta' },
            { label: 'Enlace en elemento completo (todo el banner es cliqueable)', value: 'full' },
          ],
          admin: {
            width: '30%',
            description: 'Define si el enlace se activa únicamente en el botón CTA o en toda la superficie del banner.',
          },
        },
        {
          name: 'buttonHref',
          type: 'text',
          label: 'URL de Enlace / Destino (Opcional)',
          admin: {
            width: '30%',
            description: 'Destino al hacer clic (ej. /contacto o https://...).',
          },
        },
        {
          name: 'buttonLabel',
          type: 'text',
          label: 'Texto del Botón CTA (Opcional)',
          admin: {
            width: '25%',
            description: 'Etiqueta del botón (opcional si es elemento completo).',
          },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          label: 'Abrir en nueva pestaña',
          defaultValue: false,
          admin: { width: '15%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'contentAlignment',
          type: 'select',
          enumName: 'enum_fwi_align',
          label: 'Alineación del Contenido de Texto',
          defaultValue: 'center',
          options: [
            { label: 'Izquierda', value: 'left' },
            { label: 'Centro', value: 'center' },
            { label: 'Derecha', value: 'right' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'caption',
          type: 'text',
          label: 'Pie de Foto / Créditos (Opcional en la esquina inferior)',
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
