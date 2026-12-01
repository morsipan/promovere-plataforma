import { getPayload } from 'payload'
import config from '../payload.config'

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

function paragraph(children: any[]) {
  return {
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    children,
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

function listNode(listType: 'bullet' | 'number', items: any[][]) {
  return {
    type: 'list',
    listType,
    start: 1,
    tag: listType === 'number' ? 'ol' : 'ul',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: items.map((children, idx) => ({
      type: 'listitem',
      value: idx + 1,
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children,
    })),
  }
}

function quoteNode(children: any[]) {
  return {
    type: 'quote',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children,
  }
}

function buildVerbatimLegalContent() {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        heading('h2', '1. TÉRMINOS Y CONDICIONES DE USO'),
        paragraph([textNode('Última actualización: Diciembre de 2026', 2)]),
        paragraph([
          textNode(
            'El presente documento establece los Términos y Condiciones Generales de Uso (en adelante, los "Términos") que regulan el acceso y la utilización del sitio web www.promovere.com.ar y de los entornos digitales asociados, incluyendo Comunidad Promovêre (en adelante, el "Sitio"), titularidad de Promovêre (en adelante, la "Empresa"), con domicilio en la Ciudad Autónoma de Buenos Aires, República Argentina.'
          ),
        ]),
        paragraph([
          textNode(
            'El acceso y navegación en el Sitio atribuyen la condición de usuario (en adelante, el "Usuario") e implican la aceptación plena y sin reservas de todas las disposiciones incluidas en estos Términos.'
          ),
        ]),

        heading('h3', '1. Objeto y Naturaleza Exclusivamente B2B'),
        paragraph([
          textNode(
            'El Sitio tiene carácter estrictamente institucional, informativo y comercial, orientado de manera exclusiva al sector turístico profesional bajo la modalidad Business-to-Business (B2B), abarcando agencias de viajes, operadores mayoristas, prensa especializada y socios comerciales.'
          ),
        ]),
        listNode('bullet', [
          [
            textNode('Exclusión de venta directa (B2C): ', 1),
            textNode(
              'Promovêre actúa únicamente como representante comercial, de marketing y comunicación de destinos turísticos, cadenas hoteleras, operadores receptivos y empresas de servicios vinculados al turismo. Promovêre no comercializa paquetes turísticos, pasajes ni servicios directamente al público consumidor o pasajero final, ni actúa como agencia de viajes minorista.'
            ),
          ],
          [
            textNode('Ausencia de vínculo contractual por reservas: ', 1),
            textNode(
              'Toda contratación, emisión o reserva de servicios turísticos de las marcas representadas se realiza exclusivamente a través de operadores mayoristas autorizados o mediante los canales directos habilitados por cada proveedor internacional. Promovêre no es parte en dichos contratos ni asume responsabilidad por la ejecución, cancelación o prestación efectiva de los servicios turísticos.'
            ),
          ],
        ]),

        heading('h3', '2. Uso de Información Comercial, Tarifas y Materiales'),
        paragraph([
          textNode(
            'La información sobre destinos, hoteles, promociones, tarifarios referenciales y herramientas de venta publicada en el Sitio o disponible en Comunidad Promovêre está dirigida exclusivamente a profesionales del turismo debidamente acreditados.'
          ),
        ]),
        listNode('bullet', [
          [
            textNode('Carácter referencial: ', 1),
            textNode(
              'Las tarifas, cupos, vigencias y condiciones comerciales exhibidas tienen carácter meramente informativo y están sujetas a modificación sin previo aviso y a disponibilidad efectiva al momento de la reserva ante el operador o proveedor correspondiente.'
            ),
          ],
          [
            textNode('Veracidad de los datos: ', 1),
            textNode(
              'El Usuario que complete formularios de registro, contacto o solicitud de visitas comerciales garantiza que los datos proporcionados son exactos, actuales y veraces, y que actúa en representación legítima de una empresa del sector.'
            ),
          ],
        ]),

        heading('h3', '3. Propiedad Intelectual y Licencia de Uso de Materiales'),
        listNode('bullet', [
          [
            textNode('Titularidad de Promovêre: ', 1),
            textNode(
              'El diseño del Sitio, código fuente, textos, estructura, logotipos, marcas, desarrollos digitales y metodologías propias son propiedad exclusiva de Promovêre y se encuentran protegidos por las leyes de propiedad intelectual e industrial de la República Argentina y tratados internacionales.'
            ),
          ],
          [
            textNode('Marcas Representadas: ', 1),
            textNode(
              'Los nombres comerciales, logotipos, fotografías, videos, folletos y demás activos digitales correspondientes a los destinos, cadenas hoteleras y empresas representadas pertenecen a sus respectivos titulares, quienes han autorizado su difusión a Promovêre con fines promocionales.'
            ),
          ],
          [
            textNode('Uso permitido para agencias de viajes: ', 1),
            textNode(
              'Se autoriza a las agencias de viajes y operadores registrados a descargar y utilizar el material gráfico y promocional puesto a disposición en el Sitio únicamente para la promoción comercial de los productos de dichas marcas en sus propios canales de venta. Queda estrictamente prohibida su alteración, reproducción con fines ajenos a la comercialización del producto representado, reventa o cesión a terceros no autorizados.'
            ),
          ],
        ]),

        heading('h3', '4. Enlaces a Sitios de Terceros y Disponibilidad Técnica'),
        listNode('bullet', [
          [
            textNode('Sitios externos: ', 1),
            textNode(
              'El Sitio puede contener enlaces (links) hacia plataformas de reservas, portales oficiales de destinos, herramientas de emisión o sitios web de terceros. Dichos enlaces se facilitan únicamente a modo operativo y de referencia. Promovêre no ejerce control sobre dichos sitios ni asume responsabilidad alguna por sus contenidos, disponibilidad técnica, seguridad o políticas de privacidad.'
            ),
          ],
          [
            textNode('Continuidad del servicio: ', 1),
            textNode(
              'Promovêre no garantiza la disponibilidad ininterrumpida del Sitio y no será responsable por fallas técnicas, tareas de mantenimiento, interrupciones en las redes de telecomunicaciones o eventos de fuerza mayor.'
            ),
          ],
        ]),

        heading('h3', '5. Modificaciones'),
        paragraph([
          textNode(
            'Promovêre se reserva el derecho de modificar, actualizar o eliminar en cualquier momento y sin previo aviso los contenidos del Sitio, así como los presentes Términos. Las modificaciones entrarán en vigencia desde el momento de su publicación en el Sitio.'
          ),
        ]),

        heading('h3', '6. Legislación Aplicable y Jurisdicción'),
        paragraph([
          textNode(
            'Los presentes Términos se rigen e interpretan de acuerdo con las leyes vigentes en la República Argentina. Para cualquier controversia que pudiera derivarse de la interpretación, validez o cumplimiento de los mismos, las partes se someten a la jurisdicción de los Tribunales Ordinarios con asiento en la Ciudad Autónoma de Buenos Aires, renunciando a cualquier otro fuero o jurisdicción que pudiera corresponder.'
          ),
        ]),

        heading('h2', '2. POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES'),
        paragraph([textNode('Última actualización: Diciembre de 2026', 2)]),
        paragraph([
          textNode(
            'En Promovêre respetamos la privacidad de nuestros usuarios, aliados comerciales y contactos profesionales, y garantizamos la protección de sus datos personales en estricto cumplimiento de la Ley N° 25.326 de Protección de Datos Personales de la República Argentina, su Decreto Reglamentario N° 1558/2001 y normas complementarias.'
          ),
        ]),

        heading('h3', '1. Datos Recopilados'),
        paragraph([
          textNode(
            'A través de los formularios de contacto, suscripción a boletines informativos (newsletters), inscripción a eventos/capacitaciones y registro en Comunidad Promovêre, podemos recopilar datos de carácter profesional y de contacto, tales como: nombre y apellido, cargo, razón social o nombre de fantasía de la agencia/operador, CUIT/identificación fiscal, ciudad, país, correo electrónico corporativo y teléfono de contacto.'
          ),
        ]),

        heading('h3', '2. Finalidad del Tratamiento'),
        paragraph([
          textNode(
            'Los datos personales recabados serán incorporados a bases de datos titularidad de Promovêre y utilizados exclusivamente para las siguientes finalidades:'
          ),
        ]),
        listNode('bullet', [
          [
            textNode(
              'Gestionar consultas comerciales y coordinar visitas o reuniones con nuestros ejecutivos de cuentas.'
            ),
          ],
          [
            textNode(
              'Brindar acceso a herramientas digitales, kits de comunicación, tarifarios y novedades de las marcas representadas.'
            ),
          ],
          [
            textNode(
              'Enviar invitaciones a capacitaciones, webinars, caravanas comerciales, desayunos de trabajo y eventos del sector turístico.'
            ),
          ],
          [
            textNode(
              'Realizar estadísticas internas y análisis de mercado para optimizar nuestros servicios de representación comercial.'
            ),
          ],
        ]),
        paragraph([
          textNode(
            'Promovêre no vende, alquila ni cede datos personales a terceros ajenos a su operación comercial, salvo requerimiento judicial o de autoridad administrativa competente, o cuando resulte estrictamente necesario para coordinar acciones conjuntas con las marcas representadas dentro del marco de la relación comercial solicitada por el Usuario.'
          ),
        ]),

        heading('h3', '3. Seguridad y Confidencialidad'),
        paragraph([
          textNode(
            'Promovêre adopta las medidas técnicas y organizativas necesarias para garantizar la seguridad y confidencialidad de los datos personales, evitando su adulteración, pérdida, consulta o tratamiento no autorizado.'
          ),
        ]),

        heading('h3', '4. Uso de Cookies'),
        paragraph([
          textNode(
            'El Sitio puede utilizar cookies propias y de terceros (como herramientas de analítica web) con el objetivo de mejorar la experiencia de navegación, analizar el tráfico del sitio y optimizar el rendimiento de los contenidos. El Usuario puede configurar su navegador para rechazar o eliminar las cookies en cualquier momento, aunque esto podría limitar algunas funcionalidades del Sitio.'
          ),
        ]),

        heading('h3', '5. Derechos de los Titulares de los Datos (Derechos ARCO)'),
        paragraph([
          textNode(
            'El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. Asimismo, podrá solicitar en cualquier momento la rectificación, actualización o supresión de sus datos de nuestras bases.'
          ),
        ]),
        paragraph([
          textNode(
            'Para ejercer estos derechos o darse de baja de nuestras comunicaciones comerciales, el Usuario puede:'
          ),
        ]),
        listNode('number', [
          [
            textNode(
              'Utilizar el enlace de "Desuscribirse" incluido al pie de todos nuestros correos electrónicos informativos.'
            ),
          ],
          [
            textNode('Enviar una solicitud por correo electrónico a '),
            textNode('marketing@promovere.com.ar', 1),
            textNode(' indicando en el asunto "Protección de Datos Personales".'),
          ],
        ]),

        quoteNode([
          textNode(
            'Leyenda obligatoria según Disposición 10/2008 de la DNPDP / AAIP (Argentina): ',
            1
          ),
          textNode(
            '"La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales."'
          ),
        ]),
      ],
    },
  }
}

async function run() {
  const payload = await getPayload({ config })

  const existing = await payload.find({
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
        content: buildVerbatimLegalContent(),
        appearance: {
          backgroundColor: 'blancoHumo',
          theme: 'light',
          overlayIntensity: 0,
        },
      },
    ],
  }

  if (existing.docs?.[0]) {
    await payload.update({
      collection: 'pages',
      id: existing.docs[0].id,
      data: legalPageData as any,
      overrideAccess: true,
    })
    console.log(
      '✅ Documento /terminos-y-condiciones actualizado en PostgreSQL con el 100% de los 6 artículos de Términos + 5 artículos de Privacidad + leyenda AAIP.'
    )
  } else {
    await payload.create({
      collection: 'pages',
      data: legalPageData as any,
      overrideAccess: true,
    })
    console.log(
      '✅ Documento /terminos-y-condiciones creado en PostgreSQL con el 100% del texto legal.'
    )
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error sincronizando /terminos-y-condiciones:', err)
  process.exit(1)
})
