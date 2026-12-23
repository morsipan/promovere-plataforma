import crypto from 'crypto'
import type { Access, CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import {
  buildDefault20PageTemplate,
  buildDefaultCoverTeasers,
} from '../../lib/magazineTemplate'
import { canAccessMagazine } from '../../lib/magazineAccess'

/**
 * Control de visibilidad y acceso estricto al Project Manager, Lucas (admin) y
 * correos autorizados en servidor. Ningún otro rol (editor, gestor, mayorista, minorista)
 * ni usuario público puede ver ni operar esta colección.
 */
const onlyMagazineManagers: Access = ({ req: { user } }) => canAccessMagazine(user as any)

const validateOptionalUrl = (val: unknown): true | string => {
  if (val === null || val === undefined || String(val).trim() === '') return true
  const str = String(val).trim()
  if (!/^https?:\/\//i.test(str)) {
    return 'Ingresá una URL válida que comience con https:// o http://.'
  }
  try {
    new URL(str)
    return true
  } catch {
    return 'La URL ingresada no tiene un formato válido.'
  }
}

export const MagazineEditions: CollectionConfig = {
  slug: 'magazine-editions',
  labels: {
    singular: 'Edición Magazine Virtual',
    plural: 'Magazine Virtual',
  },
  defaultSort: '-updatedAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['coverImage', 'title', 'editionNumber', 'periodLabel', 'status', 'publishState', 'updatedAt'],
    group: 'News',
    hidden: ({ user }) => !canAccessMagazine(user as any),
    description:
      'Módulo aislado de Magazine Virtual (exclusivo Project Manager / Lucas). Gestioná las 20 páginas de la revista táctil (portada con nota central, páginas por destino y páginas publicitarias) con vista previa en vivo y previsualización independiente en /magazine-preview.',
  },
  access: {
    read: onlyMagazineManagers,
    create: onlyMagazineManagers,
    update: onlyMagazineManagers,
    delete: onlyMagazineManagers,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        if (
          data &&
          !req?.context?.isMagazinePublish &&
          originalDoc?.publishState === 'published_ready'
        ) {
          data.publishState = 'needs_republish'
        }
        if (data) {
          const shareEnabled = Boolean(data.publicShareEnabled)
          const existingToken =
            (typeof data.publicShareToken === 'string' && data.publicShareToken.trim()) ||
            (typeof originalDoc?.publicShareToken === 'string' &&
              originalDoc.publicShareToken.trim()) ||
            ''
          if (shareEnabled && !existingToken) {
            data.publicShareToken = crypto.randomBytes(12).toString('hex')
          }
        }
        return data
      },
    ],
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/magazine-preview')
          if (doc?.publicShareToken) {
            revalidatePath(`/magazine/share/${doc.publicShareToken}`)
          }
        } catch {}
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/magazine-preview')
          if (doc?.publicShareToken) {
            revalidatePath(`/magazine/share/${doc.publicShareToken}`)
          }
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Edición',
      required: true,
      defaultValue: 'Promovêre Magazine — Edición Especial Trade LATAM',
      admin: {
        placeholder: 'Ej: Promovêre Magazine — Temporada Caribe & Brasil',
      },
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Bajada / Editorial de Portada',
      admin: {
        rows: 2,
        description: 'Resumen breve que acompaña el título principal en la portada del Magazine.',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen de Tapa / Portada Full-Bleed (Media)',
      admin: {
        description:
          'Fotografía principal a sangre completa de la Página 1 (estilo tapa de revista Rolling Stone). Si queda vacía, usa la imagen de la Página 1 o la de la nota central vinculada.',
      },
    },
    {
      name: 'coverTeasers',
      type: 'array',
      label: 'Titulares y Avances de Tapa (Portada Estilo Revista)',
      labels: {
        singular: 'Avance de Tapa',
        plural: 'Avances de Tapa',
      },
      maxRows: 6,
      defaultValue: () => buildDefaultCoverTeasers(),
      admin: {
        description:
          'Titulares secundarios que aparecen sobre la Portada (Página 1) anticipando los destinos y temas interiores. Cada avance puede saltar directo a una página interior o abrir una nota del Blog.',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'kicker',
              type: 'text',
              label: 'Volanta / Destino',
              admin: {
                width: '35%',
                placeholder: 'Ej: CARIBE MEXICANO, BRASIL, ESPECIAL',
              },
            },
            {
              name: 'headline',
              type: 'text',
              label: 'Titular de Avance en Tapa',
              required: true,
              admin: {
                width: '65%',
                placeholder: 'Ej: Nuevas propuestas all-inclusive y claves comerciales',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'accentColor',
              type: 'select',
              enumName: 'enum_mag_teaser_col',
              label: 'Color de Volanta',
              defaultValue: 'green',
              options: [
                { label: 'Verde Corporativo (#3cac59)', value: 'green' },
                { label: 'Azul Brillante (#1b87c7)', value: 'blue' },
                { label: 'Blanco (#ffffff)', value: 'white' },
              ],
              admin: { width: '35%' },
            },
            {
              name: 'targetPageNumber',
              type: 'number',
              label: 'Saltar a Página Interior (Nº)',
              min: 2,
              max: 40,
              admin: {
                width: '25%',
                placeholder: 'Ej: 4',
                description: 'Página destino al hacer clic.',
              },
            },
            {
              name: 'blogPost',
              type: 'relationship',
              relationTo: 'blog-posts',
              label: 'Nota del Blog (Opcional)',
              admin: {
                width: '40%',
                description: 'Enlace alternativo si no apunta a una página interior.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'editorialNote',
      type: 'textarea',
      label: 'Nota Editorial / Introducción (Opcional)',
      admin: {
        rows: 3,
        description: 'Texto breve de bienvenida o curaduría editorial para la edición.',
      },
    },
    // Vista previa visual en vivo por página (reactiva con useFormFields)
    {
      name: 'livePagePreview',
      type: 'ui',
      label: 'Vista Previa Visual en Vivo (Página por Página)',
      admin: {
        components: {
          Field: '/components/admin/MagazineLivePagePreviewField#MagazineLivePagePreviewField',
        },
      },
    },
    // Estructura principal paginada de 20 páginas (Revista Táctil / Flipbook)
    {
      name: 'pages',
      type: 'array',
      label: 'Páginas de la Revista (Plantilla 20 Páginas)',
      labels: {
        singular: 'Página de Revista',
        plural: 'Páginas de Revista',
      },
      defaultValue: () => buildDefault20PageTemplate(),
      admin: {
        description:
          'Cada fila corresponde a una hoja de la revista táctil (Página 1 = Portada / Nota Central, páginas de Publicidad y páginas por Destino). Podés arrastrar para reordenar y ver los cambios en tiempo real en la vista previa superior.',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'pageNumber',
              type: 'number',
              label: 'Nº Página',
              min: 1,
              max: 40,
              admin: {
                width: '15%',
                description: 'Ej: 1 a 20',
              },
            },
            {
              name: 'pageType',
              type: 'select',
              enumName: 'enum_mag_page_type',
              label: 'Tipo de Página',
              required: true,
              defaultValue: 'destination',
              options: [
                { label: 'Portada (Nota Central)', value: 'cover' },
                { label: 'Destino / Editorial', value: 'destination' },
                { label: 'Página Publicitaria', value: 'ad' },
                { label: 'Editorial / Sumario', value: 'editorial' },
              ],
              admin: { width: '35%' },
            },
            {
              name: 'destinationLabel',
              type: 'text',
              label: 'Destino / Etiqueta de Sección',
              admin: {
                width: '50%',
                placeholder: 'Ej: Caribe Mexicano, Brasil, Grecia, Islas Caimán, Espacio Partner',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'sourceType',
              type: 'select',
              enumName: 'enum_mag_page_src',
              label: 'Origen del Contenido',
              defaultValue: 'editorial_blog',
              options: [
                { label: 'Nota de Blog / Editorial del Sitio', value: 'editorial_blog' },
                { label: 'PDF de Diseño (InDesign / Maquetación)', value: 'pdf_design' },
                { label: 'Imagen Directa / Creatividad (Media)', value: 'direct_image' },
              ],
              admin: {
                width: '60%',
                description:
                  'Elegí si esta hoja se arma desde un posteo del Blog, un PDF subido desde diseño o una imagen directa de Media.',
              },
            },
            {
              name: 'pdfPageIndex',
              type: 'number',
              label: 'Hoja del PDF (Nº)',
              defaultValue: 1,
              min: 1,
              max: 100,
              admin: {
                width: '40%',
                condition: (_, siblingData) => siblingData?.sourceType === 'pdf_design',
                description: 'Página específica a tomar si el PDF tiene varias hojas.',
              },
            },
          ],
        },
        {
          name: 'pdfFile',
          type: 'upload',
          relationTo: 'media',
          label: 'Archivo PDF de Diseño (Media)',
          admin: {
            condition: (_, siblingData) => siblingData?.sourceType === 'pdf_design',
            description:
              'Subí un archivo PDF (ej. tapa o pliego diseñado en InDesign). Se previsualiza en borrador y se convierte a imagen de página al ejecutar "Publicar / Generar Edición Final".',
          },
        },
        {
          name: 'blogPost',
          type: 'relationship',
          relationTo: 'blog-posts',
          label: 'Nota del Blog Vinculada (Opcional)',
          admin: {
            condition: (_, siblingData) =>
              siblingData?.pageType !== 'ad' && siblingData?.sourceType !== 'pdf_design',
            description:
              'Vinculá una nota existente de Blog (ej. nota central en Portada o nota 4 en Destino). Si dejás título, bajada o imagen vacíos, hereda los de la nota.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'adBrand',
              type: 'text',
              label: 'Marca / Campaña Publicitaria',
              admin: {
                width: '60%',
                condition: (_, siblingData) => siblingData?.pageType === 'ad',
                placeholder: 'Ej: Cadena Hotelera / Destino Partner',
              },
            },
            {
              name: 'adStatus',
              type: 'select',
              enumName: 'enum_mag_page_ad_st',
              label: 'Estado del Espacio',
              defaultValue: 'active',
              options: [
                { label: 'Activo (Publicado)', value: 'active' },
                { label: 'Disponible (Espacio reservable)', value: 'available' },
                { label: 'Pausado', value: 'paused' },
              ],
              admin: {
                width: '40%',
                condition: (_, siblingData) => siblingData?.pageType === 'ad',
              },
            },
          ],
        },
        {
          name: 'title',
          type: 'text',
          label: 'Titular de Página',
          admin: {
            placeholder: 'Titular principal visible en la hoja (Baloo Da 2)',
          },
        },
        {
          name: 'subtitle',
          type: 'textarea',
          label: 'Bajada / Subtítulo',
          admin: {
            rows: 2,
          },
        },
        {
          name: 'body',
          type: 'textarea',
          label: 'Texto Editorial de Página (Opcional)',
          admin: {
            rows: 3,
            condition: (_, siblingData) => siblingData?.pageType !== 'ad',
          },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen de Página / Creatividad (Media)',
          admin: {
            description:
              'Imagen principal de la hoja (o pieza gráfica publicitaria) desde la biblioteca Media.',
          },
        },
        {
          name: 'videoFile',
          type: 'upload',
          relationTo: 'media',
          label: 'Video Embebido en Página (Opcional · MP4/WebM desde Media)',
          admin: {
            description:
              'Video opcional servido desde Media (/api/media/file/[filename]). Se pausa automáticamente al pasar de página para no pisar audios ni bloquear el giro de hoja.',
          },
        },
        {
          name: 'hotspots',
          type: 'array',
          label: 'Zonas / Elementos Clicables sobre la Página',
          labels: {
            singular: 'Zona Interactiva',
            plural: 'Zonas Interactivas',
          },
          admin: {
            initCollapsed: true,
            description:
              'Definí áreas sobre la hoja (página completa, media página superior/inferior o coordenadas % X/Y/Ancho/Alto) indicando si tienen enlace de destino externo o no. Se previsualizan en vivo arriba.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Etiqueta / Nombre de la Zona',
                  admin: {
                    width: '50%',
                    placeholder: 'Ej: Banner Superior, Botón Campaña, Logo Partner',
                  },
                },
                {
                  name: 'zoneType',
                  type: 'select',
                  enumName: 'enum_mag_hs_zone',
                  label: 'Tipo de Área',
                  defaultValue: 'custom',
                  options: [
                    { label: 'Página Completa (100%)', value: 'full_page' },
                    { label: 'Media Página Superior (50%)', value: 'top_half' },
                    { label: 'Media Página Inferior (50%)', value: 'bottom_half' },
                    { label: 'Área Personalizada (% X / Y / Ancho / Alto)', value: 'custom' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'x',
                  type: 'number',
                  label: 'X (%)',
                  defaultValue: 10,
                  min: 0,
                  max: 100,
                  admin: {
                    width: '25%',
                    condition: (_, siblingData) => siblingData?.zoneType === 'custom',
                  },
                },
                {
                  name: 'y',
                  type: 'number',
                  label: 'Y (%)',
                  defaultValue: 15,
                  min: 0,
                  max: 100,
                  admin: {
                    width: '25%',
                    condition: (_, siblingData) => siblingData?.zoneType === 'custom',
                  },
                },
                {
                  name: 'width',
                  type: 'number',
                  label: 'Ancho (%)',
                  defaultValue: 80,
                  min: 1,
                  max: 100,
                  admin: {
                    width: '25%',
                    condition: (_, siblingData) => siblingData?.zoneType === 'custom',
                  },
                },
                {
                  name: 'height',
                  type: 'number',
                  label: 'Alto (%)',
                  defaultValue: 25,
                  min: 1,
                  max: 100,
                  admin: {
                    width: '25%',
                    condition: (_, siblingData) => siblingData?.zoneType === 'custom',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'hasLink',
                  type: 'checkbox',
                  label: 'Tiene destino / URL externa',
                  defaultValue: true,
                  admin: { width: '40%' },
                },
                {
                  name: 'showBadge',
                  type: 'checkbox',
                  label: 'Mostrar etiqueta visible en revista',
                  defaultValue: false,
                  admin: { width: '60%' },
                },
              ],
            },
            {
              name: 'url',
              type: 'text',
              label: 'URL de Destino (abre en pestaña nueva)',
              validate: validateOptionalUrl,
              admin: {
                condition: (_, siblingData) => Boolean(siblingData?.hasLink),
                placeholder: 'https://...',
                description:
                  'Se abrirá con target="_blank" rel="noopener noreferrer" sin interferir con el paso de página.',
              },
            },
          ],
        },
        {
          name: 'publishedImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Imagen Final Generada al Publicar (Automática)',
          admin: {
            readOnly: true,
            description:
              'Imagen procesada y almacenada en Media al presionar "Publicar / Generar Edición Final".',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'ctaLabel',
              type: 'text',
              label: 'Texto del Botón / CTA (Opcional)',
              admin: {
                width: '40%',
                placeholder: 'Ej: Leer nota central / Conocer campaña',
              },
            },
            {
              name: 'externalUrl',
              type: 'text',
              label: 'Enlace Externo Comercial / Editorial (Opcional)',
              validate: validateOptionalUrl,
              admin: {
                width: '60%',
                placeholder: 'https://...',
                description:
                  'Se abrirá en nueva pestaña (target="_blank" rel="noopener noreferrer").',
              },
            },
          ],
        },
      ],
    },
    // Bloques complementarios (conservados en colapsable para compatibilidad con estructura previa)
    {
      type: 'collapsible',
      label: 'Opciones Avanzadas (Notas Complementarias y Slots Adicionales)',
      admin: {
        initCollapsed: true,
        description:
          'Campos heredados de compatibilidad. La revista táctil utiliza prioritariamente las 20 páginas configuradas arriba.',
      },
      fields: [
        {
          name: 'articles',
          type: 'array',
          label: 'Notas y Bloques Complementarios',
          labels: {
            singular: 'Nota / Bloque',
            plural: 'Notas y Bloques',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'itemType',
                  type: 'select',
                  enumName: 'enum_mag_item_type',
                  label: 'Tipo de Contenido',
                  required: true,
                  defaultValue: 'blog_post',
                  options: [
                    { label: 'Nota existente del Blog', value: 'blog_post' },
                    { label: 'Bloque Destacado / Editorial', value: 'highlight' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'sectionTag',
                  type: 'text',
                  label: 'Sección / Etiqueta (Opcional)',
                  admin: { width: '30%' },
                },
                {
                  name: 'order',
                  type: 'number',
                  label: 'Orden',
                  min: 1,
                  admin: { width: '20%' },
                },
              ],
            },
            {
              name: 'blogPost',
              type: 'relationship',
              relationTo: 'blog-posts',
              label: 'Nota del Blog',
              admin: {
                condition: (_, siblingData) => siblingData?.itemType !== 'highlight',
              },
            },
            {
              name: 'featured',
              type: 'checkbox',
              label: 'Destacar como nota principal',
              defaultValue: false,
            },
            {
              name: 'customTitle',
              type: 'text',
              label: 'Título personalizado (Opcional)',
            },
            {
              name: 'customExcerpt',
              type: 'textarea',
              label: 'Bajada / Texto destacado (Opcional)',
              admin: { rows: 2 },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'customImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Imagen personalizada (Opcional)',
                  admin: { width: '50%' },
                },
                {
                  name: 'externalUrl',
                  type: 'text',
                  label: 'Enlace externo (Opcional)',
                  validate: validateOptionalUrl,
                  admin: {
                    width: '50%',
                    condition: (_, siblingData) => siblingData?.itemType === 'highlight',
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'adSlots',
          type: 'array',
          label: 'Espacios Publicitarios Adicionales',
          labels: {
            singular: 'Espacio Publicitario',
            plural: 'Espacios Publicitarios',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen / Creatividad (Media)',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Título / Marca (Opcional)',
                  admin: { width: '50%' },
                },
                {
                  name: 'alt',
                  type: 'text',
                  label: 'Texto Alternativo / Alt (Opcional)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'linkUrl',
              type: 'text',
              label: 'Enlace Externo (Opcional)',
              validate: validateOptionalUrl,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'placement',
                  type: 'select',
                  enumName: 'enum_mag_ad_place',
                  label: 'Ubicación',
                  required: true,
                  defaultValue: 'between_articles',
                  options: [
                    { label: 'Superior (Bajo Portada)', value: 'top' },
                    { label: 'Intercalado entre Notas', value: 'between_articles' },
                    { label: 'Cierre / Contratapa', value: 'bottom' },
                  ],
                  admin: { width: '40%' },
                },
                {
                  name: 'position',
                  type: 'number',
                  label: 'Posición / Orden',
                  required: true,
                  defaultValue: 1,
                  min: 1,
                  admin: { width: '25%' },
                },
                {
                  name: 'status',
                  type: 'select',
                  enumName: 'enum_mag_ad_st',
                  label: 'Estado',
                  required: true,
                  defaultValue: 'active',
                  options: [
                    { label: 'Activo', value: 'active' },
                    { label: 'Disponible', value: 'available' },
                    { label: 'Pausado', value: 'paused' },
                  ],
                  admin: { width: '35%' },
                },
              ],
            },
          ],
        },
      ],
    },
    // Campos en Sidebar
    {
      name: 'editionNumber',
      type: 'text',
      label: 'Número de Edición',
      defaultValue: 'Edición #01',
      admin: {
        position: 'sidebar',
        placeholder: 'Ej: Edición #01',
      },
    },
    {
      name: 'periodLabel',
      type: 'text',
      label: 'Período / Fecha',
      defaultValue: 'Edición Base · 20 Páginas',
      admin: {
        position: 'sidebar',
        placeholder: 'Ej: Mayo 2026',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug de Vista Previa',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        placeholder: 'ej-edicion-01',
        description:
          'Permite previsualizar esta edición directamente en /magazine-preview?edition=<slug>',
      },
    },
    {
      name: 'status',
      type: 'select',
      enumName: 'enum_mag_ed_st',
      label: 'Estado de la Edición',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Borrador (Solo PM)', value: 'draft' },
        { label: 'En Revisión (Solo PM)', value: 'review' },
        { label: 'Aprobada (Aislada)', value: 'approved' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Este módulo permanece aislado de la navegación pública hasta su habilitación formal.',
      },
    },
    {
      name: 'publishState',
      type: 'select',
      enumName: 'enum_mag_pub_st',
      label: 'Estado de Publicación Final',
      defaultValue: 'draft_only',
      options: [
        { label: 'Solo Borrador (Sin generar edición final)', value: 'draft_only' },
        { label: 'Edición Final Generada (Imágenes listas)', value: 'published_ready' },
        { label: 'Cambios en borrador sin publicar', value: 'needs_republish' },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Se actualiza automáticamente al ejecutar la acción explícita "Publicar / Generar Edición Final".',
      },
    },
    {
      name: 'lastPublishedAt',
      type: 'date',
      label: 'Última Publicación Final',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd/MM/yyyy HH:mm',
        },
      },
    },
    {
      name: 'publishedPagesCount',
      type: 'number',
      label: 'Páginas Convertidas',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'publishLog',
      type: 'textarea',
      label: 'Resumen de Última Publicación',
      admin: {
        position: 'sidebar',
        readOnly: true,
        rows: 3,
      },
    },
    {
      name: 'publicShareEnabled',
      type: 'checkbox',
      label: 'Habilitar enlace público compartible',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Al activar esta opción, la revista podrá compartirse mediante /magazine/share/<token> mostrando solo las páginas (sin barras ni menús).',
      },
    },
    {
      name: 'publicShareToken',
      type: 'text',
      label: 'Token de enlace público',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Se genera automáticamente al habilitar el enlace público o desde el botón Compartir en /magazine-preview.',
      },
    },
  ],
}
