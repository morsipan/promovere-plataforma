import pg from 'pg'
import { getPayload } from 'payload'
import config from '../payload.config'
import { faqContent } from '../data/content'

const { Client } = pg

const connectionString = process.env.DATABASE_URI || ''
if (!connectionString) {
  console.error('❌ Falta DATABASE_URI para ejecutar la sincronización.')
  process.exit(1)
}

const REP_COUNTERS: Array<{ slug: string; brandMatch: string; highlight: string }> = [
  { slug: 'caribe-mexicano', brandMatch: 'caribe mexicano', highlight: '12 destinos' },
  { slug: 'atelier-de-hoteles', brandMatch: 'atelier', highlight: '+25 centros de consumo' },
  { slug: 'hoteles-solaris', brandMatch: 'solaris', highlight: '5 propiedades' },
  { slug: 'enjoy-travel-group', brandMatch: 'enjoy', highlight: '+10 países' },
  { slug: 'islas-caiman', brandMatch: 'caim', highlight: '+365 sitios de buceo' },
  { slug: 'xplorer-dmc', brandMatch: 'xplorer', highlight: '+500 experiencias' },
  { slug: 'mais-brasil', brandMatch: 'mais brasil', highlight: '+7.000 hoteles y servicios' },
  {
    slug: 'hellenic-travel-network',
    brandMatch: 'hellenic',
    highlight: '+50 circuitos garantizados',
  },
]

function textNode(text: string, format = 0) {
  return {
    type: 'text',
    version: 1,
    text,
    format,
    mode: 'normal',
    style: '',
    detail: 0,
  }
}

function paragraph(text: string) {
  return {
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    children: [textNode(text)],
  }
}

function boldLeadParagraph(lead: string, rest: string) {
  return {
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    children: [textNode(lead, 1), textNode(rest, 0)],
  }
}

function heading(tag: 'h2' | 'h3', text: string) {
  return {
    type: 'heading',
    tag,
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [textNode(text)],
  }
}

function bulletList(items: string[]) {
  return {
    type: 'list',
    listType: 'bullet',
    start: 1,
    tag: 'ul',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: items.map((item, idx) => ({
      type: 'listitem',
      value: idx + 1,
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [textNode(item)],
    })),
  }
}

function buildLegalLexicalContent() {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        heading('h2', '1. TÉRMINOS Y CONDICIONES DE USO (Última actualización: Diciembre de 2026)'),
        paragraph(
          'Bienvenido al sitio web institucional de Promovêre (www.promovere.com.ar) y a su plataforma digital Comunidad Promovêre, con domicilio legal en la Ciudad Autónoma de Buenos Aires, República Argentina. El acceso, la navegación y la utilización de este sitio web implican la aceptación plena y sin reservas de los presentes Términos y Condiciones de Uso.'
        ),
        heading('h3', '1. Objeto y Naturaleza Exclusivamente B2B'),
        boldLeadParagraph(
          'Exclusión de venta directa (B2C): ',
          'Promovêre es una agencia de representación comercial, marketing y relaciones públicas turísticas que opera exclusivamente bajo un modelo B2B (Business-to-Business) dirigido a operadores mayoristas, agencias de viajes y profesionales del trade turístico. Promovêre no comercializa paquetes turísticos, pasajes aéreos ni reservas hoteleras al pasajero final.'
        ),
        boldLeadParagraph(
          'Ausencia de vínculo contractual por reservas: ',
          'La información publicada sobre destinos, cadenas hoteleras, DMCs y proveedores turísticos representados tiene carácter estrictamente informativo y promocional para el trade. Toda reserva, contratación o emisión de servicios deberá realizarse a través de los operadores mayoristas autorizados o canales oficiales de cada marca, sin que Promovêre asuma responsabilidad contractual por prestaciones entre terceros.'
        ),
        heading('h3', '2. Uso de Información Comercial, Tarifas y Materiales'),
        boldLeadParagraph(
          'Carácter referencial: ',
          'Las descripciones de servicios, novedades editoriales, fichas técnicas, capacitaciones y comunicaciones comerciales publicadas en el sitio o en Comunidad Promovêre tienen carácter orientativo y están sujetas a modificaciones sin previo aviso por parte de los proveedores representados. En el sitio público no se exhiben tarifas ni precios al consumidor final.'
        ),
        boldLeadParagraph(
          'Veracidad de los datos: ',
          'Los usuarios que completen formularios de contacto o se registren en Comunidad Promovêre se comprometen a proporcionar datos veraces, exactos y actualizados, declarando desempeñarse como profesionales o entidades del sector turístico.'
        ),
        heading('h3', '3. Propiedad Intelectual y Licencia de Uso de Materiales'),
        boldLeadParagraph(
          'Titularidad de Promovêre: ',
          'Todos los contenidos, diseños gráficos, logotipos, textos, piezas editoriales, software y estructura del sitio son propiedad exclusiva de Promovêre o cuentan con las debidas autorizaciones de uso, encontrándose protegidos por las leyes de propiedad intelectual y derechos de autor vigentes.'
        ),
        boldLeadParagraph(
          'Marcas Representadas: ',
          'Las marcas, logotipos, fotografías y materiales de los destinos, cadenas hoteleras y DMCs representados pertenecen a sus respectivos titulares y se exhiben en el marco de acuerdos oficiales de representación y promoción comercial.'
        ),
        boldLeadParagraph(
          'Uso permitido para agencias de viajes: ',
          'Los kits promocionales, piezas para redes sociales y fichas técnicas puestos a disposición dentro de Comunidad Promovêre se otorgan bajo una licencia limitada, no exclusiva y revocable únicamente para que agencias de viajes y operadores mayoristas promocionen dichos destinos y productos ante sus clientes, respetando la identidad visual de cada marca y sin alterar sus términos oficiales.'
        ),
        heading('h3', '4. Enlaces a Sitios de Terceros y Disponibilidad Técnica'),
        boldLeadParagraph(
          'Sitios externos: ',
          'Este sitio puede contener enlaces a portales externos de marcas representadas, medios de prensa o plataformas asociadas. Promovêre no controla ni asume responsabilidad por el contenido, las políticas de privacidad ni el funcionamiento de dichos sitios de terceros.'
        ),
        boldLeadParagraph(
          'Continuidad del servicio: ',
          'Promovêre realiza esfuerzos razonables para mantener el sitio disponible y actualizado, pero no garantiza la inexistencia de interrupciones temporales por tareas de mantenimiento, actualizaciones técnicas o causas de fuerza mayor.'
        ),
        heading('h3', '5. Modificaciones'),
        paragraph(
          'Promovêre se reserva el derecho de modificar, actualizar o reemplazar total o parcialmente los presentes Términos y Condiciones en cualquier momento. Las modificaciones entrarán en vigencia a partir de su publicación en esta misma sección.'
        ),
        heading('h3', '6. Legislación Aplicable y Jurisdicción'),
        paragraph(
          'Estos Términos y Condiciones se rigen e interpretan de acuerdo con las leyes vigentes de la República Argentina. Ante cualquier controversia derivada de su interpretación o cumplimiento, las partes se someten a la jurisdicción de los Tribunales Ordinarios de la Ciudad Autónoma de Buenos Aires, renunciando a cualquier otro fuero o jurisdicción.'
        ),
        heading(
          'h2',
          '2. POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES (Última actualización: Diciembre de 2026)'
        ),
        paragraph(
          'Promovêre protege la privacidad y los datos personales de los profesionales, agencias de viajes, operadores mayoristas y contactos comerciales que interactúan con nuestros canales digitales, en estricto cumplimiento de la Ley N° 25.326 de Protección de Datos Personales, su Decreto Reglamentario N° 1558/2001 y demás normativa complementaria de la República Argentina.'
        ),
        heading('h3', '1. Datos Recopilados'),
        paragraph(
          'A través de los formularios de contacto, inscripciones a eventos/capacitaciones y registro en Comunidad Promovêre podemos recopilar datos de identificación y contacto profesional tales como: nombre y apellido, correo electrónico laboral, teléfono o WhatsApp comercial, nombre de la agencia u operador, cargo/perfil comercial, país de operación e intereses de destinos o segmentos turísticos.'
        ),
        heading('h3', '2. Finalidad del Tratamiento'),
        paragraph(
          'Los datos personales proporcionados serán tratados exclusivamente con las siguientes finalidades vinculadas a nuestra actividad B2B:'
        ),
        bulletList([
          'Responder consultas comerciales, solicitudes de información y requerimientos de marcas o agencias de viajes.',
          'Gestionar el acceso, validación de perfil y participación en Comunidad Promovêre, webinars, capacitaciones, roadshows y eventos del trade.',
          'Enviar novedades editoriales, kits de promoción, calendarios de capacitación y comunicaciones comerciales relevantes de Promovêre y sus marcas representadas.',
          'Elaborar estadísticas internas agregadas y no identificables para mejorar nuestros contenidos, herramientas y servicio al trade turístico.',
        ]),
        boldLeadParagraph(
          'No cesión a terceros: ',
          'Promovêre no vende, alquila ni cede bases de datos personales a terceros ajenos a su operación, salvo obligación legal o autorización expresa del titular.'
        ),
        heading('h3', '3. Seguridad y Confidencialidad'),
        paragraph(
          'Adoptamos medidas técnicas y organizativas razonables para garantizar la seguridad, integridad y confidencialidad de los datos personales, evitando su adulteración, pérdida, consulta o tratamiento no autorizado.'
        ),
        heading('h3', '4. Uso de Cookies'),
        paragraph(
          'Este sitio utiliza cookies técnicas esenciales para el funcionamiento seguro de las sesiones de usuario (como el acceso a Comunidad Promovêre) y métricas agregadas de navegación con el fin de optimizar la experiencia de uso. El usuario puede configurar o deshabilitar las cookies desde las preferencias de su navegador.'
        ),
        heading('h3', '5. Derechos de los Titulares de los Datos (Derechos ARCO)'),
        paragraph(
          'El titular de los datos personales podrá ejercer en cualquier momento sus derechos de Acceso, Rectificación, Actualización y Supresión (Derechos ARCO), así como solicitar la baja de comunicaciones comerciales utilizando la opción de "Desuscribirse" incluida en nuestros envíos o escribiendo a marketing@promovere.com.ar con el asunto "Protección de Datos Personales".'
        ),
        boldLeadParagraph(
          'Leyenda obligatoria según Disposición 10/2008 de la DNPDP / AAIP (Argentina): ',
          'El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.'
        ),
      ],
    },
  }
}

async function ensureColumns() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  await client.query(`
    ALTER TABLE IF EXISTS representations
      ADD COLUMN IF NOT EXISTS popup_highlights VARCHAR;
  `)
  await client.end()
  console.log('✅ Columna popup_highlights en representations verificada.')
}

async function run() {
  await ensureColumns()
  const payload = await getPayload({ config })

  // 1. Actualizar contadores en colección `representations`
  let updatedRepsCol = 0
  for (const cfg of REP_COUNTERS) {
    const found = await payload.find({
      collection: 'representations',
      where: { slug: { equals: cfg.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = found.docs?.[0]
    if (doc) {
      await payload.update({
        collection: 'representations',
        id: doc.id,
        data: { popupHighlights: cfg.highlight } as any,
        overrideAccess: true,
      })
      updatedRepsCol++
    }
  }
  console.log(`✅ Colección Reps actualizada con contadores: ${updatedRepsCol}/8`)

  // 2. Actualizar contadores en el bloque `representations` de la página Home
  const homeRes = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const homeDoc = homeRes.docs?.[0] as any
  if (homeDoc && Array.isArray(homeDoc.layout)) {
    const updatedLayout = homeDoc.layout.map((block: any) => {
      if (block.blockType !== 'representations' || !Array.isArray(block.items)) return block
      const updatedItems = block.items.map((item: any) => {
        if (item.cardType === 'cta') return item
        const haystack = `${item.brand || ''} ${item.title || ''}`.toLowerCase()
        const match = REP_COUNTERS.find((c) => haystack.includes(c.brandMatch))
        if (!match) return item
        return {
          ...item,
          popupHighlights: match.highlight,
        }
      })
      return {
        ...block,
        items: updatedItems,
      }
    })
    await payload.update({
      collection: 'pages',
      id: homeDoc.id,
      data: { layout: updatedLayout },
      overrideAccess: true,
    })
    console.log('✅ Bloque REPs en Home actualizado con los 8 contadores numéricos.')
  }

  // 3. Actualizar Global `faq-settings` (y respaldo en `footer.faqSection`) con las 4 FAQs definitivas
  const definitiveFaqs = faqContent.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))

  await payload.updateGlobal({
    slug: 'faq-settings' as any,
    overrideAccess: true,
    data: {
      enabled: true,
      title: faqContent.title,
      subtitle: faqContent.subtitle,
      items: definitiveFaqs,
    },
  })
  console.log(`✅ Global faq-settings actualizado con ${definitiveFaqs.length} FAQs definitivas.`)

  // Actualizar enlace Términos y Condiciones si existiese en columnas del Footer global
  const footerDoc = (await payload
    .findGlobal({ slug: 'footer', depth: 0, overrideAccess: true })
    .catch(() => null)) as any
  if (footerDoc) {
    const updatedColumns = Array.isArray(footerDoc.columns)
      ? footerDoc.columns.map((col: any) => ({
          ...col,
          links: Array.isArray(col.links)
            ? col.links.map((lnk: any) =>
                typeof lnk?.label === 'string' &&
                lnk.label.toLowerCase().includes('términos')
                  ? { ...lnk, href: '/terminos-y-condiciones' }
                  : lnk
              )
            : col.links,
        }))
      : footerDoc.columns

    await payload.updateGlobal({
      slug: 'footer',
      overrideAccess: true,
      data: {
        columns: updatedColumns,
        faqSection: {
          ...(footerDoc.faqSection || {}),
          enabled: true,
          title: faqContent.title,
          subtitle: faqContent.subtitle,
          items: definitiveFaqs,
        },
      },
    })
    console.log('✅ Global footer sincronizado (FAQs de respaldo y enlace /terminos-y-condiciones).')
  }

  // 4. Crear o actualizar la página `terminos-y-condiciones` en `pages`
  const legalFind = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'terminos-y-condiciones' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const legalPageData = {
    title: 'Términos y Condiciones y Política de Privacidad',
    slug: 'terminos-y-condiciones',
    isPublished: true,
    layout: [
      {
        blockType: 'richText',
        badge: 'Marco Legal B2B',
        title: 'Términos y Condiciones y Política de Privacidad',
        alignment: 'left',
        content: buildLegalLexicalContent(),
        appearance: {
          backgroundColor: 'blancoHumo',
          theme: 'light',
          overlayIntensity: 0,
        },
      },
    ],
  }

  if (legalFind.docs?.[0]) {
    await payload.update({
      collection: 'pages',
      id: legalFind.docs[0].id,
      data: legalPageData as any,
      overrideAccess: true,
    })
    console.log('✅ Página /terminos-y-condiciones actualizada en Payload CMS.')
  } else {
    await payload.create({
      collection: 'pages',
      data: legalPageData as any,
      overrideAccess: true,
    })
    console.log('✅ Página /terminos-y-condiciones creada en Payload CMS.')
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en sync-reps-faqs-legal:', err)
  process.exit(1)
})
