import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { hasRoleCapability } from '../../lib/roleCapabilitiesServer'
import { HeroBlock } from './blocks/Hero'
import { ServicesBlock } from './blocks/Services'
import { RepresentationsBlock } from './blocks/Representations'
import { DistributionBlock } from './blocks/Distribution'
import { PartnersBlock } from './blocks/Partners'
import { ContactBlock } from './blocks/Contact'
import { FAQBlock } from './blocks/FAQ'
import { TestimonialsBlock } from './blocks/Testimonials'
import { CtaBannerBlock } from './blocks/CtaBanner'
import { StatsBlock } from './blocks/Stats'
import { GalleryBlock } from './blocks/Gallery'
import { TimelineBlock } from './blocks/Timeline'
import { RichTextBlock } from './blocks/RichTextBlock'
import { PromovereAnimCounterBlock } from './blocks/PromovereAnimCounter'
import { CommunityLandingBlock } from './blocks/CommunityLanding'
import {
  CommunityHeroBlock,
  CommunityCommercialToolsBlock,
  CommunityPromotionsPreviewBlock,
  CommunitySmartToolsBlock,
  CommunityFeaturedProductsBlock,
  CommunityWhatsAppBlock,
} from './blocks/CommunityLandingBlocks'
import { CommunityNewsBlogBlock } from './blocks/CommunityNewsBlog'
import { CommunityPressMediaBlock } from './blocks/CommunityPressMedia'
import { CommunityRepsGridBlock } from './blocks/CommunityRepsGrid'
import { FullWidthImageBlock } from './blocks/FullWidthImage'
import { ImpactBannerBlock } from './blocks/ImpactBanner'
import { PartnersMarqueeBlock } from './blocks/PartnersMarquee'
import { BlogBlock } from './blocks/Blog'
import { PressBlock } from './blocks/Press'
import { PrMetricsBlock } from './blocks/PrMetrics'
import { PressCtaBannerBlock } from './blocks/PressCtaBanner'
import { CommunityTradeBannerBlock } from './blocks/CommunityTradeBanner'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Página',
    plural: 'Páginas',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'seoReady', 'aeoReady', 'isPublished', 'updatedAt'],
    group: 'Sitios',
    livePreview: {
      url: ({ data, req }) => {
        const slug = data?.slug || 'home'
        const path = slug === 'home' ? '' : `/${slug}`

        // 1. Detectar dinámicamente el protocolo y host del editor en el admin
        if (req?.headers) {
          const headers = req.headers as any
          const host =
            typeof headers.get === 'function'
              ? headers.get('x-forwarded-host') || headers.get('host')
              : headers['x-forwarded-host'] || headers['host']
          const proto =
            (typeof headers.get === 'function'
              ? headers.get('x-forwarded-proto')
              : headers['x-forwarded-proto']) || (host?.includes('localhost') ? 'http' : 'https')
          if (host) {
            return `${proto}://${host}${path || '/'}`
          }
        }

        // 2. Vercel deployment URLs si están presentes en runtime
        if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
          return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}${path || '/'}`
        }
        if (process.env.VERCEL_URL) {
          return `https://${process.env.VERCEL_URL}${path || '/'}`
        }

        // 3. Fallback relativo (el navegador resuelve automáticamente el dominio actual)
        return path || '/'
      },
      breakpoints: [
        {
          label: 'Mobile (375px)',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet (768px)',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop (1440px)',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => hasRoleCapability(user?.role, 'managePagesBlocks'),
    update: ({ req: { user } }) => hasRoleCapability(user?.role, 'managePagesBlocks'),
    delete: ({ req: { user } }) => Boolean(user?.role === 'admin'),
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          const path = doc?.slug === 'home' ? '/' : `/${doc?.slug || ''}`;
          revalidatePath(path);
          if (doc?.slug) {
            revalidatePath(`/servicios/${doc.slug}`);
          }
          if (doc?.slug === 'home') {
            revalidatePath('/');
          }
        } catch (e) { }
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          const path = doc?.slug === 'home' ? '/' : `/${doc?.slug || ''}`;
          revalidatePath(path);
        } catch (e) { }
        return doc;
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Página',
      required: true,
      defaultValue: 'Inicio — One Page Promovêre',
    },
    {
      name: 'isPublished',
      type: 'checkbox',
      label: 'Publicada (visible en el sitio)',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Si se desmarca, la página deja de mostrarse públicamente y devuelve 404.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'URL amigable (slug)',
      required: true,
      unique: true,
      index: true,
      defaultValue: 'home',
      admin: {
        position: 'sidebar',
        description:
          'Dirección web de la página. Solo editar si necesitás cambiar la URL.',
      },
    },
    {
      name: 'pageStyles',
      type: 'group',
      label: 'Avanzado / Diseño',
      admin: {
        description:
          'Solo editar si necesitás ajustar diseño o parámetros técnicos de esta página o landing.',
      },
      fields: [
        {
          type: 'collapsible',
          label: 'Avanzado / Diseño (Colores base de la página)',
          admin: {
            initCollapsed: true,
            description:
              'Personalizá los colores base de fondo, títulos, textos y acento para esta página o landing.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'backgroundColor',
                  type: 'select',
                  enumName: 'enum_pg_bg',
                  label: 'Color de Fondo de la Página',
                  defaultValue: 'blancoHumo',
                  options: [
                    { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                    { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                  ],
                  admin: {
                    width: '25%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
                {
                  name: 'headingColor',
                  type: 'select',
                  enumName: 'enum_pg_hdg',
                  label: 'Color Base de Títulos',
                  defaultValue: 'grisOscuro',
                  options: [
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                    { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                  ],
                  admin: {
                    width: '25%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
                {
                  name: 'textColor',
                  type: 'select',
                  enumName: 'enum_pg_txt',
                  label: 'Color Base de Textos',
                  defaultValue: 'grisOscuro',
                  options: [
                    { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                    { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                    { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                  ],
                  admin: {
                    width: '25%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
                {
                  name: 'accentColor',
                  type: 'select',
                  enumName: 'enum_pg_acc',
                  label: 'Color de Acento Principal',
                  defaultValue: 'azul',
                  options: [
                    { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                    { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                  ],
                  admin: {
                    width: '25%',
                    components: {
                      Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Bloques de Contenido de la Página',
      required: true,
      blocks: [
        HeroBlock,
        ServicesBlock,
        RepresentationsBlock,
        DistributionBlock,
        PartnersBlock,
        ContactBlock,
        FAQBlock,
        TestimonialsBlock,
        CtaBannerBlock,
        StatsBlock,
        GalleryBlock,
        TimelineBlock,
        RichTextBlock,
        PromovereAnimCounterBlock,
        CommunityHeroBlock,
        CommunityCommercialToolsBlock,
        CommunityPromotionsPreviewBlock,
        CommunitySmartToolsBlock,
        CommunityFeaturedProductsBlock,
        CommunityNewsBlogBlock,
        CommunityPressMediaBlock,
        CommunityWhatsAppBlock,
        CommunityLandingBlock,
        FullWidthImageBlock,
        ImpactBannerBlock,
        PartnersMarqueeBlock,
        BlogBlock,
        PressBlock,
        PrMetricsBlock,
        PressCtaBannerBlock,
        CommunityTradeBannerBlock,
        CommunityRepsGridBlock,
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'seoReady',
      type: 'ui',
      label: 'SEO Ready',
      admin: {
        components: {
          Cell: '/components/admin/SeoAeoServerCells#SeoReadyServerCell',
          Field: '/components/admin/SeoAeoAuditCells#SeoAeoHiddenField',
        },
      },
    },
    {
      name: 'aeoReady',
      type: 'ui',
      label: 'AEO Ready',
      admin: {
        components: {
          Cell: '/components/admin/SeoAeoServerCells#AeoReadyServerCell',
          Field: '/components/admin/SeoAeoAuditCells#SeoAeoHiddenField',
        },
      },
    },
    {
      type: 'collapsible',
      label: 'Optimización AEO y Diagnóstico SEO/AEO',
      admin: {
        initCollapsed: true,
        description:
          'Completá el resumen directo, puntos clave y Q&A de apoyo para Answer Engine Optimization. Los metadatos SEO (título, meta descripción e imagen OG) se editan en la pestaña "SEO".',
      },
      fields: [
        {
          name: 'seoAeoAuditSummary',
          type: 'ui',
          admin: {
            components: {
              Field: '/components/admin/SeoAeoAuditCells#PagesSeoAeoBanner',
            },
          },
        },
        {
          name: 'aeo',
          type: 'group',
          label: 'Campos AEO (Answer Engine Optimization)',
          fields: [
            {
              name: 'summary',
              type: 'textarea',
              label: 'Resumen / Respuesta Directa (AEO)',
              admin: {
                description:
                  'Respuesta clara y concisa (ideal 50–260 caracteres) sobre qué ofrece esta página para motores de respuesta e IA.',
              },
            },
            {
              name: 'targetQuery',
              type: 'text',
              label: 'Consulta Principal del Sector que Responde',
              admin: {
                description:
                  'Ej: "¿Cómo trabaja Promovêre la representación de hoteles y destinos en LATAM?"',
              },
            },
            {
              name: 'keyTakeaways',
              type: 'array',
              label: 'Puntos Clave Estructurados',
              labels: {
                singular: 'Punto Clave',
                plural: 'Puntos Clave',
              },
              fields: [
                {
                  name: 'point',
                  type: 'text',
                  label: 'Punto Clave',
                  required: true,
                },
              ],
              admin: { initCollapsed: true },
            },
            {
              name: 'faqs',
              type: 'array',
              label: 'Preguntas y Respuestas de Apoyo AEO (Opcional)',
              labels: {
                singular: 'Pregunta AEO',
                plural: 'Preguntas AEO',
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
                  label: 'Respuesta Directa',
                  required: true,
                },
              ],
              admin: { initCollapsed: true },
            },
          ],
        },
      ],
    },
  ],
}
