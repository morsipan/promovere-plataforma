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
    description:
      'Gestión separada del Footer Global (sitio institucional) y Footer Comunidad (/comunidad). Las Preguntas Frecuentes se administran en Sitios → Preguntas Frecuentes.',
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
      type: 'tabs',
      tabs: [
        {
          label: 'Footer Global',
          description: 'Pie de página oficial del sitio institucional.',
          fields: [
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
                  admin: { initCollapsed: true },
                },
              ],
              admin: { initCollapsed: true },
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
          ],
        },
        {
          label: 'Footer Comunidad',
          description:
            'Pie de página independiente para /comunidad y vistas de acceso. Si dejás algún campo vacío, se utiliza automáticamente el valor de Footer Global como respaldo.',
          fields: [
            {
              name: 'communityFooter',
              type: 'group',
              label: 'Configuración de Footer Comunidad',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Activar personalización independiente para Comunidad',
                  defaultValue: true,
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'logoImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Isotipo Comunidad (Opcional — respaldo: Footer Global)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'logoTypeImage',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Logotipo Comunidad (Opcional — respaldo: Footer Global)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'brandDescription',
                  type: 'textarea',
                  label: 'Descripción para Comunidad (Opcional)',
                  admin: {
                    placeholder:
                      'Ej: Portal exclusivo B2B para operadores mayoristas y agencias de viajes de LATAM.',
                  },
                },
                {
                  name: 'columns',
                  dbName: 'ft_com_cols',
                  type: 'array',
                  label: 'Columnas de Enlaces de Comunidad (Opcional)',
                  labels: {
                    singular: 'Columna Comunidad',
                    plural: 'Columnas Comunidad',
                  },
                  admin: { initCollapsed: true,
                    description:
                      'Si se cargan columnas aquí, reemplazan las del Footer Global solo en Comunidad.',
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
                      dbName: 'ft_com_links',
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
                      admin: { initCollapsed: true },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'copyrightText',
                      type: 'text',
                      label: 'Copyright Comunidad (Opcional)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'disclaimerText',
                      type: 'text',
                      label: 'Texto Legal / Disclaimer Comunidad (Opcional)',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    // Campos legacy ocultos de FAQs (gestionadas ahora en Sitios -> Preguntas Frecuentes)
    {
      name: 'faqSection',
      type: 'group',
      label: 'Preguntas Frecuentes en Footer (Legacy)',
      admin: { hidden: true },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: true },
        { name: 'title', type: 'text' },
        { name: 'subtitle', type: 'text' },
        {
          name: 'items',
          type: 'array',
          fields: [
            { name: 'question', type: 'text', required: true },
            { name: 'answer', type: 'textarea', required: true },
          ],
          admin: { initCollapsed: true },
        },
      ],
    },
    {
      name: 'faqAppearance',
      type: 'group',
      label: 'Estilo / Fondo de Preguntas Frecuentes (Legacy)',
      admin: { hidden: true },
      fields: [
        {
          name: 'backgroundStyle',
          type: 'select',
          enumName: 'enum_footer_faq_bg_style',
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
          defaultValue: 'blanco_humo',
          options: [
            { label: 'Blanco Humo (#f9f9f9)', value: 'blanco_humo' },
            { label: 'Blanco Puro (#ffffff)', value: 'blanco_puro' },
            { label: 'Gris Antracita (#4d4e4f)', value: 'gris_antracita' },
            { label: 'Azul Brillante (#1b87c7)', value: 'azul_brillante' },
            { label: 'Verde Corporativo (#3cac59)', value: 'verde_corporativo' },
          ],
        },
        { name: 'backgroundImage', type: 'upload', relationTo: 'media' },
        { name: 'overlayColor', type: 'text', defaultValue: 'antracita' },
        { name: 'overlayIntensity', type: 'number', defaultValue: 55 },
      ],
    },
  ],
}
