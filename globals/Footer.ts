import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
  },
  hooks: {
    afterRead: [
      async ({ doc, req }) => {
        if (!doc || !req?.payload || req.context?.skipFaqSettingsAttach) {
          return doc;
        }
        // Evitar adjuntar propiedades extra cuando el Admin edita el global Footer vía REST
        if (req.url && req.url.includes('/api/globals/footer')) {
          return doc;
        }
        try {
          const faqSettings = await req.payload.findGlobal({
            slug: 'faq-settings' as any,
            depth: 1,
            overrideAccess: true,
          });
          if (faqSettings) {
            (doc as any).faqSettings = faqSettings;
          }
        } catch {
          // Fallback silencioso a faqSection/faqContent
        }
        return doc;
      },
    ],
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/', 'layout');
        } catch (e) {}
        return doc;
      },
    ],
  },
  admin: {
    group: 'Sitios',
    description: 'Gestión de columnas de enlaces, avisos legales y textos de pie de página.',
  },
  fields: [
    {
      name: 'footerLivePreview',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/HeaderFooterLivePreview#FooterLivePreview',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'logoImage',
          type: 'upload',
          relationTo: 'media',
          label: '1. Isotipo / Ícono del Footer',
          admin: {
            width: '50%',
            description: 'Ícono gráfico para el pie de página. Si se omite, se muestra el isotipo estándar.',
          },
        },
        {
          name: 'logoTypeImage',
          type: 'upload',
          relationTo: 'media',
          label: '2. Logotipo Completo del Footer',
          admin: {
            width: '50%',
            description: 'Imagen del logo completo (ej: logo en blanco/color para fondo oscuro del footer).',
          },
        },
      ],
    },
    {
      name: 'brandDescription',
      type: 'textarea',
      label: 'Descripción Institucional',
      defaultValue:
        'Conectamos marcas, cadenas hoteleras y destinos de clase mundial con el trade turístico de América Latina. Enfoque 100% B2B comercial.',
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Columnas de Enlaces del Footer',
      labels: {
        singular: 'Columna',
        plural: 'Columnas',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Título de la Columna',
          required: true,
        },
        {
          name: 'links',
          type: 'array',
          label: 'Enlaces',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Texto del Enlace',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'href',
                  type: 'text',
                  label: 'Destino (URL)',
                  required: true,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'copyrightText',
          type: 'text',
          label: 'Texto de Copyright',
          defaultValue: '© 2026 Promovêre S.R.L. — Todos los derechos reservados.',
          admin: { width: '50%' },
        },
        {
          name: 'disclaimerText',
          type: 'text',
          label: 'Texto Legal / Disclaimer',
          defaultValue: 'Plataforma B2B para operadores mayoristas y agencias de viajes.',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'faqSection',
      type: 'group',
      label: 'Preguntas Frecuentes en Footer (AEO)',
      admin: {
        description:
          'Bloque semántico de Preguntas Frecuentes optimizado para AEO (con JSON-LD FAQPage) ubicado exclusivamente en el Footer.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Mostrar Preguntas Frecuentes en el Footer',
          defaultValue: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Título de FAQs',
              defaultValue: 'Preguntas Frecuentes',
              admin: { width: '40%' },
            },
            {
              name: 'subtitle',
              type: 'text',
              label: 'Subtítulo breve',
              defaultValue:
                'Respuestas claras sobre nuestra representación comercial B2B, alcance en LATAM y acceso a Comunidad.',
              admin: { width: '60%' },
            },
          ],
        },
        {
          name: 'items',
          type: 'array',
          label: 'Preguntas y Respuestas (AEO)',
          labels: {
            singular: 'Pregunta Frecuente',
            plural: 'Preguntas Frecuentes',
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
              label: 'Respuesta clara y concisa (AEO)',
              required: true,
            },
          ],
        },
      ],
    },
    {
      name: 'faqAppearance',
      type: 'group',
      label: 'Estilo / Fondo de Preguntas Frecuentes',
      admin: {
        description:
          'Personalizá el fondo de la sección global de Preguntas Frecuentes (color sólido de marca, gradiente institucional o imagen desde Media con overlay).',
      },
      fields: [
        {
          name: 'backgroundStyle',
          type: 'select',
          enumName: 'enum_footer_faq_bg_style',
          label: 'Tipo de Fondo',
          defaultValue: 'solid',
          options: [
            { label: 'Color sólido de marca', value: 'solid' },
            { label: 'Gradiente institucional (#1b87c7 → #3cac59)', value: 'gradient' },
            { label: 'Imagen de fondo desde Media', value: 'image' },
          ],
        },
        {
          name: 'backgroundColor',
          type: 'select',
          enumName: 'enum_footer_faq_bg_color',
          label: 'Color de Fondo',
          defaultValue: 'blanco_humo',
          options: [
            { label: 'Blanco Humo (#f9f9f9)', value: 'blanco_humo' },
            { label: 'Blanco Puro (#ffffff)', value: 'blanco_puro' },
            { label: 'Gris Antracita (#4d4e4f)', value: 'gris_antracita' },
            { label: 'Azul Brillante (#1b87c7)', value: 'azul_brillante' },
            { label: 'Verde Corporativo (#3cac59)', value: 'verde_corporativo' },
          ],
          admin: {
            condition: (_, siblingData) =>
              !siblingData?.backgroundStyle || siblingData.backgroundStyle === 'solid',
          },
        },
        {
          name: 'backgroundImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen de Fondo (Media)',
          admin: {
            condition: (_, siblingData) => siblingData?.backgroundStyle === 'image',
            description:
              'Imagen cargada en la biblioteca Media (/api/media/file/[filename]). Se recomienda formato horizontal.',
          },
        },
        {
          type: 'row',
          admin: {
            condition: (_, siblingData) => siblingData?.backgroundStyle === 'image',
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
                  Field: '/components/admin/OverlayColorPicker#OverlayColorPicker',
                },
                description: 'Color de la capa superpuesta sobre la imagen de fondo.',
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
                  Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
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
}
