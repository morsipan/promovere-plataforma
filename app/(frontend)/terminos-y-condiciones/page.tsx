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

  // Si existe la página publicada en Payload CMS con bloques configurados, renderizar con Live Preview
  if (
    pageDoc &&
    pageDoc.isPublished !== false &&
    Array.isArray(pageDoc.layout) &&
    pageDoc.layout.length > 0
  ) {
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

  // Respaldo editorial limpio y completo
  return (
    <main className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans">
      <Navbar data={headerData} />

      <div className="pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
          <article className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-8 mb-10">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f] mb-2">
                1. Términos y Condiciones de Uso
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1b87c7] mb-4">
                Última actualización: Diciembre de 2026
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Bienvenido al sitio web institucional de <strong>Promovêre</strong> (
                <span className="font-medium">www.promovere.com.ar</span>) y a su plataforma digital{' '}
                <strong>Comunidad Promovêre</strong>, con domicilio legal en la Ciudad Autónoma de Buenos Aires, República Argentina. El acceso, la navegación y la utilización de este sitio web implican la aceptación plena y sin reservas de los presentes Términos y Condiciones de Uso.
              </p>
            </div>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                1. Objeto y Naturaleza Exclusivamente B2B
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Exclusión de venta directa (B2C):</strong> Promovêre es una agencia de representación comercial, marketing y relaciones públicas turísticas que opera exclusivamente bajo un modelo B2B (Business-to-Business) dirigido a operadores mayoristas, agencias de viajes y profesionales del trade turístico. Promovêre no comercializa paquetes turísticos, pasajes aéreos ni reservas hoteleras al pasajero final.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Ausencia de vínculo contractual por reservas:</strong> La información publicada sobre destinos, cadenas hoteleras, DMCs y proveedores turísticos representados tiene carácter estrictamente informativo y promocional para el trade. Toda reserva, contratación o emisión de servicios deberá realizarse a través de los operadores mayoristas autorizados o canales oficiales de cada marca, sin que Promovêre asuma responsabilidad contractual por prestaciones entre terceros.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                2. Uso de Información Comercial, Tarifas y Materiales
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Carácter referencial:</strong> Las descripciones de servicios, novedades editoriales, fichas técnicas, capacitaciones y comunicaciones comerciales publicadas en el sitio o en Comunidad Promovêre tienen carácter orientativo y están sujetas a modificaciones sin previo aviso por parte de los proveedores representados. En el sitio público no se exhiben tarifas ni precios al consumidor final.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Veracidad de los datos:</strong> Los usuarios que completen formularios de contacto o se registren en Comunidad Promovêre se comprometen a proporcionar datos veraces, exactos y actualizados, declarando desempeñarse como profesionales o entidades del sector turístico.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                3. Propiedad Intelectual y Licencia de Uso de Materiales
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Titularidad de Promovêre:</strong> Todos los contenidos, diseños gráficos, logotipos, textos, piezas editoriales, software y estructura del sitio son propiedad exclusiva de Promovêre o cuentan con las debidas autorizaciones de uso, encontrándose protegidos por las leyes de propiedad intelectual y derechos de autor vigentes.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Marcas Representadas:</strong> Las marcas, logotipos, fotografías y materiales de los destinos, cadenas hoteleras y DMCs representados pertenecen a sus respectivos titulares y se exhiben en el marco de acuerdos oficiales de representación y promoción comercial.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Uso permitido para agencias de viajes:</strong> Los kits promocionales, piezas para redes sociales y fichas técnicas puestos a disposición dentro de Comunidad Promovêre se otorgan bajo una licencia limitada, no exclusiva y revocable únicamente para que agencias de viajes y operadores mayoristas promocionen dichos destinos y productos ante sus clientes, respetando la identidad visual de cada marca y sin alterar sus términos oficiales.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                4. Enlaces a Sitios de Terceros y Disponibilidad Técnica
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Sitios externos:</strong> Este sitio puede contener enlaces a portales externos de marcas representadas, medios de prensa o plataformas asociadas. Promovêre no controla ni asume responsabilidad por el contenido, las políticas de privacidad ni el funcionamiento de dichos sitios de terceros.
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>Continuidad del servicio:</strong> Promovêre realiza esfuerzos razonables para mantener el sitio disponible y actualizado, pero no garantiza la inexistencia de interrupciones temporales por tareas de mantenimiento, actualizaciones técnicas o causas de fuerza mayor.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                5. Modificaciones
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Promovêre se reserva el derecho de modificar, actualizar o reemplazar total o parcialmente los presentes Términos y Condiciones en cualquier momento. Las modificaciones entrarán en vigencia a partir de su publicación en esta misma sección.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                6. Legislación Aplicable y Jurisdicción
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Estos Términos y Condiciones se rigen e interpretan de acuerdo con las leyes vigentes de la República Argentina. Ante cualquier controversia derivada de su interpretación o cumplimiento, las partes se someten a la jurisdicción de los Tribunales Ordinarios de la Ciudad Autónoma de Buenos Aires, renunciando a cualquier otro fuero o jurisdicción.
              </p>
            </section>
          </article>

          {/* SECCIÓN 2: POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS PERSONALES */}
          <article className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 sm:p-10 space-y-8">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-black text-[#4d4e4f] mb-2">
                2. Política de Privacidad y Protección de Datos Personales
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3cac59] mb-4">
                Última actualización: Diciembre de 2026
              </p>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Promovêre protege la privacidad y los datos personales de los profesionales, agencias de viajes, operadores mayoristas y contactos comerciales que interactúan con nuestros canales digitales, en estricto cumplimiento de la{' '}
                <strong>Ley N° 25.326 de Protección de Datos Personales</strong>, su Decreto Reglamentario N° 1558/2001 y demás normativa complementaria de la República Argentina.
              </p>
            </div>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                1. Datos Recopilados
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                A través de los formularios de contacto, inscripciones a eventos/capacitaciones y registro en Comunidad Promovêre podemos recopilar datos de identificación y contacto profesional tales como: nombre y apellido, correo electrónico laboral, teléfono o WhatsApp comercial, nombre de la agencia u operador, cargo/perfil comercial, país de operación e intereses de destinos o segmentos turísticos.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                2. Finalidad del Tratamiento
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Los datos personales proporcionados serán tratados exclusivamente con las siguientes finalidades vinculadas a nuestra actividad B2B:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base text-[#4d4e4f]/85">
                <li>Responder consultas comerciales, solicitudes de información y requerimientos de marcas o agencias de viajes.</li>
                <li>Gestionar el acceso, validación de perfil y participación en Comunidad Promovêre, webinars, capacitaciones, roadshows y eventos del trade.</li>
                <li>Enviar novedades editoriales, kits de promoción, calendarios de capacitación y comunicaciones comerciales relevantes de Promovêre y sus marcas representadas.</li>
                <li>Elaborar estadísticas internas agregadas y no identificables para mejorar nuestros contenidos, herramientas y servicio al trade turístico.</li>
              </ul>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                <strong>No cesión a terceros:</strong> Promovêre no vende, alquila ni cede bases de datos personales a terceros ajenos a su operación, salvo obligación legal o autorización expresa del titular.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                3. Seguridad y Confidencialidad
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Adoptamos medidas técnicas y organizativas razonables para garantizar la seguridad, integridad y confidencialidad de los datos personales, evitando su adulteración, pérdida, consulta o tratamiento no autorizado.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                4. Uso de Cookies
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                Este sitio utiliza cookies técnicas esenciales para el funcionamiento seguro de las sesiones de usuario (como el acceso a Comunidad Promovêre) y métricas agregadas de navegación con el fin de optimizar la experiencia de uso. El usuario puede configurar o deshabilitar las cookies desde las preferencias de su navegador.
              </p>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-heading text-lg sm:text-xl font-bold text-[#4d4e4f]">
                5. Derechos de los Titulares de los Datos (Derechos ARCO)
              </h3>
              <p className="text-sm sm:text-base text-[#4d4e4f]/85 leading-relaxed">
                El titular de los datos personales podrá ejercer en cualquier momento sus derechos de <strong>Acceso, Rectificación, Actualización y Supresión (Derechos ARCO)</strong>, así como solicitar la baja de comunicaciones comerciales utilizando la opción de <em>&ldquo;Desuscribirse&rdquo;</em> incluida en nuestros envíos o escribiendo a{' '}
                <a
                  href="mailto:marketing@promovere.com.ar?subject=Protecci%C3%B3n%20de%20Datos%20Personales"
                  className="text-[#1b87c7] font-semibold hover:underline"
                >
                  marketing@promovere.com.ar
                </a>{' '}
                con el asunto <strong>&ldquo;Protección de Datos Personales&rdquo;</strong>.
              </p>
            </section>

            {/* Recuadro destacado: Leyenda obligatoria Disposición 10/2008 DNPDP / AAIP */}
            <aside className="rounded-2xl bg-[#f9f9f9] border-l-4 border-[#1b87c7] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1b87c7] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h4 className="font-heading text-sm sm:text-base font-bold text-[#4d4e4f]">
                    Leyenda obligatoria — Disposición 10/2008 (DNPDP / AAIP — República Argentina)
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4d4e4f]/85 leading-relaxed">
                    El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La{' '}
                    <strong>AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA</strong>, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.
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
