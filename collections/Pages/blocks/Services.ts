import type { Block } from 'payload'
import { createModuleHelpField } from '../fields/moduleHelp'
import { createAppearanceField } from '../fields/appearance'

export const ServicesBlock: Block = {
  slug: 'services',
  labels: {
    singular: 'Servicios 360° (Soluciones Comerciales)',
    plural: 'Servicios 360°',
  },
  fields: [
    createModuleHelpField('services'),
    createAppearanceField({
      defaultBackgroundColor: 'blancoHumo',
      defaultTheme: 'light',
    }),
    {
      name: 'badge',
      type: 'text',
      label: 'Badge / Etiqueta',
      defaultValue: 'Nuestros Servicios',
    },
    {
      name: 'title',
      type: 'text',
      label: 'Título de la Sección',
      defaultValue: 'Solución integral para tu marca turística',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Subtítulo',
      defaultValue:
        'Ecosistema estratégico 360° para comercializar, posicionar y expandir marcas turísticas internacionales en el trade y público final de América Latina.',
    },
    {
      name: 'servicesList',
      type: 'array',
      label: 'Listado de Servicios',
      minRows: 1,
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Título del Servicio',
          required: true,
        },
        {
          name: 'subtitle',
          type: 'text',
          label: 'Subtítulo / Tagline',
        },
        {
          name: 'slug',
          type: 'text',
          label: 'Slug / Enlace opcional',
          admin: {
            description: 'Opcional. Identificador interno o URL de referencia del servicio.',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Descripción detallada',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen de Branding / Elemento Visual',
              admin: {
                width: '50%',
                description:
                  'Cargá aquí el elemento de branding o ilustración característica de Promovêre. Si no se carga nada ni se elige ícono, la tarjeta no ocupará espacio visual en la cabecera.',
              },
            },
            {
              name: 'icon',
              type: 'select',
              label: 'Ícono Representativo (Alternativa si no hay imagen)',
              defaultValue: 'none',
              options: [
                { label: 'Ninguno (Sin ícono ni espacio reservado)', value: 'none' },
                { label: 'Maletín / Negocios (Briefcase)', value: 'Briefcase' },
                { label: 'Megáfono / Marketing (Megaphone)', value: 'Megaphone' },
                { label: 'Usuarios / Comunidad (Users)', value: 'Users' },
                { label: 'Capacitación / Academia (GraduationCap)', value: 'GraduationCap' },
                { label: 'Brújula / Producto Turístico (Compass)', value: 'Compass' },
                { label: 'Calendario / Eventos (Calendar)', value: 'Calendar' },
                { label: 'Crecimiento / Ventas (TrendingUp)', value: 'TrendingUp' },
                { label: 'Globo / Red Internacional (Globe)', value: 'Globe' },
                { label: 'Estrella / Calidad (Star)', value: 'Star' },
                { label: 'Edificio / Hotelería (Building2)', value: 'Building2' },
                { label: 'Avión / Viajes (Plane)', value: 'Plane' },
                { label: 'Apretón de Manos / Alianzas (Handshake)', value: 'Handshake' },
                { label: 'Escudo / Confianza (ShieldCheck)', value: 'ShieldCheck' },
                { label: 'Premio / Liderazgo (Award)', value: 'Award' },
                { label: 'Destello / Innovación (Sparkles)', value: 'Sparkles' },
                { label: 'Mapa / Destinos (MapPin)', value: 'MapPin' },
                { label: 'Corazón / Pasión (Heart)', value: 'Heart' },
                { label: 'Teléfono / Soporte (Phone)', value: 'Phone' },
                { label: 'Etiqueta / Tarifas (Tag)', value: 'Tag' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'customIcon',
          type: 'upload',
          relationTo: 'media',
          label: 'Ícono SVG / PNG Personalizado (Opcional)',
          admin: {
            description:
              'Subí un archivo SVG o PNG pequeño si deseas un ícono personalizado dentro del recuadro estándar.',
          },
        },
        {
          name: 'highlights',
          type: 'array',
          label: 'Puntos Destacados / Entregables',
          fields: [
            {
              name: 'item',
              type: 'text',
              label: 'Punto destacado',
              required: true,
            },
          ],
          admin: { initCollapsed: true },
        },
      ],
      admin: { initCollapsed: true },
    },
  ],
}
