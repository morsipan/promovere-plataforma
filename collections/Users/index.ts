import type { Access, CollectionConfig, Where } from 'payload'
import { syncUserToNotion } from '../../lib/notionSync'
import { sendApprovalWelcomeEmail } from '../../lib/gmailMailer'

export type UserRole = 'admin' | 'editor' | 'gestor' | 'mayorista' | 'minorista'

/**
 * Control de Acceso Estricto para el Panel de Administración (/admin):
 * Únicamente los usuarios con roles 'admin' y 'editor' están autorizados
 * a iniciar sesión y visualizar el CMS interno de Promovêre.
 */
export const canAccessAdmin = ({ req: { user } }: { req: { user?: any } }): boolean => {
  return Boolean(user?.role && ['admin', 'editor'].includes(user.role))
}

export const isAdmin: Access = ({ req: { user } }) => {
  return Boolean(user?.role === 'admin')
}

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (['admin', 'editor'].includes(user.role)) return true
  const query: Where = {
    id: {
      equals: user.id,
    },
  }
  return query
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Agente / Usuario',
    plural: 'Agentes y Usuarios',
  },
  auth: {
    // Autenticación nativa segura con token JWT (hasta 30 días para "Recordar cuenta") y protección contra fuerza bruta
    tokenExpiration: 60 * 60 * 24 * 30, // 30 días
    maxLoginAttempts: 5,
    lockTime: 600000, // 10 minutos de bloqueo preventivo
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'agencyName', 'role', 'country', 'createdAt'],
    group: 'CRM - Agentes y Gestión',
    description:
      'Gestión centralizada de agentes comerciales, credenciales, etiquetas CRM y permisos de acceso para el equipo interno y la Comunidad Promovêre.',
  },
  access: {
    // Restricción de acceso estricta: Solo admin y editor pueden iniciar sesión en /admin
    admin: canAccessAdmin,
    // Lectura de perfiles: admin y editor ven todos; mayoristas/minoristas solo su propio perfil
    read: isAdminOrSelf,
    // Creación: admin y editor pueden dar de alta cualquier rol; registros de la comunidad permitidos
    create: ({ req: { user } }) => {
      if (user) return ['admin', 'editor'].includes(user.role)
      return true
    },
    // Actualización de perfil
    update: isAdminOrSelf,
    // Eliminación restringida a Administrador
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data

        // Blindaje anti-escalada y protección de cuenta Project Manager
        const targetEmail = String(data.email || originalDoc?.email || '').toLowerCase()
        if (targetEmail === 'projectmanager@promovere.com.ar') {
          data.role = 'admin'
        } else if (
          data.role &&
          originalDoc?.role &&
          data.role !== originalDoc.role &&
          req?.user &&
          req.user.role !== 'admin'
        ) {
          // Ningún usuario no-admin puede alterar roles ni escalar privilegios
          data.role = originalDoc.role
        }

        // Sincronizar nombre completo <-> firstName/lastName
        if ((!data.name || !String(data.name).trim()) && (data.firstName || data.lastName)) {
          data.name = [data.firstName, data.lastName].filter(Boolean).join(' ').trim()
        } else if (data.name && !data.firstName && !data.lastName) {
          const parts = String(data.name).trim().split(/\s+/)
          data.firstName = parts[0] || ''
          data.lastName = parts.slice(1).join(' ')
        }

        // Sincronizar agencyName <-> company (compatibilidad con portal Comunidad)
        if (data.agencyName && !data.company) {
          data.company = data.agencyName
        } else if (data.company && !data.agencyName) {
          data.agencyName = data.company
        }

        // Sincronizar whatsapp <-> phone
        if (data.whatsapp && !data.phone) {
          data.phone = data.whatsapp
        } else if (data.phone && !data.whatsapp) {
          data.whatsapp = data.phone
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (!doc) return doc

        // 1. Disparo automático de correo de bienvenida diferenciado (Mayorista vs Minorista)
        //    cuando el estado cambia de 'pending' a 'approved' (omitido si viene de /activar-cuenta que envía Correo 2)
        if (
          operation === 'update' &&
          !req.context?.skipApprovalWelcomeEmail &&
          previousDoc?.approvalStatus === 'pending' &&
          doc.approvalStatus === 'approved' &&
          doc.email
        ) {
          void sendApprovalWelcomeEmail({
            to: doc.email,
            firstName: doc.firstName || (doc.name ? String(doc.name).split(' ')[0] : ''),
            role: doc.role,
            agencyName: doc.agencyName || doc.company,
          }).catch((err) => {
            console.error('[Users afterChange] Error enviando email de bienvenida:', err)
          })
        }

        if (req.context?.skipNotionSync) return doc

        try {
          const result = await syncUserToNotion({
            id: doc.id,
            email: doc.email,
            name: doc.name,
            firstName: doc.firstName,
            lastName: doc.lastName,
            agencyName: doc.agencyName,
            company: doc.company,
            whatsapp: doc.whatsapp,
            phone: doc.phone,
            country: doc.country,
            role: doc.role,
            interests: doc.interests,
            tags: doc.tags,
            approvalStatus: doc.approvalStatus,
            registeredAt: doc.registeredAt || doc.createdAt,
            notionPageId: doc.notionPageId,
          })

          if (
            result.status === 'created' &&
            result.notionPageId &&
            result.notionPageId !== doc.notionPageId &&
            req.payload
          ) {
            await req.payload.update({
              collection: 'users',
              id: doc.id,
              data: { notionPageId: result.notionPageId },
              overrideAccess: true,
              context: { ...req.context, skipNotionSync: true },
            })
          }
        } catch (err) {
          console.error('[Users afterChange] Error en Notion sync:', err)
        }

        return doc
      },
    ],
    afterRead: [
      async ({ doc, req }) => {
        if (doc && doc.avatar && typeof doc.avatar === 'number' && req?.payload) {
          try {
            const media = await req.payload.findByID({
              collection: 'media',
              id: doc.avatar,
              depth: 0,
            })
            if (media) {
              doc.avatar = media
            }
          } catch {
            // Keep original doc if findByID fails
          }
        }
        if (doc && doc.agencyLogo && typeof doc.agencyLogo === 'number' && req?.payload) {
          try {
            const media = await req.payload.findByID({
              collection: 'media',
              id: doc.agencyLogo,
              depth: 0,
            })
            if (media) {
              doc.agencyLogo = media
            }
          } catch {
            // Keep original doc if findByID fails
          }
        }
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'firstName',
          type: 'text',
          label: 'Nombre',
          admin: { width: '50%' },
        },
        {
          name: 'lastName',
          type: 'text',
          label: 'Apellido',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'name',
      type: 'text',
      label: 'Nombre y Apellido (Título completo)',
      required: true,
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto de Perfil / Avatar',
      admin: {
        description: 'Foto de perfil o avatar del usuario para el portal privado de la Comunidad.',
      },
    },
    {
      name: 'role',
      type: 'select',
      label: 'Rol de Usuario',
      required: true,
      defaultValue: 'minorista',
      options: [
        {
          label: 'Administrador (admin)',
          value: 'admin',
        },
        {
          label: 'Editor de Contenidos (editor)',
          value: 'editor',
        },
        {
          label: 'Gestor Portal Trade (gestor)',
          value: 'gestor',
        },
        {
          label: 'Operador Mayorista (mayorista)',
          value: 'mayorista',
        },
        {
          label: 'Agencia Minorista (minorista)',
          value: 'minorista',
        },
      ],
      access: {
        // Blindaje de Seguridad: Solo un Administrador puede modificar roles o elevar privilegios
        update: ({ req: { user } }) => Boolean(user?.role === 'admin'),
      },
      admin: {
        description:
          'Define los permisos del usuario. Roles "admin" y "editor" tienen acceso a /admin. Roles "mayorista" y "minorista" acceden exclusivamente al portal privado de la Comunidad.',
      },
    },
    {
      name: 'agendaUrl',
      type: 'text',
      label: 'Link de Mi Agenda Personal (Uso Interno)',
      access: {
        // Estrictamente aislado al equipo interno (admin / editor); jamás expuesto a mayoristas o minoristas
        read: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
        update: ({ req: { user }, id }) =>
          Boolean(
            user &&
              (user.role === 'admin' ||
                (user.role === 'editor' && String(user.id) === String(id))),
          ),
      },
      validate: (val: unknown) => {
        if (val === null || val === undefined || String(val).trim() === '') return true
        const str = String(val).trim()
        if (!/^https?:\/\//i.test(str)) {
          return 'Ingresá una URL válida que comience con https:// o http://.'
        }
        try {
          new URL(str)
          return true
        } catch {
          return 'La URL de agenda no tiene un formato válido.'
        }
      },
      admin: {
        condition: (data) => Boolean(data?.role && ['admin', 'editor'].includes(data.role)),
        placeholder: 'https://calendar.google.com/... o https://calendly.com/...',
        description:
          'Acceso rápido privado a tu agenda personal (exclusivo para equipo interno admin/editor en /admin; nunca visible para agencias ni público).',
      },
    },
    {
      name: 'agendaQuickAccess',
      type: 'ui',
      admin: {
        condition: (data) => Boolean(data?.role && ['admin', 'editor'].includes(data.role)),
        components: {
          Field: '/components/admin/UserAgendaQuickAccessField#UserAgendaQuickAccessField',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'agencyName',
          type: 'text',
          label: 'Empresa / Agencia',
          admin: {
            width: '50%',
            placeholder: 'Nombre comercial de la agencia u operador',
          },
        },
        {
          name: 'whatsapp',
          type: 'text',
          label: 'WhatsApp',
          admin: {
            width: '50%',
            placeholder: '+54 9 11 ...',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'company',
          type: 'text',
          label: 'Razón Social / Agencia u Operador (legacy)',
          admin: {
            width: '50%',
            description: 'Se mantiene sincronizado automáticamente con Empresa / Agencia.',
          },
        },
        {
          name: 'phone',
          type: 'text',
          label: 'Teléfono Comercial (legacy)',
          admin: {
            width: '50%',
            description: 'Se mantiene sincronizado automáticamente con WhatsApp.',
          },
        },
      ],
    },
    {
      name: 'country',
      type: 'text',
      label: 'País de Operación',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'interests',
          type: 'select',
          hasMany: true,
          label: 'Intereses (Destinos y Segmentos)',
          options: [
            { label: 'Caribe / México', value: 'caribe' },
            { label: 'Brasil', value: 'brasil' },
            { label: 'Europa / Grecia y Turquía', value: 'europa' },
            { label: 'Estados Unidos', value: 'usa' },
            { label: 'Turismo de Lujo / Tailor Made', value: 'lujo' },
            { label: 'All Inclusive', value: 'all_inclusive' },
            { label: 'Solo Adultos', value: 'solo_adultos' },
            { label: 'Familiar', value: 'familiar' },
            { label: 'Grupos, MICE y Bodas', value: 'grupos_bodas' },
            { label: 'Circuitos y Experiencias', value: 'cruceros_circuitos' },
          ],
          admin: {
            width: '50%',
            description:
              'Selección múltiple: elegí 1, varios o todos los destinos/segmentos de interés comercial.',
          },
        },
        {
          name: 'tags',
          type: 'select',
          hasMany: true,
          label: 'Etiquetas CRM',
          options: [
            { label: 'Promo Select', value: 'promo_select' },
            { label: 'VIP / Cuenta Clave', value: 'vip' },
            { label: 'Top Producer', value: 'top_producer' },
            { label: 'Candidato FAMs', value: 'fams' },
            { label: 'Asistente Webinars', value: 'webinar_activo' },
            { label: 'Requiere Seguimiento', value: 'seguimiento' },
          ],
          admin: {
            width: '50%',
            description:
              'Selección múltiple de clasificación comercial CRM (independiente de intereses de destino).',
          },
        },
      ],
    },
    {
      name: 'approvalStatus',
      type: 'select',
      enumName: 'enum_users_approval_status',
      label: 'Estado de Aprobación Comercial',
      defaultValue: 'approved',
      options: [
        { label: 'Invitado (Importado de Notion / Pendiente de clave)', value: 'invited' },
        { label: 'Pendiente de validación (Registro web)', value: 'pending' },
        { label: 'Aprobado (Activo y habilitado)', value: 'approved' },
        { label: 'Rechazado / Inactivo', value: 'rejected' },
      ],
      access: {
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        position: 'sidebar',
        description:
          'Los usuarios "invited" o "pending" no pueden ingresar a /comunidad/dashboard hasta activar/aprobar su cuenta.',
      },
    },
    {
      name: 'activationToken',
      type: 'text',
      label: 'Token de Activación (Interno)',
      access: {
        read: () => false,
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        hidden: true,
      },
    },
    {
      name: 'activationTokenExpires',
      type: 'date',
      label: 'Vencimiento del Token de Activación',
      access: {
        read: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        hidden: true,
      },
    },
    {
      name: 'invitedAt',
      type: 'date',
      label: 'Fecha de Invitación (Correo 1)',
      access: {
        read: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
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
      name: 'activatedAt',
      type: 'date',
      label: 'Fecha de Activación (Correo 2)',
      access: {
        read: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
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
      name: 'activationInviteAction',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '/components/admin/UserActivationInviteField#UserActivationInviteField',
        },
      },
    },
    {
      name: 'registeredAt',
      type: 'date',
      label: 'Fecha de registro',
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd/MM/yyyy HH:mm',
        },
        description: 'Fecha y hora en que el agente se registró en Comunidad Promovêre.',
      },
    },
    {
      name: 'dailyAiLimit',
      type: 'number',
      label: 'Límite diario de consultas IA',
      defaultValue: 5,
      min: 0,
      max: 100,
      access: {
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        position: 'sidebar',
        description: 'Tope diario de generaciones en Herramientas Inteligentes (default: 5).',
      },
    },
    {
      name: 'dailyAiUsageCount',
      type: 'number',
      label: 'Consultas IA usadas hoy',
      defaultValue: 0,
      min: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'lastAiUsageDate',
      type: 'text',
      label: 'Última fecha de uso IA',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Formato YYYY-MM-DD (se reinicia automáticamente cada día).',
      },
    },
    {
      name: 'scoringPoints',
      type: 'number',
      label: 'Scoring de Comunidad (Puntos)',
      defaultValue: 0,
      min: 0,
      access: {
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        position: 'sidebar',
        description:
          'Puntos acumulados automáticamente por encuestas (+25), eventos (+20) y descargas/herramientas (+5 con tope diario).',
      },
    },
    {
      name: 'badges',
      type: 'select',
      hasMany: true,
      enumName: 'enum_users_badges',
      label: 'Insignias / Badges de Comunidad',
      options: [
        { label: 'Promo Select Oficial', value: 'promo_select' },
        { label: 'Agencia Elite', value: 'elite_partner' },
        { label: 'Especialista Certificado Webinars', value: 'top_learner' },
        { label: 'Embajador Activo', value: 'embajador_comunidad' },
        { label: 'Amante de las Encuestas', value: 'amante_encuestas' },
      ],
      access: {
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        position: 'sidebar',
        description:
          'Insignias visibles en el perfil del agente. La insignia "Promo Select Oficial" habilita a mayoristas a publicar links en la vidriera.',
      },
    },
    {
      name: 'completedPollsCount',
      type: 'number',
      label: 'Encuestas Completadas',
      defaultValue: 0,
      min: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Cantidad de encuestas respondidas por el agente. Al llegar a 5 desbloquea la insignia "Amante de las Encuestas" (+50 pts).',
      },
    },
    {
      name: 'dailyToolPointsCount',
      type: 'number',
      label: 'Puntos por herramientas/descargas hoy',
      defaultValue: 0,
      min: 0,
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
    {
      name: 'lastToolPointsDate',
      type: 'text',
      label: 'Última fecha de puntos por herramientas',
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
    {
      name: 'verified',
      type: 'checkbox',
      label: 'Cuenta Verificada de Comunidad',
      defaultValue: false,
      access: {
        update: ({ req: { user } }) =>
          Boolean(user?.role && ['admin', 'editor'].includes(user.role)),
      },
      admin: {
        description:
          'Marca si la cuenta fue validada formalmente por el equipo comercial de Promovêre.',
      },
    },
    {
      name: 'notionPageId',
      type: 'text',
      label: 'Notion Page ID',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'ID interno de la ficha sincronizada en Notion (solo lectura).',
      },
    },
    {
      type: 'collapsible',
      label: 'Branding de Agencia (Logo y Colores Propios)',
      admin: {
        initCollapsed: true,
        description:
          'Identidad visual opcional de la agencia o mayorista para aplicar automáticamente en el Generador de Placas.',
      },
      fields: [
        {
          name: 'agencyLogo',
          type: 'upload',
          relationTo: 'media',
          label: 'Logo de Agencia / Mayorista (Opcional)',
          admin: {
            description:
              'Logotipo en PNG/JPG/WebP que se precarga automáticamente en el Generador de Placas.',
          },
        },
        {
          name: 'brandColors',
          type: 'array',
          label: 'Colores de Marca (hasta 3 colores opcionales)',
          maxRows: 3,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  label: 'Etiqueta (opcional)',
                  admin: {
                    width: '50%',
                    placeholder: 'Ej: Color Principal, Acento, Secundario',
                  },
                },
                {
                  name: 'hex',
                  type: 'text',
                  label: 'Color Hexadecimal (#RRGGBB)',
                  required: true,
                  validate: (val: unknown) => {
                    if (typeof val !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
                      return 'Ingresá un color hexadecimal válido en formato #RRGGBB (ej: #D32F2F).'
                    }
                    return true
                  },
                  admin: {
                    width: '50%',
                    placeholder: '#D32F2F',
                  },
                },
              ],
            },
          ],
          admin: { initCollapsed: true },
        },
      ],
    },
    {
      name: 'dashboardOrder',
      type: 'json',
      label: 'Orden Personalizado del Panel de Comunidad',
      admin: {
        description:
          'Preferencia guardada por el usuario con el orden de las secciones en su panel de bienvenida.',
      },
    },
    {
      name: 'trainingProgress',
      type: 'json',
      label: 'Progreso en Capacitaciones (Cápsulas y Mini-Test)',
      admin: {
        description:
          'Registro automático de cápsulas completadas y resultados de mini-tests aprobados.',
      },
    },
    {
      name: 'earnedCertifications',
      type: 'json',
      label: 'Insignias y Certificaciones de Experto',
      admin: {
        description:
          'Insignias obtenidas por capacitaciones aprobadas (ej: Experto en Caribe Mexicano).',
      },
    },
    {
      name: 'userAnalyticsBlock',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/UserAnalyticsBlock#UserAnalyticsBlock',
        },
      },
    },
  ],
}
