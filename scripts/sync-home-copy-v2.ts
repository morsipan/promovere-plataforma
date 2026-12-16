import { getPayload } from 'payload'
import config from '../payload.config'

/**
 * Sincronización idempotente de textos de `textos promovere.com.ar_2.docx`
 * sobre la página Home (`slug: 'home'`) en PostgreSQL.
 *
 * REGLA ESTRICTA: preserva 100 % intactos todos los IDs de Media (logos,
 * customIcon, image, backgroundImage), appearance, overlays y bloques existentes.
 */
async function run() {
  const payload = await getPayload({ config })

  const pagesRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  if (pagesRes.docs.length === 0) {
    console.log('⚠️ No se encontró documento con slug "home" en pages.')
    process.exit(0)
  }

  const homeDoc = pagesRes.docs[0] as any
  const layout: any[] = Array.isArray(homeDoc.layout) ? homeDoc.layout : []

  const SERVICE_COPY: Array<{
    match: RegExp
    title: string
    subtitle: string
    description: string
    highlights: string[]
  }> = [
    {
      match: /rep/i,
      title: 'Representaciones Turísticas (Vê REPS®)',
      subtitle: 'GESTIÓN COMERCIAL ACTIVA',
      description:
        'Distribución activa en mercados de Argentina y Cono Sur, misiones y visitas comerciales a operadores mayoristas y agencias, capacitaciones presenciales y virtuales, participación en workshops y eventos, organización de famtours y fampress estratégicos.',
      highlights: [
        'Visitas y misiones comerciales',
        'Capacitación continua al trade',
        'Presencia en eventos sectoriales y gestión de PR',
        'Famtours y fampress exclusivos',
      ],
    },
    {
      match: /marketing|mkt/i,
      title: 'Marketing Turístico (Vê MKT®)',
      subtitle: 'CAMPAÑAS DE ALTA CONVERSIÓN',
      description:
        'Campañas integrales de marketing digital, branding turístico, captación de leads cualificados y generación de demanda orientada a resultados promocionales y comerciales.',
      highlights: [
        'Estrategia digital y promocional',
        'Campaña de branding y posicionamiento',
        'Generación de leads B2B y B2C',
        'Gestión de prensa',
      ],
    },
    {
      match: /relaciones|pr/i,
      title: 'Relaciones Públicas (Vê PR®)',
      subtitle: 'VISIBILIDAD EN PRENSA Y TRADE',
      description:
        'Estrategias de comunicación online y offline en medios masivos y prensa especializada del trade turístico, organización de ruedas de prensa, coordinación de entrevistas y acuerdos con líderes de opinión.',
      highlights: [
        'Cobertura en medios del trade',
        'Notas de prensa y comunicados',
        'Media tours y entrevistas',
        'Gestión de reputación de marca',
      ],
    },
    {
      match: /evento|event/i,
      title: 'Eventos personalizados',
      subtitle: 'DIFERENCIACIÓN Y VALOR PARA TU MARCA',
      description:
        'Organización integral de eventos de lanzamiento y presentaciones de producto, organización de caravanas comerciales y roadshows, coordinación logística en ciudades estratégicas de América Latina.',
      highlights: [
        'Caravanas comerciales en ciudades clave',
        'Roadshows y sesiones de trabajo',
        'Eventos de lanzamiento y workshops',
        'Producción y coordinación logística integral',
      ],
    },
    {
      match: /capacitaci|trade/i,
      title: 'Capacitación en el sector turístico',
      subtitle: 'FORMACIÓN ESPECIALIZADA Y PRESENCIA CONTINUA',
      description:
        'Formación especializada para la red de distribución de mayoristas y agencias de viajes, tanto online como en formato presencial. Apoyo en desarrollo de producto y capacitación para la fuerza de ventas.',
      highlights: [
        'Capacitación y desarrollo de producto',
        'Webinars y talleres interactivos',
        'Distribución de material audiovisual y fichas técnicas',
        'Entrenamiento para fuerza de ventas',
      ],
    },
    {
      match: /familiarizaci|fam/i,
      title: 'Viajes de familiarización',
      subtitle: 'EXPERIENCIAS MEMORABLES DE INMERSIÓN',
      description:
        'Diseño y coordinación integral de Fam Tours para agentes top producers y Fam Press con periodistas y medios estratégicos para vivir el destino y las marcas turísticas en primera persona.',
      highlights: [
        'Fam Tours con agentes top producers',
        'Fam Press con prensa especializada',
        'Curaduría de agenda e inspecciones',
        'Cobertura editorial y seguimiento trade',
      ],
    },
  ]

  const PARTNER_COPY: Record<string, { category?: string; description: string }> = {
    'lomas hospitality': {
      category: 'Hotelería y Resorts',
      description: 'Colección exclusiva de hoteles y experiencias en el Caribe Mexicano.',
    },
    'lifestyle vacation resorts': {
      description: 'Resorts vacacionales y hospitalidad all-inclusive de alta gama.',
    },
    'vila galé': {
      category: 'Cadena Hotelera',
      description: 'Uno de los mayores grupos hoteleros de Portugal y Brasil.',
    },
    'sun vista': {
      category: 'Operador Turístico',
      description: 'Servicios integrales y distribución de productos turísticos en LATAM.',
    },
    arajet: {
      category: 'Aerolínea Regional',
      description: 'Conectividad aérea ágil y directa en el Cono Sur de América Latina.',
    },
  }

  const updatedLayout = layout.map((block) => {
    if (!block || !block.blockType) return block

    if (block.blockType === 'hero') {
      return {
        ...block,
        subtitle:
          'Impulsamos marcas turísticas en los mercados de América Latina, promoviendo su presencia comercial y posicionamiento en una amplia red de tour operadores, agencias de viajes y medios especializados / masivos.',
      }
    }

    if (block.blockType === 'services') {
      const updatedServices = Array.isArray(block.servicesList)
        ? block.servicesList.map((srv: any, idx: number) => {
            const spec =
              SERVICE_COPY.find((s) => s.match.test(String(srv.title || ''))) ||
              SERVICE_COPY[idx]
            if (!spec) return srv
            return {
              ...srv, // Preserva image, customIcon, icon, id
              title: spec.title,
              subtitle: spec.subtitle,
              description: spec.description,
              highlights: spec.highlights.map((text, hIdx) => ({
                ...(srv.highlights?.[hIdx]?.id ? { id: srv.highlights[hIdx].id } : {}),
                item: text,
              })),
            }
          })
        : block.servicesList

      return {
        ...block,
        subtitle:
          'Ecosistema estratégico 360° para comercializar, posicionar y expandir marcas turísticas internacionales en el trade y público final de América Latina.',
        servicesList: updatedServices,
      }
    }

    if (block.blockType === 'representations') {
      return {
        ...block,
        subtitle:
          "Orgullosos de representar de forma oficial a prestigiosos destinos turísticos, DMC's y cadenas hoteleras líderes con los que compartimos valores, visión comercial y el potencial de crecimiento que América Latina puede ofrecerles.",
      }
    }

    if (block.blockType === 'distribution') {
      return {
        ...block,
        subtitle:
          'Presencia activa y capilar en los principales mercados emisores de América Latina. Conectamos tu producto directamente con quienes deciden la compra turística.',
      }
    }

    if (block.blockType === 'partners') {
      const updatedPartners = Array.isArray(block.partnersList)
        ? block.partnersList.map((partner: any) => {
            const key = String(partner.name || '').trim().toLowerCase()
            const spec = PARTNER_COPY[key]
            if (!spec) return partner
            return {
              ...partner, // Preserva logo, logoUrl, initials, id
              ...(spec.category ? { category: spec.category } : {}),
              description: spec.description,
            }
          })
        : block.partnersList

      return {
        ...block,
        partnersList: updatedPartners,
      }
    }

    if (block.blockType === 'prMetrics') {
      const updatedMetrics = Array.isArray(block.metrics)
        ? block.metrics.map((m: any) => {
            if (m.metricKey === 'eventos') {
              return {
                ...m,
                label: 'Notas y entrevistas en medios de B2B y B2C en Latam',
                description:
                  'Coberturas en prensa del trade, medios masivos, entrevistas audiovisuales y activaciones de relaciones públicas.',
              }
            }
            return m
          })
        : block.metrics

      return {
        ...block,
        subtitle:
          'Medimos el impacto real de cada acción de prensa, relaciones públicas y posicionamiento editorial en los mercados clave de LATAM.',
        metrics: updatedMetrics,
      }
    }

    if (block.blockType === 'contact') {
      return {
        ...block,
        phone: '+54 9 11 4587 6932',
        submitButtonLabel: 'Enviar mensaje comercial',
      }
    }

    return block
  })

  await payload.update({
    collection: 'pages',
    id: homeDoc.id,
    data: {
      layout: updatedLayout,
    },
    overrideAccess: true,
  })

  console.log(`✅ Home (id=${homeDoc.id}) sincronizada con todos los textos de textos promovere.com.ar_2.docx (logos y assets preservados).`)
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en sync-home-copy-v2:', err)
  process.exit(1)
})
