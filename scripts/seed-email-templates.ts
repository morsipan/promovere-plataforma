import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar y sembrar email_templates.')
  process.exit(1)
}

async function ensureSchema() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_email_tpl_cat AS ENUM ('onboarding', 'comercial', 'seguimiento');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_email_tpl_cta_color AS ENUM ('verde', 'azul');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE IF EXISTS email_templates
      ADD COLUMN IF NOT EXISTS category enum_email_tpl_cat DEFAULT 'onboarding',
      ADD COLUMN IF NOT EXISTS preheader VARCHAR,
      ADD COLUMN IF NOT EXISTS eyebrow VARCHAR,
      ADD COLUMN IF NOT EXISTS heading VARCHAR,
      ADD COLUMN IF NOT EXISTS body_content VARCHAR,
      ADD COLUMN IF NOT EXISTS highlight_box VARCHAR,
      ADD COLUMN IF NOT EXISTS cta_label VARCHAR,
      ADD COLUMN IF NOT EXISTS cta_default_url VARCHAR,
      ADD COLUMN IF NOT EXISTS cta_color enum_email_tpl_cta_color DEFAULT 'verde',
      ADD COLUMN IF NOT EXISTS footer_note VARCHAR;

    ALTER TABLE IF EXISTS email_templates
      ALTER COLUMN html_body DROP NOT NULL;
  `)

  await client.end()
  console.log('✅ Esquema PostgreSQL de email_templates actualizado.')
}

const INITIAL_TEMPLATES = [
  {
    code: '#1',
    name: 'Invitación Base Notion (Generar Contraseña)',
    category: 'onboarding',
    subject: '{{nombre}}, ya está lista la nueva Comunidad Promovêre: activá tu acceso',
    preheader: 'Activá tu cuenta B2B y generá tu contraseña personal en Comunidad Promovêre.',
    eyebrow: 'NUEVA PLATAFORMA B2B • COMUNIDAD PROMOVÊRE',
    heading: '¡Hola {{nombre}}! Renovamos nuestra Comunidad para {{agencia}}',
    bodyContent:
      'Como ya formás parte de nuestra red profesional de turismo, te invitamos a activar tu usuario en la nueva plataforma digital de Comunidad Promovêre.\n\nA partir de ahora vas a contar con un acceso personal y seguro para gestionar en un solo lugar nuestras representaciones internacionales, promociones vigentes, kits listos para redes sociales y herramientas inteligentes diseñadas para potenciar tus ventas.\n\nSolo tenés que generar tu contraseña personal haciendo clic en el siguiente botón (el enlace es único para tu cuenta):',
    highlightBox:
      '¿Qué vas a encontrar apenas ingreses?\n• Generador de Itinerarios Inteligentes con IA listos para enviar a tus pasajeros.\n• Generador de textos y recursos gráficos listos para publicar en tus redes.\n• Calendario de capacitaciones, webinars, FAMs y novedades de nuestras marcas.',
    ctaLabel: 'Generar mi contraseña y activar cuenta',
    ctaDefaultUrl: '/activar-cuenta',
    ctaColor: 'verde',
    footerNote: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
  },
  {
    code: '#2',
    name: 'Bienvenida y Activación (Agencias Minoristas)',
    category: 'onboarding',
    subject: '¡Bienvenido/a a Comunidad Promovêre, {{nombre}}!',
    preheader: 'Tu cuenta para {{agencia}} ya está activa y lista para usar.',
    eyebrow: 'CUENTA ACTIVADA • AGENCIAS DE VIAJES',
    heading: '¡Ya sos parte de Comunidad Promovêre, {{nombre}}!',
    bodyContent:
      'Tu cuenta para {{agencia}} ya se encuentra activa y habilitada.\n\nComunidad Promovêre es nuestro ecosistema 100% B2B pensado para acompañarte en tu gestión comercial diaria con información actualizada, capacitación continua y herramientas digitales que te ahorran tiempo al momento de cotizar y promocionar nuestros destinos y cadenas hoteleras.',
    highlightBox:
      'Tus accesos habilitados en el panel:\n• Herramientas Inteligentes (Itinerarios IA, Copies para Redes y Recursos).\n• Promociones, incentivos y materiales comerciales de nuestras marcas representadas.\n• Inscripción directa en 1 clic a webinars, caravanas y eventos del trade.',
    ctaLabel: 'Ingresar a mi panel de Comunidad',
    ctaDefaultUrl: '/login',
    ctaColor: 'verde',
    footerNote: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
  },
  {
    code: '#3',
    name: 'Bienvenida y Activación (Operadores Mayoristas)',
    category: 'onboarding',
    subject: 'Bienvenido/a a Comunidad Promovêre Mayoristas, {{nombre}}',
    preheader: 'Confirmamos la activación de tu acceso Mayoristas para {{agencia}}.',
    eyebrow: 'CUENTA ACTIVADA • CANAL MAYORISTA',
    heading: '¡Bienvenido/a al portal Mayoristas, {{nombre}}!',
    bodyContent:
      'Confirmamos la activación de tu acceso institucional para {{agencia}} dentro de Comunidad Promovêre.\n\nEste espacio fue desarrollado exclusivamente para nuestros socios operadores mayoristas de la región, centralizando los materiales comerciales de nuestras marcas representadas, acciones de marketing conjunto, capacitaciones para equipos de producto/ventas y el seguimiento de acuerdos comerciales.',
    highlightBox:
      'Herramientas y secciones habilitadas para {{agencia}}:\n• Área exclusiva "Mis Contratos y Acuerdos" vinculados a tu operación.\n• Kits de comunicación, presentaciones y recursos comerciales de nuestras REPs.\n• Herramientas Inteligentes con IA y agenda prioritaria de eventos y FAMs.',
    ctaLabel: 'Acceder al Portal Mayoristas',
    ctaDefaultUrl: '/login',
    ctaColor: 'azul',
    footerNote: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
  },
  {
    code: '#4',
    name: 'Confirmación de Solicitud Recibida (Registro Web Pendiente)',
    category: 'onboarding',
    subject: 'Recibimos tu solicitud de registro en Comunidad Promovêre, {{nombre}}',
    preheader: 'Nuestro equipo comercial está validando tu perfil B2B.',
    eyebrow: 'SOLICITUD EN REVISIÓN • VERIFICACIÓN B2B',
    heading: '¡Gracias por registrarte, {{nombre}}!',
    bodyContent:
      'Recibimos correctamente los datos de {{agencia}} para sumarte a Comunidad Promovêre.\n\nDebido a que nuestra plataforma es de uso exclusivamente profesional (B2B) para agencias de viajes y operadores turísticos acreditados, nuestro equipo comercial está validando tu solicitud. Apenas quede aprobada, vas a recibir un correo de confirmación para ingresar directamente con tu usuario.',
    highlightBox:
      'Datos registrados en tu solicitud:\n• Empresa / Agencia: {{agencia}}\n• Perfil solicitado: {{rol}}\n• País: {{pais}}',
    ctaLabel: 'Visitar web institucional de Promovêre',
    ctaDefaultUrl: '/',
    ctaColor: 'azul',
    footerNote: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
  },
  {
    code: '#6',
    name: 'Difusión Comercial / Promociones e Incentivos',
    category: 'comercial',
    subject: '{{nombre}}, novedades y promociones exclusivas para {{agencia}}',
    preheader: 'Nueva oportunidad comercial seleccionada para tu operación.',
    eyebrow: 'NOVEDADES COMERCIALES • COMUNIDAD PROMOVÊRE',
    heading: '{{titulo_item}}',
    bodyContent:
      'Hola {{nombre}},\n\nTe compartimos una nueva oportunidad comercial seleccionada para {{agencia}} dentro de las marcas y destinos que representamos en la región:\n\n{{detalle_item}}\n\nIngresá con tu usuario a Comunidad Promovêre para descargar el material completo, piezas para redes sociales y detalles operativos.',
    highlightBox:
      'Recordá que dentro de tu panel también podés generar itinerarios personalizados y textos promocionales con IA en segundos para compartir con tus clientes.',
    ctaLabel: 'Ver promoción completa en Comunidad',
    ctaDefaultUrl: '/comunidad/dashboard',
    ctaColor: 'verde',
    footerNote: 'Equipo Promovêre — Representación Comercial & Marketing Turístico',
  },
] as const

async function seedTemplates() {
  const payload = await getPayload({ config })
  let created = 0
  let skipped = 0

  for (const tpl of INITIAL_TEMPLATES) {
    const existing = await payload.find({
      collection: 'email-templates' as any,
      where: { code: { equals: tpl.code } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs && existing.docs.length > 0) {
      skipped++
      continue
    }

    await payload.create({
      collection: 'email-templates' as any,
      overrideAccess: true,
      data: { ...tpl } as any,
    })
    created++
  }

  console.log(`✅ Plantillas de Email sembradas: ${created} creadas, ${skipped} ya existentes.`)
}

async function run() {
  await ensureSchema()
  await seedTemplates()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sembrando email_templates:', err)
  process.exit(1)
})
