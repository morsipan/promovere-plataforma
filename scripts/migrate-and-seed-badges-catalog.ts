import fs from 'fs'
import path from 'path'
import pg from 'pg'
import { getPayload } from 'payload'
import config from '@payload-config'

try {
  process.loadEnvFile?.('.env')
} catch {}

const BADGE_SEEDS = [
  {
    key: 'elite_partner',
    label: 'Reconocimiento Destacado / Elite Partner',
    description: 'Reconocimiento de estatus y participación destacada en el trade.',
    ruleType: 'manual',
    threshold: 0,
    bonusPoints: 0,
    filename: 'estrella.svg',
    fallbackSvgPath: '/assets/badges/estrella.svg',
  },
  {
    key: 'embajador_comunidad',
    label: 'Participación y Difusión Activa',
    description: 'Participación frecuente y difusión activa dentro de Comunidad.',
    ruleType: 'frequency',
    threshold: 0,
    bonusPoints: 0,
    filename: 'megafono.svg',
    fallbackSvgPath: '/assets/badges/megafono.svg',
  },
  {
    key: 'amante_encuestas',
    label: 'Amante de las Encuestas',
    description: 'Se desbloquea automáticamente al completar 5 encuestas de la comunidad.',
    ruleType: 'polls_count',
    threshold: 5,
    bonusPoints: 50,
    filename: 'check.svg',
    fallbackSvgPath: '/assets/badges/check.svg',
  },
  {
    key: 'top_learner',
    label: 'Capacitaciones Completadas / Top Learner',
    description: 'Se obtiene al completar capacitaciones en cápsulas y webinars.',
    ruleType: 'training_pass',
    threshold: 1,
    bonusPoints: 0,
    filename: 'birrete.svg',
    fallbackSvgPath: '/assets/badges/birrete.svg',
  },
  {
    key: 'promo_select',
    label: 'Campañas y Promo Select',
    description: 'Participación en campañas y promociones destacadas del portal.',
    ruleType: 'campaigns',
    threshold: 0,
    bonusPoints: 0,
    filename: 'tag.svg',
    fallbackSvgPath: '/assets/badges/tag.svg',
  },
  {
    key: 'experto_caribe_mexicano',
    label: 'Experto en Caribe Mexicano',
    description: 'Otorgada al aprobar la capacitación en cápsulas de Caribe Mexicano.',
    ruleType: 'training_pass',
    threshold: 1,
    bonusPoints: 50,
    filename: 'experto-caribe-mexicano.svg',
    fallbackSvgPath: '/assets/badges/experto-caribe-mexicano.svg',
  },
  {
    key: 'experto_atelier_hoteles',
    label: 'Experto en Atelier de Hoteles',
    description: 'Otorgada al aprobar la capacitación en cápsulas de Atelier de Hoteles.',
    ruleType: 'training_pass',
    threshold: 1,
    bonusPoints: 50,
    filename: 'experto-atelier-hoteles.svg',
    fallbackSvgPath: '/assets/badges/experto-atelier-hoteles.svg',
  },
]

async function run() {
  const connectionString = process.env.DATABASE_URI || ''
  if (!connectionString) {
    console.error('❌ Falta DATABASE_URI.')
    process.exit(1)
  }

  // 1. Migración SQL idempotente
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  await client.query(`
    DO $$ BEGIN
      CREATE TYPE enum_ss_badge_rule AS ENUM (
        'polls_count',
        'training_pass',
        'frequency',
        'campaigns',
        'manual'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS scoring_settings_badges_catalog (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES scoring_settings(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      label VARCHAR NOT NULL,
      key VARCHAR NOT NULL,
      is_active BOOLEAN DEFAULT true,
      description VARCHAR,
      rule_type enum_ss_badge_rule DEFAULT 'manual',
      threshold NUMERIC,
      bonus_points NUMERIC DEFAULT 0,
      badge_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      fallback_svg_path VARCHAR
    );

    CREATE INDEX IF NOT EXISTS ss_badges_order_idx ON scoring_settings_badges_catalog (_order);
    CREATE INDEX IF NOT EXISTS ss_badges_parent_idx ON scoring_settings_badges_catalog (_parent_id);
    CREATE INDEX IF NOT EXISTS ss_badges_img_idx ON scoring_settings_badges_catalog (badge_image_id);
  `)
  await client.end()
  console.log('✅ Tabla scoring_settings_badges_catalog migrada.')

  // 2. Subir los 7 SVGs a Media (si aún no existen) y vincularlos en ScoringSettings.badgesCatalog
  const payload = await getPayload({ config })
  const badgesDir = path.resolve(process.cwd(), 'public', 'assets', 'badges')
  const mediaIdsByFilename: Record<string, number | string> = {}

  for (const item of BADGE_SEEDS) {
    const existing = await payload.find({
      collection: 'media',
      where: {
        or: [
          { filename: { equals: item.filename } },
          { alt: { equals: `Insignia ${item.label}` } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      mediaIdsByFilename[item.filename] = existing.docs[0].id
      continue
    }

    const filePath = path.join(badgesDir, item.filename)
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ No se encontró ${filePath}`)
      continue
    }

    const buffer = fs.readFileSync(filePath)
    const created = await payload.create({
      collection: 'media',
      overrideAccess: true,
      data: {
        alt: `Insignia ${item.label}`,
      } as any,
      file: {
        data: buffer,
        mimetype: 'image/svg+xml',
        name: item.filename,
        size: buffer.length,
      },
    })
    mediaIdsByFilename[item.filename] = created.id
    console.log(`📤 Subido a Media: ${item.filename} (id=${created.id})`)
  }

  // 3. Sembrar o vincular imágenes en scoring-settings.badgesCatalog
  const current = (await payload.findGlobal({
    slug: 'scoring-settings' as any,
    depth: 0,
    overrideAccess: true,
  })) as any

  const existingCatalog: any[] = Array.isArray(current?.badgesCatalog) ? current.badgesCatalog : []

  const nextCatalog =
    existingCatalog.length > 0
      ? existingCatalog.map((row) => {
          const matchedSeed = BADGE_SEEDS.find((s) => s.key === row.key)
          if (!matchedSeed) return row
          return {
            ...row,
            badgeImage: row.badgeImage || mediaIdsByFilename[matchedSeed.filename] || null,
            fallbackSvgPath: row.fallbackSvgPath || matchedSeed.fallbackSvgPath,
          }
        })
      : BADGE_SEEDS.map((s) => ({
          key: s.key,
          label: s.label,
          description: s.description,
          ruleType: s.ruleType,
          threshold: s.threshold,
          bonusPoints: s.bonusPoints,
          badgeImage: mediaIdsByFilename[s.filename] || null,
          fallbackSvgPath: s.fallbackSvgPath,
          isActive: true,
        }))

  await payload.updateGlobal({
    slug: 'scoring-settings' as any,
    overrideAccess: true,
    data: {
      badgesCatalog: nextCatalog,
    } as any,
  })

  console.log(`✅ ScoringSettings.badgesCatalog sincronizado con ${nextCatalog.length} insignias vinculadas a Media.`)
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error migrando/sembrando badgesCatalog:', err)
  process.exit(1)
})
