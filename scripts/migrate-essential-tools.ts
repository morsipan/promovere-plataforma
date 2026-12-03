import { Client } from 'pg'

process.loadEnvFile?.('.env')

async function run() {
  const databaseUrl = process.env.DATABASE_URL || process.env.DATABASE_URI
  if (!databaseUrl) {
    throw new Error('Falta DATABASE_URL o DATABASE_URI en .env')
  }

  const client = new Client({
    connectionString: databaseUrl,
    ssl:
      databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
        ? undefined
        : { rejectUnauthorized: false },
  })

  await client.connect()
  try {
    console.log('[migrate-essential-tools] Agregando columnas essential_tools_section_* en community_settings...')
    await client.query(`
      ALTER TABLE IF EXISTS community_settings
      ADD COLUMN IF NOT EXISTS essential_tools_section_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS essential_tools_section_title VARCHAR DEFAULT 'Herramientas Esenciales',
      ADD COLUMN IF NOT EXISTS essential_tools_section_subtitle VARCHAR DEFAULT 'Accesos directos a utilidades externas clave para tu operación diaria.';
    `)

    console.log('[migrate-essential-tools] Creando tabla cs_essential_tools...')
    await client.query(`
      CREATE TABLE IF NOT EXISTS cs_essential_tools (
        _order INTEGER NOT NULL,
        _parent_id INTEGER NOT NULL REFERENCES community_settings(id) ON DELETE CASCADE,
        id VARCHAR PRIMARY KEY,
        title VARCHAR NOT NULL,
        badge VARCHAR,
        description VARCHAR,
        cta_label VARCHAR,
        url VARCHAR NOT NULL,
        is_active BOOLEAN DEFAULT true
      );
    `)

    await client.query(`
      CREATE INDEX IF NOT EXISTS cs_essential_tools_order_idx ON cs_essential_tools (_order);
      CREATE INDEX IF NOT EXISTS cs_essential_tools_parent_id_idx ON cs_essential_tools (_parent_id);
    `)

    const csRow = await client.query(`SELECT id FROM community_settings ORDER BY id ASC LIMIT 1`)
    if (csRow.rows.length > 0) {
      const parentId = csRow.rows[0].id

      await client.query(
        `
        UPDATE community_settings
        SET essential_tools_section_enabled = COALESCE(essential_tools_section_enabled, true),
            essential_tools_section_title = COALESCE(NULLIF(essential_tools_section_title, ''), 'Herramientas Esenciales'),
            essential_tools_section_subtitle = COALESCE(NULLIF(essential_tools_section_subtitle, ''), 'Accesos directos a utilidades externas clave para tu operación diaria.')
        WHERE id = $1;
        `,
        [parentId],
      )

      const existingItems = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM cs_essential_tools WHERE _parent_id = $1`,
        [parentId],
      )

      if ((existingItems.rows[0]?.cnt ?? 0) === 0) {
        console.log('[migrate-essential-tools] Insertando 2 herramientas esenciales por defecto...')
        await client.query(
          `
          INSERT INTO cs_essential_tools (_order, _parent_id, id, title, badge, description, cta_label, url, is_active)
          VALUES
            (1, $1, 'ess-passports-1', 'Información Migratoria y Pasaportes', 'Consulta Externa', 'Consultá requisitos de visa, vigencia de pasaportes y documentación migratoria actualizada por nacionalidad y destino.', 'Abrir Passport Index', 'https://www.passportindex.org/', true),
            (2, $1, 'ess-flights-2', 'Buscador y Seguimiento de Vuelos', 'Consulta Externa', 'Verificá el estado de vuelos en tiempo real, horarios, demoras y rutas aéreas internacionales para asistir a tus pasajeros.', 'Abrir FlightAware', 'https://es.flightaware.com/', true);
          `,
          [parentId],
        )
      }

      // Limpiar la tarjeta legacy "#herramientas" (Buscador de Pasaportes) de dashboardToolsCards si existiera
      await client.query(
        `
        DELETE FROM community_settings_dashboard_tools_cards
        WHERE _parent_id = $1 AND href = '#herramientas';
        `,
        [parentId],
      ).catch(() => {})
    }

    console.log('[migrate-essential-tools] Migración completada correctamente.')
  } finally {
    await client.end()
  }
}

run().catch((err) => {
  console.error('[migrate-essential-tools] Error:', err)
  process.exit(1)
})
