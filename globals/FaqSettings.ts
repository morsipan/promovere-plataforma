import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { faqContent } from '../data/content'

export const FaqSettings: GlobalConfig = {
  slug: 'faq-settings',
  label: 'Preguntas Frecuentes',
  access: {
    read: () => true,
    update: ({ req: { user } }) =>
      Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/', 'layout')
        } catch {}
        return doc
      },
    ],
  },
  admin: {
    group: 'Sitios',
    description:
      'Gestión global de las Preguntas Frecuentes (AEO) y su estilo/fondo visual (layout 1/3 izquierda + 2/3 derecha apilada).',
  },
  fields: [
    {
      name: 'faqLivePreview',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/FaqLivePreview#FaqLivePreview',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenido',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Mostrar sección de Preguntas Frecuentes en el sitio',
              defaultValue: true,
            },
            {
              name: 'title',
              type: 'text',
              label: 'Título de la sección (Columna izquierda 1/3)',
              required: true,
              defaultValue: faqContent.title,
            },
            {
              name: 'subtitle',
              type: 'textarea',
              label: 'Bajada / Descripción introductoria (Columna izquierda 1/3)',
              defaultValue: faqContent.subtitle,
              admin: {
                rows: 3,
              },
            },
            {
              name: 'items',
              type: 'array',
              label: 'Preguntas Frecuentes (Columna derecha 2/3 — apiladas 1×4)',
              labels: {
                singular: 'Pregunta Frecuente',
                plural: 'Preguntas Frecuentes',
              },
              defaultValue: faqContent.items.map((item) => ({
                question: item.question,
                answer: item.answer,
              })),
              admin: { initCollapsed: true,
                description:
                  'Recomendado: 4 preguntas estratégicas optimizadas para AEO (se muestran apiladas una debajo de la otra).',
              },
              fields: [
                {
                  name: 'question',
                  type: 'text',
                  label: 'Pregunta',
                  required: true,
                },
                {
                  name: 'answer',
                  type: 'textarea',
                  label: 'Respuesta detallada (AEO)',
                  required: true,
                  admin: {
                    rows: 4,
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Estilo y Fondo',
          fields: [
            {
              name: 'appearance',
              type: 'group',
              label: 'Configuración de Fondo de Preguntas Frecuentes',
              fields: [
                {
                  name: 'backgroundStyle',
                  type: 'select',
                  enumName: 'enum_faq_settings_bg_style',
                  label: 'Tipo de Fondo',
                  defaultValue: 'solid',
                  options: [
                    { label: 'Color sólido de marca', value: 'solid' },
                    {
                      label: 'Gradiente institucional (#1b87c7 → #3cac59)',
                      value: 'gradient',
                    },
                    { label: 'Imagen de fondo desde Media', value: 'image' },
                  ],
                },
                {
                  name: 'backgroundColor',
                  type: 'select',
                  enumName: 'enum_faq_settings_bg_color',
                  label: 'Color de Fondo',
                  defaultValue: 'blanco_humo',
                  options: [
                    { label: 'Blanco Humo (#f9f9f9)', value: 'blanco_humo' },
                    { label: 'Blanco Puro (#ffffff)', value: 'blanco_puro' },
                    { label: 'Gris Antracita (#4d4e4f)', value: 'gris_antracita' },
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul_brillante' },
                    {
                      label: 'Verde Corporativo (#3cac59)',
                      value: 'verde_corporativo',
                    },
                  ],
                  admin: {
                    condition: (_, siblingData) =>
                      !siblingData?.backgroundStyle ||
                      siblingData.backgroundStyle === 'solid',
                  },
                },
                {
                  name: 'backgroundImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Imagen de Fondo (Media)',
                  admin: {
                    condition: (_, siblingData) =>
                      siblingData?.backgroundStyle === 'image',
                    description:
                      'Imagen cargada en la biblioteca Media (/api/media/file/[filename]). Se recomienda formato horizontal.',
                  },
                },
                {
                  type: 'row',
                  admin: {
                    condition: (_, siblingData) =>
                      siblingData?.backgroundStyle === 'image',
                  },
                  fields: [
                    {
                      name: 'overlayColor',
                      type: 'text',
                      label: 'Color del Overlay',
                      defaultValue: 'antracita',
                      admin: {
                        width: '50%',
                        components: {
                          Field:
                            '/components/admin/OverlayColorPicker#OverlayColorPicker',
                        },
                        description:
                          'Color de la capa superpuesta sobre la imagen de fondo.',
                      },
                    },
                    {
                      name: 'overlayIntensity',
                      type: 'number',
                      label: 'Intensidad del Overlay (0% a 95%)',
                      min: 0,
                      max: 95,
                      defaultValue: 55,
                      admin: {
                        width: '50%',
                        components: {
                          Field:
                            '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
                        },
                        description:
                          '0% desactiva el overlay; máximo 95% para preservar visibilidad de la imagen.',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
