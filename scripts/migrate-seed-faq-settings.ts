import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'
import { faqContent } from '../data/content'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar faq_settings.')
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
      CREATE TYPE enum_faq_settings_bg_style AS ENUM ('solid', 'gradient', 'image');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_faq_settings_bg_color AS ENUM (
        'blanco_humo', 'blanco_puro', 'gris_antracita', 'azul_brillante', 'verde_corporativo'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS faq_settings (
      id SERIAL PRIMARY KEY,
      enabled BOOLEAN DEFAULT true,
      title VARCHAR NOT NULL DEFAULT 'Preguntas Frecuentes',
      subtitle VARCHAR,
      appearance_background_style enum_faq_settings_bg_style DEFAULT 'solid',
      appearance_background_color enum_faq_settings_bg_color DEFAULT 'blanco_humo',
      appearance_background_image_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
      appearance_overlay_color VARCHAR DEFAULT 'antracita',
      appearance_overlay_intensity NUMERIC DEFAULT 55,
      updated_at TIMESTAMP(3) WITH TIME ZONE,
      created_at TIMESTAMP(3) WITH TIME ZONE
    );

    CREATE INDEX IF NOT EXISTS faq_settings_appearance_appearance_background_image_idx
      ON faq_settings (appearance_background_image_id);

    CREATE TABLE IF NOT EXISTS faq_settings_items (
      _order INTEGER NOT NULL,
      _parent_id INTEGER NOT NULL REFERENCES faq_settings(id) ON DELETE CASCADE,
      id VARCHAR PRIMARY KEY,
      question VARCHAR NOT NULL,
      answer VARCHAR NOT NULL
    );

    CREATE INDEX IF NOT EXISTS faq_settings_items_order_idx ON faq_settings_items (_order);
    CREATE INDEX IF NOT EXISTS faq_settings_items_parent_id_idx ON faq_settings_items (_parent_id);
  `)

  await client.end()
  console.log('✅ Esquema PostgreSQL de faq_settings verificado/creado.')
}

async function seedIfEmpty() {
  const payload = await getPayload({ config })
  const existing = (await payload.findGlobal({
    slug: 'faq-settings' as any,
    depth: 0,
    overrideAccess: true,
  })) as any

  if (existing?.id && Array.isArray(existing?.items) && existing.items.length > 0) {
    console.log(
      `ℹ️ faq-settings ya contiene ${existing.items.length} preguntas persistidas en DB. Seed idempotente omitido.`
    )
    return
  }

  // Verificar si el global Footer tiene FAQs personalizadas previas para migrarlas sin pérdida
  const footerDoc = (await payload
    .findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
    .catch(() => null)) as any

  const sourceItems =
    Array.isArray(footerDoc?.faqSection?.items) && footerDoc.faqSection.items.length > 0
      ? footerDoc.faqSection.items.map((it: any) => ({
          question: it.question,
          answer: it.answer,
        }))
      : faqContent.items.map((it) => ({
          question: it.question,
          answer: it.answer,
        }))

  await payload.updateGlobal({
    slug: 'faq-settings' as any,
    overrideAccess: true,
    data: {
      enabled: footerDoc?.faqSection?.enabled !== false,
      title: footerDoc?.faqSection?.title || faqContent.title,
      subtitle: footerDoc?.faqSection?.subtitle || faqContent.subtitle,
      items: sourceItems,
      appearance: {
        backgroundStyle: footerDoc?.faqAppearance?.backgroundStyle || 'solid',
        backgroundColor: footerDoc?.faqAppearance?.backgroundColor || 'blanco_humo',
        ...(footerDoc?.faqAppearance?.backgroundImage
          ? { backgroundImage: footerDoc.faqAppearance.backgroundImage }
          : {}),
        overlayColor: footerDoc?.faqAppearance?.overlayColor || 'antracita',
        overlayIntensity:
          typeof footerDoc?.faqAppearance?.overlayIntensity === 'number'
            ? footerDoc.faqAppearance.overlayIntensity
            : 55,
      },
    },
  })

  console.log(`✅ Global faq-settings inicializado con ${sourceItems.length} preguntas frecuentes.`)
}

async function run() {
  await ensureSchema()
  await seedIfEmpty()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error migrando/seedeando faq-settings:', err)
  process.exit(1)
})
