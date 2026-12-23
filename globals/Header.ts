import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/', 'layout');
        } catch (e) { }
        return doc;
      },
    ],
  },
  admin: {
    group: 'Sitios',
    description:
      'Gestión separada del Encabezado Global (sitio institucional) y del Encabezado Comunidad (/comunidad, /login, /register).',
  },
  fields: [
    {
      name: 'headerLivePreview',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/HeaderFooterLivePreview#HeaderLivePreview',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Encabezado Global',
          description: 'Logotipos, enlaces de navegación y botón principal del sitio institucional.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'logoImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: '1. Isotipo / Ícono de Marca (Símbolo)',
                  admin: {
                    width: '50%',
                    description: 'Ícono o símbolo gráfico (ej: el isotipo cuadrado de Promovêre). Si no se adjunta, se renderiza el isotipo estilizado "P".',
                  },
                },
                {
                  name: 'logoTypeImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: '2. Logotipo (Imagen del Logo completo)',
                  admin: {
                    width: '50%',
                    description: 'Imagen del logo completo (ej: logo-principal.svg para fondo claro con scroll).',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logoImageTransparent',
                  type: 'upload',
                  relationTo: 'media',
                  label: '3. Isotipo para Navbar Transparente (Opcional)',
                  admin: {
                    width: '50%',
                    description: 'Isotipo para fondo transparente / hero inicial. Si se omite, se usa el isotipo principal.',
                  },
                },
                {
                  name: 'logoTypeImageTransparent',
                  type: 'upload',
                  relationTo: 'media',
                  label: '4. Logotipo para Navbar Transparente (Fondo Oscuro)',
                  admin: {
                    width: '50%',
                    description: 'Versión del logotipo (ej: logo blanco/claro) que se muestra al entrar al sitio cuando el navbar es transparente.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logoText',
                  type: 'text',
                  label: 'Texto del Logotipo (Respaldo / Alt Text)',
                  defaultValue: 'Promovêre',
                  admin: { width: '50%' },
                },
                {
                  name: 'tagline',
                  type: 'text',
                  label: 'Bajada del Logotipo',
                  defaultValue: 'Marketing Turístico',
                  admin: {
                    width: '50%',
                    description: 'Visible cuando no se utiliza una imagen de logotipo.',
                  },
                },
              ],
            },
            {
              name: 'navItems',
              type: 'array',
              label: 'Enlaces del Menú Principal',
              labels: {
                singular: 'Enlace de Menú',
                plural: 'Enlaces de Menú',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Texto visible',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'href',
                      type: 'text',
                      label: 'Enlace / URL de Destino (ej: #servicios, /nosotros o externa)',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'newTab',
                      type: 'checkbox',
                      label: 'Abrir en nueva pestaña',
                      defaultValue: false,
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
              admin: { initCollapsed: true },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'ctaLabel',
                  type: 'text',
                  label: 'Texto del Botón CTA',
                  defaultValue: 'Comunidad Trade',
                  admin: { width: '40%' },
                },
                {
                  name: 'ctaHref',
                  type: 'text',
                  label: 'Enlace del Botón CTA',
                  defaultValue: '/comunidad/login',
                  admin: { width: '40%' },
                },
                {
                  name: 'ctaShowIcon',
                  type: 'checkbox',
                  label: 'Mostrar Ícono (Destello)',
                  defaultValue: true,
                  admin: { width: '20%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Encabezado Comunidad',
          description:
            'Navegación contextual y acciones superiores exclusivas para /comunidad, /login y /register (con apertura en pestaña nueva cuando corresponda).',
          fields: [
            {
              name: 'communityNav',
              type: 'group',
              label: 'Configuración del Encabezado Comunidad',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'backToSiteLabel',
                      type: 'text',
                      label: 'Texto "Volver al sitio"',
                      defaultValue: 'Volver al sitio',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'backToSiteUrl',
                      type: 'text',
                      label: 'URL "Volver al sitio"',
                      defaultValue: '/',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'communityLinks',
                  type: 'array',
                  label: 'Enlaces Internos de Comunidad',
                  labels: {
                    singular: 'Enlace Comunidad',
                    plural: 'Enlaces Comunidad',
                  },
                  defaultValue: [
                    { label: 'Herramientas', href: '#herramientas' },
                    { label: 'Promos y Eventos', href: '#promociones' },
                    { label: 'Herramientas IA', href: '#ia' },
                    { label: 'Representaciones', href: '#reps' },
                    { label: 'Destinos y Marcas', href: '#destinos' },
                    { label: 'Novedades y Prensa', href: '#novedades' },
                  ],
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'label',
                          type: 'text',
                          label: 'Texto visible',
                          required: true,
                          admin: { width: '50%' },
                        },
                        {
                          name: 'href',
                          type: 'text',
                          label: 'Ancla o URL (ej: #herramientas)',
                          required: true,
                          admin: { width: '50%' },
                        },
                      ],
                    },
                  ],
                  admin: { initCollapsed: true },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'secondaryActionLabel',
                      type: 'text',
                      label: 'Texto Acción Secundaria (Login)',
                      defaultValue: 'Iniciar sesión',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'secondaryActionUrl',
                      type: 'text',
                      label: 'URL Acción Secundaria',
                      defaultValue: '/login',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'primaryCtaLabel',
                      type: 'text',
                      label: 'Texto CTA Principal (Registro)',
                      defaultValue: 'Registrarme',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'primaryCtaUrl',
                      type: 'text',
                      label: 'URL CTA Principal',
                      defaultValue: '/register',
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
  ],
}
