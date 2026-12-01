import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const { Client } = pg

async function run() {
  const connectionString = process.env.DATABASE_URI || ''
  if (!connectionString) {
    throw new Error('Falta DATABASE_URI en .env')
  }

  // 1. Diagnóstico inicial: intentar leer con Payload antes de reparar
  const payload = await getPayload({ config })
  console.log('=== 1. DIAGNÓSTICO PREVIO DE community-settings ===')
  let initialError: string | null = null
  try {
    const doc = await payload.findGlobal({
      slug: 'community-settings',
      depth: 2,
      overrideAccess: true,
    })
    console.log('findGlobal inicial OK -> id:', (doc as any)?.id)
  } catch (err: any) {
    initialError = err?.cause?.message || err?.message || String(err)
    console.error('❌ Error detectado en findGlobal("community-settings"):', initialError)
  }

  // 2. Auditar y reparar esquema PostgreSQL de community_settings
  console.log('\n=== 2. AUDITORÍA Y REPARACIÓN DE ESQUEMA POSTGRESQL ===')
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()

  const colsRes = await client.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'community_settings'
    ORDER BY ordinal_position;
  `)
  const existingCols = new Set(colsRes.rows.map((r) => r.column_name))
  console.log('Columnas existentes en community_settings:', existingCols.size)

  if (!existingCols.has('welcome_banner_canva_guide_url')) {
    console.log('🔧 Agregando columna faltante: community_settings.welcome_banner_canva_guide_url')
    await client.query(`
      ALTER TABLE IF EXISTS community_settings
        ADD COLUMN IF NOT EXISTS welcome_banner_canva_guide_url VARCHAR;
    `)
  }

  // Verificar si las tablas de bloques de banners tienen referencias rotas a media
  const blockTablesRes = await client.query(`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name LIKE 'community_settings_blocks_%'
      AND column_name LIKE '%_id'
      AND column_name NOT IN ('_parent_id', 'id');
  `)

  for (const row of blockTablesRes.rows) {
    const { table_name, column_name } = row
    // Limpiar cualquier referencia a media inexistente si la columna apunta a media
    if (
      column_name.includes('image') ||
      column_name.includes('media') ||
      column_name.includes('background')
    ) {
      const broken = await client.query(
        `UPDATE "${table_name}" SET "${column_name}" = NULL
         WHERE "${column_name}" IS NOT NULL
           AND "${column_name}" NOT IN (SELECT id FROM media)
         RETURNING id;`,
      )
      if (broken.rowCount && broken.rowCount > 0) {
        console.log(
          `🧹 Limpiadas ${broken.rowCount} referencias rotas en ${table_name}.${column_name}`,
        )
      }
    }
  }

  // Verificar si existe al menos 1 fila en community_settings
  const rowCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM community_settings;')
  console.log('Filas actuales en community_settings:', rowCountRes.rows[0]?.cnt ?? 0)

  await client.end()

  // 3. Re-leer e inicializar / reparar vía Payload updateGlobal
  console.log('\n=== 3. INICIALIZACIÓN / VERIFICACIÓN VÍA PAYLOAD ===')
  const current = (await payload.findGlobal({
    slug: 'community-settings',
    depth: 1,
    overrideAccess: true,
  })) as any

  const updated = await payload.updateGlobal({
    slug: 'community-settings',
    overrideAccess: true,
    data: {
      alertBanner: {
        enabled: Boolean(current?.alertBanner?.enabled ?? false),
        message: current?.alertBanner?.message || '',
        ctaLabel: current?.alertBanner?.ctaLabel || 'Ver más',
        ctaUrl: current?.alertBanner?.ctaUrl || '',
      },
      welcomeBanner: {
        badge:
          current?.welcomeBanner?.badge ||
          'Portal Exclusivo para Profesionales de Turismo',
        subtitle:
          current?.welcomeBanner?.subtitle ||
          'Espacio exclusivo para Operadores Mayoristas y Agencias de Viajes. Aquí encontrarás el catálogo oficial de destinos representados, fichas técnicas, promociones vigentes y herramientas comerciales de apoyo.',
        b2bPolicyTitle:
          current?.welcomeBanner?.b2bPolicyTitle || 'Política de Seguridad B2B:',
        b2bPolicyText:
          current?.welcomeBanner?.b2bPolicyText ||
          'Por normativas de confidencialidad del trade, este portal no publica tarifas ni precios confidenciales al público. Los materiales están destinados a soporte de ventas, formación y cotización directa con operadores habilitados.',
        canvaGuideUrl: current?.welcomeBanner?.canvaGuideUrl || '',
      },
      whatsappChannel: {
        enabled: current?.whatsappChannel?.enabled !== false,
        title:
          current?.whatsappChannel?.title ||
          'Sumate al Canal Oficial de WhatsApp Trade',
        buttonLabel: current?.whatsappChannel?.buttonLabel || 'Unirme por WhatsApp',
        description:
          current?.whatsappChannel?.description ||
          'Recibí alertas instantáneas de promociones, cupos de Fam Tours, lanzamientos hoteleros y novedades comerciales directo en tu teléfono.',
        whatsappUrl:
          current?.whatsappChannel?.whatsappUrl || 'https://wa.me/5491100000000',
      },
      designStyles: {
        welcomeTheme: current?.designStyles?.welcomeTheme || 'azul-oscuro',
        alertStyle: current?.designStyles?.alertStyle || 'gradiente',
        whatsappStyle: current?.designStyles?.whatsappStyle || 'verde-gradiente',
        cardStyle: current?.designStyles?.cardStyle || 'elevated',
        accentColor: current?.designStyles?.accentColor || 'azul',
        welcomeTitleColor: current?.designStyles?.welcomeTitleColor || 'blanco',
        welcomeTextColor: current?.designStyles?.welcomeTextColor || 'blanco',
        alertTextColor: current?.designStyles?.alertTextColor || 'blanco',
        whatsappTextColor: current?.designStyles?.whatsappTextColor || 'blanco',
        headingTextColor: current?.designStyles?.headingTextColor || 'grisOscuro',
      },
    } as any,
  })

  console.log('✅ Global community-settings verificado y reparado correctamente. ID:', (updated as any)?.id)
  if (initialError) {
    console.log('📌 Causa raíz diagnosticada y resuelta:', initialError)
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en fix-community-settings:', err)
  process.exit(1)
})
