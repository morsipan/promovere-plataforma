import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  dbName: 'site_settings',
  label: 'Ajustes generales',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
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
      'Identidad, branding, repositorio de fondos, datos de contacto, redes sociales, analítica y configuraciones avanzadas de integraciones.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // =====================================================================
        // TAB 1: Identidad, Branding, Repositorio de Fondos y Contacto
        // =====================================================================
        {
          label: 'Identidad y contacto',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'companyName',
                  type: 'text',
                  label: 'Nombre Comercial',
                  defaultValue: 'Promovêre',
                  admin: { width: '50%' },
                },
                {
                  name: 'legalName',
                  type: 'text',
                  label: 'Razón Social',
                  defaultValue: 'Promovere S.R.L.',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  type: 'text',
                  label: 'Teléfono Principal',
                  defaultValue: '+54 11 5238-0000',
                  admin: { width: '50%' },
                },
                {
                  name: 'whatsapp',
                  type: 'text',
                  label: 'WhatsApp Comercial (ej: +5491152380000)',
                  defaultValue: '+5491152380000',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  label: 'Email General',
                  defaultValue: 'info@promovere.com.ar',
                  admin: { width: '50%' },
                },
                {
                  name: 'commercialEmail',
                  type: 'email',
                  label: 'Email Comercial',
                  defaultValue: 'comercial@promovere.com.ar',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'address',
              type: 'text',
              label: 'Dirección Física / Oficina',
              defaultValue: 'Av. Corrientes 1234, Piso 8, CABA, Argentina',
            },
            {
              type: 'collapsible',
              label: 'Branding, Colores de Marca y Repositorio de Fondos',
              admin: {
                initCollapsed: true,
                description:
                  'Activos oficiales de identidad visual (logo, isotipo, paleta corporativa y repositorio de fondos cargados en Media).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'brandLogo',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Logotipo Oficial de la Empresa (Media)',
                      admin: {
                        width: '50%',
                        description: 'SVG o PNG transparente de referencia institucional.',
                      },
                    },
                    {
                      name: 'brandIsotype',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Isotipo / Símbolo Vê Oficial (Media)',
                      admin: {
                        width: '50%',
                        description: 'Símbolo compacto para íconos, favicons y Portal Trade.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'brandPrimaryColor',
                      type: 'text',
                      label: 'Azul Brillante (Primario)',
                      defaultValue: '#1b87c7',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'brandSecondaryColor',
                      type: 'text',
                      label: 'Verde Corporativo (Acento)',
                      defaultValue: '#3cac59',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'brandDarkColor',
                      type: 'text',
                      label: 'Gris Antracita (Texto)',
                      defaultValue: '#4d4e4f',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'brandLightColor',
                      type: 'text',
                      label: 'Blanco Humo (Superficie)',
                      defaultValue: '#f9f9f9',
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  name: 'backgroundRepository',
                  dbName: 'ss_bg_repo',
                  type: 'array',
                  label: 'Repositorio de Fondos (Media)',
                  labels: {
                    singular: 'Fondo Corporativo',
                    plural: 'Fondos Corporativos',
                  },
                  admin: { initCollapsed: true,
                    description:
                      'Cargá y organizá fondos gráficos/fotográficos corporativos desde Media para reutilizar en bloques, banners y encabezados.',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'name',
                          type: 'text',
                          label: 'Nombre del Fondo',
                          required: true,
                          admin: { width: '40%' },
                        },
                        {
                          name: 'category',
                          type: 'select',
                          enumName: 'enum_ss_bg_cat',
                          label: 'Uso Recomendado',
                          defaultValue: 'general',
                          options: [
                            { label: 'General / Secciones', value: 'general' },
                            { label: 'Hero / Portadas', value: 'hero' },
                            { label: 'Banners Desktop / Mobile', value: 'banner' },
                            { label: 'Comunidad / Portal Trade', value: 'comunidad' },
                          ],
                          admin: { width: '30%' },
                        },
                        {
                          name: 'notes',
                          type: 'text',
                          label: 'Notas de uso (Opcional)',
                          admin: { width: '30%' },
                        },
                      ],
                    },
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      label: 'Archivo de Fondo (Media — SVG / WebP / JPG)',
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },

        // =====================================================================
        // TAB 2: Redes Sociales
        // =====================================================================
        {
          label: 'Redes Sociales',
          fields: [
            {
              name: 'instagram',
              type: 'text',
              label: 'Instagram URL',
              defaultValue: 'https://instagram.com/promovere_ok',
            },
            {
              name: 'linkedin',
              type: 'text',
              label: 'LinkedIn URL',
              defaultValue: 'https://linkedin.com/company/promovere',
            },
            {
              name: 'facebook',
              type: 'text',
              label: 'Facebook URL',
              defaultValue: 'https://facebook.com/promovere.turismo',
            },
            {
              name: 'youtube',
              type: 'text',
              label: 'YouTube URL',
            },
          ],
        },

        // =====================================================================
        // TAB 3: Analítica & Métricas
        // =====================================================================
        {
          label: 'Analítica & Métricas',
          fields: [
            {
              name: 'googleAnalyticsId',
              type: 'text',
              label: 'Google Analytics 4 ID (G-XXXXXXXXXX)',
            },
            {
              name: 'metaPixelId',
              type: 'text',
              label: 'Meta Pixel ID',
            },
          ],
        },

        // =====================================================================
        // TAB 4: Configuraciones Avanzadas (Integraciones Escalables)
        // =====================================================================
        {
          label: 'Configuraciones avanzadas',
          description:
            'Parámetros técnicos e integraciones escalables de la plataforma. Por seguridad, las claves secretas (API Keys / Tokens) se gestionan únicamente como variables de entorno en Vercel y nunca se guardan aquí.',
          fields: [
            {
              name: 'advancedConfig',
              type: 'group',
              label: 'Estado y Parámetros de Integraciones Core',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'notionEnabled',
                      type: 'checkbox',
                      label: 'Sincronización CRM Notion activa',
                      defaultValue: true,
                      admin: {
                        width: '33.3%',
                        description: 'Credenciales en entorno: NOTION_API_KEY y NOTION_DATABASE_ID.',
                      },
                    },
                    {
                      name: 'gmailEnabled',
                      type: 'checkbox',
                      label: 'Motor de Correos Gmail API activo',
                      defaultValue: true,
                      admin: {
                        width: '33.3%',
                        description: 'Credenciales en entorno: GMAIL_CLIENT_ID / REFRESH_TOKEN.',
                      },
                    },
                    {
                      name: 'geminiEnabled',
                      type: 'checkbox',
                      label: 'Herramientas Inteligentes Gemini IA activas',
                      defaultValue: true,
                      admin: {
                        width: '33.3%',
                        description:
                          'Clave en entorno: GEMINI_API_KEY. Modelo configurable en Panel de Project Manager.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'notionSyncMode',
                      type: 'select',
                      enumName: 'enum_ss_notion_mode',
                      label: 'Modo de Sincronización Notion',
                      defaultValue: 'auto',
                      options: [
                        { label: 'Automático al aprobar/actualizar agentes', value: 'auto' },
                        { label: 'Manual desde el panel CRM', value: 'manual' },
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'gmailFromName',
                      type: 'text',
                      label: 'Nombre de Remitente en Correos Transaccionales',
                      defaultValue: 'Promovêre',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'integrationNotes',
                  type: 'textarea',
                  label: 'Notas Técnicas de Integraciones / Despliegue',
                  admin: {
                    rows: 3,
                    placeholder:
                      'Ej: Referencias de cuenta productiva, responsables técnicos o pasos de migración (no pegar claves secretas aquí).',
                  },
                },
                {
                  name: 'customIntegrations',
                  dbName: 'ss_integrations',
                  type: 'array',
                  label: 'Integraciones Adicionales / Futuras (Make, Doppler, Webhooks, etc.)',
                  labels: {
                    singular: 'Integración',
                    plural: 'Integraciones',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'name',
                          type: 'text',
                          label: 'Nombre de la Integración',
                          required: true,
                          admin: { width: '35%' },
                        },
                        {
                          name: 'provider',
                          type: 'text',
                          label: 'Proveedor / Plataforma',
                          admin: { width: '25%', placeholder: 'Ej: Make, Doppler, GA4' },
                        },
                        {
                          name: 'envVarReference',
                          type: 'text',
                          label: 'Variable de Entorno Asociada',
                          admin: { width: '25%', placeholder: 'Ej: MAKE_WEBHOOK_URL' },
                        },
                        {
                          name: 'enabled',
                          type: 'checkbox',
                          label: 'Activa',
                          defaultValue: true,
                          admin: { width: '15%' },
                        },
                      ],
                    },
                    {
                      name: 'notes',
                      type: 'text',
                      label: 'Notas / Alcance (sin claves secretas)',
                    },
                  ],
                  admin: { initCollapsed: true },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
