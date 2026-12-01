import type { Metadata } from 'next';
import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageLivePreview from '@/components/PageLivePreview';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Términos y Condiciones y Política de Privacidad — Promovêre',
  description:
    'Términos y Condiciones de Uso y Política de Privacidad y Protección de Datos Personales de Promovêre (Ley N° 25.326, República Argentina).',
};

export default async function TerminosYCondicionesPage() {
  let pageDoc: any = null;
  let headerData: any = null;
  let footerData: any = null;
  let faqSettings: any = null;
  let siteSettings: any = null;

  try {
    const payload = await getPayload({ config });
    const [pageRes, headerRes, footerRes, faqRes, settingsRes] = await Promise.all([
      payload
        .find({
          collection: 'pages',
          where: { slug: { equals: 'terminos-y-condiciones' } },
          depth: 3,
          limit: 1,
        })
        .catch(() => ({ docs: [] })),
      payload.findGlobal({ slug: 'header', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'footer', depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'faq-settings' as any, depth: 1 }).catch(() => null),
      payload.findGlobal({ slug: 'site-settings', depth: 1 }).catch(() => null),
    ]);

    pageDoc = pageRes?.docs?.[0] || null;
    headerData = headerRes;
    footerData = footerRes;
    faqSettings = faqRes;
    siteSettings = settingsRes;
  } catch (error) {
    console.warn('Cargando respaldo editorial de Términos y Condiciones:', error);
  }

  // Verificar que el documento en Payload tenga contenido completo (>= 10 nodos Lexical)
  const firstRichText = Array.isArray(pageDoc?.layout)
    ? pageDoc.layout.find((b: any) => b?.blockType === 'richText')
    : null;
  const lexicalNodeCount = Array.isArray(firstRichText?.content?.root?.children)
    ? firstRichText.content.root.children.length
    : 0;

  if (pageDoc && pageDoc.isPublished !== false && lexicalNodeCount >= 10) {
    return (
      <PageLivePreview
        initialData={pageDoc}
        headerData={headerData}
        footerData={footerData}
        faqSettings={faqSettings}
        siteSettings={siteSettings}
        slug="terminos-y-condiciones"
      />
    );
  }

  // Respaldo editorial íntegro (100% de los artículos y párrafos oficiales)
  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      <Navbar data={headerData} />

      <div className="pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#1b87c7] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </Link>

          <header className="mb-10 pb-8 border-b border-gray-200">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-200 text-[#4d4e4f] text-[11px] font-bold uppercase tracking-wider mb-4">
              <FileText className="w-3.5 h-3.5 text-[#1b87c7]" />
              <span>Marco Legal B2B</span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-[#4d4e4f] tracking-tight leading-tight">
              Términos y Condiciones y Política de Privacidad
            </h1>
            <p className="text-sm sm:text-base text-[#4d4e4f]/75 mt-3">
              Última actualización: Diciembre de 2026 · Promovêre — Ciudad Autónoma de Buenos Aires, República Argentina.
            </p>
          </header>

          {/* SECCIÓN 1: TÉRMINOS Y CONDICIONES DE USO */}
          <article className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-7 mb-10">
            <div className="space-y-3">
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f]">
                1. TÉRMINOS Y CONDICIONES DE USO
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1b87c7]">
                Última actualización: Diciembre de 2026
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El presente documento establece los Términos y Condiciones Generales de Uso (en adelante, los &ldquo;Términos&rdquo;) que regulan el acceso y la utilización del sitio web www.promovere.com.ar y de los entornos digitales asociados, incluyendo Comunidad Promovêre (en adelante, el &ldquo;Sitio&rdquo;), titularidad de Promovêre (en adelante, la &ldquo;Empresa&rdquo;), con domicilio en la Ciudad Autónoma de Buenos Aires, República Argentina.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El acceso y navegación en el Sitio atribuyen la condición de usuario (en adelante, el &ldquo;Usuario&rdquo;) e implican la aceptación plena y sin reservas de todas las disposiciones incluidas en estos Términos.
              </p>
            </div>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                1. Objeto y Naturaleza Exclusivamente B2B
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El Sitio tiene carácter estrictamente institucional, informativo y comercial, orientado de manera exclusiva al sector turístico profesional bajo la modalidad Business-to-Business (B2B), abarcando agencias de viajes, operadores mayoristas, prensa especializada y socios comerciales.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>
                  <strong>Exclusión de venta directa (B2C):</strong> Promovêre actúa únicamente como representante comercial, de marketing y comunicación de destinos turísticos, cadenas hoteleras, operadores receptivos y empresas de servicios vinculados al turismo. Promovêre no comercializa paquetes turísticos, pasajes ni servicios directamente al público consumidor o pasajero final, ni actúa como agencia de viajes minorista.
                </li>
                <li>
                  <strong>Ausencia de vínculo contractual por reservas:</strong> Toda contratación, emisión o reserva de servicios turísticos de las marcas representadas se realiza exclusivamente a través de operadores mayoristas autorizados o mediante los canales directos habilitados por cada proveedor internacional. Promovêre no es parte en dichos contratos ni asume responsabilidad por la ejecución, cancelación o prestación efectiva de los servicios turísticos.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                2. Uso de Información Comercial, Tarifas y Materiales
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                La información sobre destinos, hoteles, promociones, tarifarios referenciales y herramientas de venta publicada en el Sitio o disponible en Comunidad Promovêre está dirigida exclusivamente a profesionales del turismo debidamente acreditados.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>
                  <strong>Carácter referencial:</strong> Las tarifas, cupos, vigencias y condiciones comerciales exhibidas tienen carácter meramente informativo y están sujetas a modificación sin previo aviso y a disponibilidad efectiva al momento de la reserva ante el operador o proveedor correspondiente.
                </li>
                <li>
                  <strong>Veracidad de los datos:</strong> El Usuario que complete formularios de registro, contacto o solicitud de visitas comerciales garantiza que los datos proporcionados son exactos, actuales y veraces, y que actúa en representación legítima de una empresa del sector.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                3. Propiedad Intelectual y Licencia de Uso de Materiales
              </h3>
              <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>
                  <strong>Titularidad de Promovêre:</strong> El diseño del Sitio, código fuente, textos, estructura, logotipos, marcas, desarrollos digitales y metodologías propias son propiedad exclusiva de Promovêre y se encuentran protegidos por las leyes de propiedad intelectual e industrial de la República Argentina y tratados internacionales.
                </li>
                <li>
                  <strong>Marcas Representadas:</strong> Los nombres comerciales, logotipos, fotografías, videos, folletos y demás activos digitales correspondientes a los destinos, cadenas hoteleras y empresas representadas pertenecen a sus respectivos titulares, quienes han autorizado su difusión a Promovêre con fines promocionales.
                </li>
                <li>
                  <strong>Uso permitido para agencias de viajes:</strong> Se autoriza a las agencias de viajes y operadores registrados a descargar y utilizar el material gráfico y promocional puesto a disposición en el Sitio únicamente para la promoción comercial de los productos de dichas marcas en sus propios canales de venta. Queda estrictamente prohibida su alteración, reproducción con fines ajenos a la comercialización del producto representado, reventa o cesión a terceros no autorizados.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                4. Enlaces a Sitios de Terceros y Disponibilidad Técnica
              </h3>
              <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>
                  <strong>Sitios externos:</strong> El Sitio puede contener enlaces (links) hacia plataformas de reservas, portales oficiales de destinos, herramientas de emisión o sitios web de terceros. Dichos enlaces se facilitan únicamente a modo operativo y de referencia. Promovêre no ejerce control sobre dichos sitios ni asume responsabilidad alguna por sus contenidos, disponibilidad técnica, seguridad o políticas de privacidad.
                </li>
                <li>
                  <strong>Continuidad del servicio:</strong> Promovêre no garantiza la disponibilidad ininterrumpida del Sitio y no será responsable por fallas técnicas, tareas de mantenimiento, interrupciones en las redes de telecomunicaciones o eventos de fuerza mayor.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                5. Modificaciones
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Promovêre se reserva el derecho de modificar, actualizar o eliminar en cualquier momento y sin previo aviso los contenidos del Sitio, así como los presentes Términos. Las modificaciones entrarán en vigencia desde el momento de su publicación en el Sitio.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                6. Legislación Aplicable y Jurisdicción
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Los presentes Términos se rigen e interpretan de acuerdo con las leyes vigentes en la República Argentina. Para cualquier controversia que pudiera derivarse de la interpretación, validez o cumplimiento de los mismos, las partes se someten a la jurisdicción de los Tribunales Ordinarios con asiento en la Ciudad Autónoma de Buenos Aires, renunciando a cualquier otro fuero o jurisdicción que pudiera corresponder.
              </p>
            </section>
          </article>

          {/* SECCIÓN 2: POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES */}
          <article className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-7">
            <div className="space-y-3">
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f]">
                2. POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3cac59]">
                Última actualización: Diciembre de 2026
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                En Promovêre respetamos la privacidad de nuestros usuarios, aliados comerciales y contactos profesionales, y garantizamos la protección de sus datos personales en estricto cumplimiento de la Ley N° 25.326 de Protección de Datos Personales de la República Argentina, su Decreto Reglamentario N° 1558/2001 y normas complementarias.
              </p>
            </div>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                1. Datos Recopilados
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                A través de los formularios de contacto, suscripción a boletines informativos (newsletters), inscripción a eventos/capacitaciones y registro en Comunidad Promovêre, podemos recopilar datos de carácter profesional y de contacto, tales como: nombre y apellido, cargo, razón social o nombre de fantasía de la agencia/operador, CUIT/identificación fiscal, ciudad, país, correo electrónico corporativo y teléfono de contacto.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                2. Finalidad del Tratamiento
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Los datos personales recabados serán incorporados a bases de datos titularidad de Promovêre y utilizados exclusivamente para las siguientes finalidades:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>Gestionar consultas comerciales y coordinar visitas o reuniones con nuestros ejecutivos de cuentas.</li>
                <li>Brindar acceso a herramientas digitales, kits de comunicación, tarifarios y novedades de las marcas representadas.</li>
                <li>Enviar invitaciones a capacitaciones, webinars, caravanas comerciales, desayunos de trabajo y eventos del sector turístico.</li>
                <li>Realizar estadísticas internas y análisis de mercado para optimizar nuestros servicios de representación comercial.</li>
              </ul>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Promovêre no vende, alquila ni cede datos personales a terceros ajenos a su operación comercial, salvo requerimiento judicial o de autoridad administrativa competente, o cuando resulte estrictamente necesario para coordinar acciones conjuntas con las marcas representadas dentro del marco de la relación comercial solicitada por el Usuario.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                3. Seguridad y Confidencialidad
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Promovêre adopta las medidas técnicas y organizativas necesarias para garantizar la seguridad y confidencialidad de los datos personales, evitando su adulteración, pérdida, consulta o tratamiento no autorizado.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                4. Uso de Cookies
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El Sitio puede utilizar cookies propias y de terceros (como herramientas de analítica web) con el objetivo de mejorar la experiencia de navegación, analizar el tráfico del sitio y optimizar el rendimiento de los contenidos. El Usuario puede configurar su navegador para rechazar o eliminar las cookies en cualquier momento, aunque esto podría limitar algunas funcionalidades del Sitio.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                5. Derechos de los Titulares de los Datos (Derechos ARCO)
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. Asimismo, podrá solicitar en cualquier momento la rectificación, actualización o supresión de sus datos de nuestras bases.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Para ejercer estos derechos o darse de baja de nuestras comunicaciones comerciales, el Usuario puede:
              </p>
              <ol className="list-decimal pl-6 space-y-1.5 text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <li>Utilizar el enlace de &ldquo;Desuscribirse&rdquo; incluido al pie de todos nuestros correos electrónicos informativos.</li>
                <li>
                  Enviar una solicitud por correo electrónico a{' '}
                  <a
                    href="mailto:marketing@promovere.com.ar?subject=Protecci%C3%B3n%20de%20Datos%20Personales"
                    className="text-[#1b87c7] font-semibold hover:underline"
                  >
                    marketing@promovere.com.ar
                  </a>{' '}
                  indicando en el asunto <strong>&ldquo;Protección de Datos Personales&rdquo;</strong>.
                </li>
              </ol>
            </section>

            {/* Recuadro destacado: Leyenda obligatoria Disposición 10/2008 DNPDP / AAIP */}
            <aside className="rounded-2xl bg-[#f9f9f9] border-l-4 border-[#1b87c7] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1b87c7] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h4 className="font-heading text-sm sm:text-base font-bold text-[#4d4e4f]">
                    Leyenda obligatoria según Disposición 10/2008 de la DNPDP / AAIP (Argentina):
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                    &ldquo;La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.&rdquo;
                  </p>
                </div>
              </div>
            </aside>
          </article>
        </div>
      </div>

      <Footer data={footerData} faqData={faqSettings} settings={siteSettings} />
    </main>
  );
}
