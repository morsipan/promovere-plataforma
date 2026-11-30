import pg from 'pg'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para migrar las tablas del CRM.')
  process.exit(1)
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  console.log('🔄 Conectando a PostgreSQL para migrar campos CRM en users y crear contracts, inquiries y email_templates...')
  await client.connect()

  await client.query(`
    -- 1. Campos CRM en users
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS first_name VARCHAR,
      ADD COLUMN IF NOT EXISTS last_name VARCHAR,
      ADD COLUMN IF NOT EXISTS agency_name VARCHAR,
      ADD COLUMN IF NOT EXISTS whatsapp VARCHAR,
      ADD COLUMN IF NOT EXISTS notion_page_id VARCHAR;

    DO $$ BEGIN
      CREATE TYPE enum_users_interests AS ENUM (
        'lujo', 'caribe', 'europa', 'eeuu', 'brasil',
        'cruceros', 'mice', 'bodas', 'aventura', 'dmc'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS users_interests (
      "order" INTEGER NOT NULL,
      parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      value enum_users_interests,
      id SERIAL PRIMARY KEY
    );
    CREATE INDEX IF NOT EXISTS users_interests_order_idx ON users_interests ("order");
    CREATE INDEX IF NOT EXISTS users_interests_parent_idx ON users_interests (parent_id);

    DO $$ BEGIN
      CREATE TYPE enum_users_tags AS ENUM (
        'Promo Select', 'FAMs', 'VIP', 'Eventos Trade', 'Capacitación', 'Prensa'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS users_tags (
      "order" INTEGER NOT NULL,
      parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      value enum_users_tags,
      id SERIAL PRIMARY KEY
    );
    CREATE INDEX IF NOT EXISTS users_tags_order_idx ON users_tags ("order");
    CREATE INDEX IF NOT EXISTS users_tags_parent_idx ON users_tags (parent_id);

    -- 2. Colección contracts
    DO $$ BEGIN
      CREATE TYPE enum_contracts_status AS ENUM ('activo', 'pendiente', 'vencido');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS contracts (
      id SERIAL PRIMARY KEY,
      title VARCHAR NOT NULL,
      agent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
      status enum_contracts_status NOT NULL DEFAULT 'activo',
      representation_id INTEGER REFERENCES representations(id) ON DELETE SET NULL,
      brand_name VARCHAR,
      start_date TIMESTAMP(3) WITH TIME ZONE,
      end_date TIMESTAMP(3) WITH TIME ZONE,
      internal_notes VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS contracts_agent_idx ON contracts (agent_id);
    CREATE INDEX IF NOT EXISTS contracts_representation_idx ON contracts (representation_id);
    CREATE INDEX IF NOT EXISTS contracts_updated_at_idx ON contracts (updated_at);
    CREATE INDEX IF NOT EXISTS contracts_created_at_idx ON contracts (created_at);

    -- 3. Colección inquiries
    DO $$ BEGIN
      CREATE TYPE enum_inquiries_source AS ENUM (
        'web', 'comunidad', 'evento', 'whatsapp', 'email', 'referido'
      );
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE enum_inquiries_status AS ENUM ('pendiente', 'en_proceso', 'respondida');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      name VARCHAR NOT NULL,
      email VARCHAR NOT NULL,
      agency_name VARCHAR,
      source enum_inquiries_source DEFAULT 'web',
      status enum_inquiries_status NOT NULL DEFAULT 'pendiente',
      reason VARCHAR,
      notes VARCHAR,
      notion_page_id VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS inquiries_updated_at_idx ON inquiries (updated_at);
    CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON inquiries (created_at);

    -- 4. Colección email_templates
    CREATE TABLE IF NOT EXISTS email_templates (
      id SERIAL PRIMARY KEY,
      code VARCHAR NOT NULL UNIQUE,
      name VARCHAR NOT NULL,
      subject VARCHAR NOT NULL,
      html_body VARCHAR NOT NULL,
      notes VARCHAR,
      updated_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now(),
      created_at TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS email_templates_code_idx ON email_templates (code);
    CREATE INDEX IF NOT EXISTS email_templates_updated_at_idx ON email_templates (updated_at);
    CREATE INDEX IF NOT EXISTS email_templates_created_at_idx ON email_templates (created_at);

    -- 5. Columnas en payload_locked_documents_rels
    ALTER TABLE payload_locked_documents_rels
      ADD COLUMN IF NOT EXISTS contracts_id INTEGER REFERENCES contracts(id) ON DELETE CASCADE,
      ADD COLUMN IF NOT EXISTS inquiries_id INTEGER REFERENCES inquiries(id) ON DELETE CASCADE,
      ADD COLUMN IF NOT EXISTS email_templates_id INTEGER REFERENCES email_templates(id) ON DELETE CASCADE;

    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_contracts_id_idx
      ON payload_locked_documents_rels (contracts_id);
    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_inquiries_id_idx
      ON payload_locked_documents_rels (inquiries_id);
    CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_email_templates_id_idx
      ON payload_locked_documents_rels (email_templates_id);
  `)

  console.log('✅ Migración CRM completada en PostgreSQL.')
  await client.end()
}

run().catch((err) => {
  console.error('❌ Error migrando esquema CRM:', err)
  process.exit(1)
})
