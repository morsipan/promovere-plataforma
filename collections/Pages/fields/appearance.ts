import type { Field } from 'payload'

export interface AppearanceFieldOptions {
  defaultBackgroundColor?:
    | 'blancoHumo'
    | 'blanco'
    | 'grisOscuro'
    | 'verde'
    | 'azul'
    | 'transparente'
  defaultTheme?: 'light' | 'dark'
  defaultOverlayColor?: 'antracita' | 'negro' | 'azul' | 'verde' | 'blancoHumo'
  defaultOverlayIntensity?: number
  defaultOverlayOpacity?: 'ninguna' | 'sutil' | 'media' | 'intensa'
  defaultAccentColor?: 'azul' | 'verde' | 'grisOscuro' | 'blanco'
  defaultButtonColor?: 'azul' | 'verde' | 'blanco' | 'oscuro'
  defaultBadgeColor?: 'verde' | 'azul' | 'gris' | 'blanco'
}

/**
 * Grupo de campos estandarizado "Apariencia" para personalización no-code de bloques.
 * Permite cambiar colores de fondo, acentos de elementos (iconos, botones, badges)
 * y tema de contraste garantizando la coherencia visual con la marca Promovêre.
 */
export function createAppearanceField(options: AppearanceFieldOptions = {}): Field {
  const {
    defaultBackgroundColor = 'blancoHumo',
    defaultTheme = 'light',
    defaultOverlayColor = 'antracita',
    defaultOverlayIntensity,
    defaultOverlayOpacity = 'media',
    defaultAccentColor = 'azul',
    defaultButtonColor = 'azul',
    defaultBadgeColor = 'verde',
  } = options

  const legacyIntensityMap: Record<string, number> = {
    ninguna: 0,
    sutil: 25,
    media: 50,
    intensa: 75,
  }
  const resolvedDefaultIntensity =
    typeof defaultOverlayIntensity === 'number'
      ? Math.min(95, Math.max(0, Math.round(defaultOverlayIntensity)))
      : (legacyIntensityMap[defaultOverlayOpacity] ?? 50)

  return {
    name: 'appearance',
    type: 'group',
    label: 'Avanzado / Diseño',
    admin: {
      description:
        'Solo editar si necesitás ajustar colores de marca, capa sobre fondo o parámetros visuales.',
    },
    fields: [
      {
        type: 'collapsible',
        label: 'Avanzado / Diseño (Colores, contraste, capa sobre fondo)',
        admin: {
          initCollapsed: true,
          description:
            'Solo editar si necesitás ajustar diseño o parámetros técnicos de esta sección.',
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'backgroundColor',
                type: 'select',
                enumName: 'enum_app_bg',
                label: 'Color de Fondo de Sección',
                defaultValue: defaultBackgroundColor,
                required: true,
                options: [
                  { label: 'Blanco Humo (#f9f9f9)', value: 'blancoHumo' },
                  { label: 'Blanco Puro (#ffffff)', value: 'blanco' },
                  { label: 'Gris Antracita (#4d4e4f)', value: 'grisOscuro' },
                  { label: 'Verde Corporativo (#3cac59)', value: 'verde' },
                  { label: 'Azul Brillante (#1b87c7)', value: 'azul' },
                  { label: 'Transparente', value: 'transparente' },
                ],
                admin: {
                  width: '50%',
                  components: {
                    Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                  },
                },
              },
              {
                name: 'theme',
                type: 'select',
                enumName: 'enum_app_theme',
                label: 'Contraste de Textos',
                defaultValue: defaultTheme,
                required: true,
                options: [
                  {
                    label: 'Claro (Textos oscuros #4d4e4f)',
                    value: 'light',
                  },
                  {
                    label: 'Oscuro (Textos claros #ffffff)',
                    value: 'dark',
                  },
                ],
                admin: {
                  width: '50%',
                },
              },
              {
                name: 'overlayOpacity',
                type: 'select',
                enumName: 'enum_app_ovl',
                label: 'Filtro sobre Foto (Anterior)',
                defaultValue: defaultOverlayOpacity,
                options: [
                  { label: 'Ninguna (0%)', value: 'ninguna' },
                  { label: 'Sutil (25%)', value: 'sutil' },
                  { label: 'Media (50%)', value: 'media' },
                  { label: 'Intensa (75%)', value: 'intensa' },
                ],
                admin: {
                  hidden: true,
                },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'overlayColor',
                type: 'text',
                label: 'Color de la capa sobre fondo',
                defaultValue: defaultOverlayColor,
                admin: {
                  width: '50%',
                  components: {
                    Field: '/components/admin/OverlayColorPicker#OverlayColorPicker',
                  },
                  description:
                    'Color individual de la capa superpuesta sobre el fondo de este bloque.',
                },
              },
              {
                name: 'overlayIntensity',
                type: 'number',
                label: 'Intensidad de la capa sobre fondo (0% a 95%)',
                min: 0,
                max: 95,
                defaultValue: resolvedDefaultIntensity,
                admin: {
                  width: '50%',
                  components: {
                    Field: '/components/admin/OverlayIntensitySlider#OverlayIntensitySlider',
                  },
                  description:
                    '0% desactiva la capa por completo; máximo 95% para preservar visibilidad del fondo.',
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
                enumName: 'enum_app_acc',
                label: 'Color de Acento & Iconos',
                defaultValue: defaultAccentColor,
                options: [
                  { label: 'Azul Brillante', value: 'azul' },
                  { label: 'Verde Corporativo', value: 'verde' },
                  { label: 'Gris Antracita', value: 'grisOscuro' },
                  { label: 'Blanco Puro', value: 'blanco' },
                ],
                admin: {
                  width: '33%',
                  components: {
                    Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                  },
                },
              },
              {
                name: 'buttonColor',
                type: 'select',
                enumName: 'enum_app_btn',
                label: 'Color del Botón Principal',
                defaultValue: defaultButtonColor,
                options: [
                  { label: 'Azul Brillante', value: 'azul' },
                  { label: 'Verde Corporativo', value: 'verde' },
                  { label: 'Blanco Puro', value: 'blanco' },
                  { label: 'Gris Antracita', value: 'oscuro' },
                ],
                admin: {
                  width: '33%',
                  components: {
                    Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                  },
                },
              },
              {
                name: 'badgeColor',
                type: 'select',
                enumName: 'enum_app_bdg',
                label: 'Color de la Etiqueta',
                defaultValue: defaultBadgeColor,
                options: [
                  { label: 'Verde Corporativo', value: 'verde' },
                  { label: 'Azul Brillante', value: 'azul' },
                  { label: 'Gris Antracita', value: 'gris' },
                  { label: 'Blanco Puro', value: 'blanco' },
                ],
                admin: {
                  width: '34%',
                  components: {
                    Field: '/components/admin/BrandColorPicker#BrandColorPicker',
                  },
                },
              },
            ],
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
                'Elegí visualmente un fondo vectorial del repositorio de marca para esta sección, banner o hero. Si además subís una fotografía abajo, la fotografía tiene prioridad.',
            },
          },
          {
            name: 'backgroundImage',
            type: 'upload',
            relationTo: 'media',
            label: 'Fotografía de Fondo (Arrastrar y soltar)',
            admin: {
              description:
                'Subí una foto de fondo opcional para esta sección. Se aplicará con cobertura total y capa de contraste.',
            },
          },
        ],
      },
    ],
  }
}
