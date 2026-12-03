// ==============================================================================
// Promovêre CMS — Fuente Única de Documentación de Módulos (Knowledge Base)
// Uso exclusivo interno en /admin para perfiles `admin` y `editor`.
// ==============================================================================

export type ModuleCategory =
  | 'Portada y Conversión'
  | 'Comercial y Marcas'
  | 'Editorial y Prensa'
  | 'Contenido y Confianza'
  | 'Comunidad B2B';

export interface MediaSpecRow {
  slot: string;
  desktop: string;
  mobile: string;
  formats: string;
  maxWeight: string;
  notes?: string;
}

export interface ModuleDocItem {
  slug: string;
  name: string;
  category: ModuleCategory;
  summary: string;
  whyToUse: string;
  howToUse: string[];
  avoid: string[];
  mediaSpecs: MediaSpecRow[];
}

export const MODULE_CATEGORIES: ModuleCategory[] = [
  'Portada y Conversión',
  'Comercial y Marcas',
  'Editorial y Prensa',
  'Contenido y Confianza',
  'Comunidad B2B',
];

export const MODULES_KNOWLEDGE_BASE: ModuleDocItem[] = [
  {
    slug: 'hero',
    name: 'Hero Banner (Principal)',
    category: 'Portada y Conversión',
    summary:
      'Encabezado principal de alto impacto para portada o páginas internas con soporte de foto, video en escritorio con respaldo móvil, fondo SVG y colores de marca en el título.',
    whyToUse:
      'Úsalo siempre como primer módulo de la Home o de una landing institucional/de servicio para presentar la propuesta de valor en menos de 3 segundos y guiar al usuario hacia Representaciones o Comunidad.',
    howToUse: [
      'Define el título principal usando Texto Previo + Palabra Destacada (o Título Completo). Puedes colorear letras puntuales con <span style="color:#1b87c7">v</span> o <span style="color:#3cac59">ê</span> (solo paleta oficial #1b87c7, #3cac59, #4d4e4f, #f9f9f9).',
      'En Apariencia, elige un Fondo Gráfico SVG del repositorio o sube una Fotografía de Fondo desde Biblioteca Multimedia.',
      'Si deseas movimiento en escritorio, carga un Video de Fondo (MP4/WebM) y deja activo "Priorizar imagen estática en Mobile" para usar la foto como poster y respaldo móvil sin consumir datos.',
      'Ajusta Color del Overlay e Intensidad (0% a 95%) para asegurar contraste óptimo de los textos blancos sobre la foto o video.',
      'Configura los 2 CTAs con rutas reales (ej. #representaciones y /comunidad).',
    ],
    avoid: [
      'No publiques tarifas ni precios públicos en el subtítulo ni en badges.',
      'No uses videos pesados (> 8 MB) ni sin imagen de respaldo para celulares.',
      'No pegues HTML complejo ni scripts en el título: el parser solo admite <span> con colores de marca.',
    ],
    mediaSpecs: [
      {
        slot: 'Fotografía de Fondo / Poster',
        desktop: '1920 × 1080 px (16:9 horizontal)',
        mobile: '1080 × 1350 px o encuadre central seguro',
        formats: 'WebP (preferido), JPG',
        maxWeight: '≤ 350 KB',
        notes: 'Se usa como poster y fondo principal en mobile si hay video.',
      },
      {
        slot: 'Video de Fondo (Opcional)',
        desktop: '1920 × 1080 px · 24/30 fps · sin audio',
        mobile: 'Usa imagen estática automáticamente',
        formats: 'MP4 (H.264) o WebM',
        maxWeight: '≤ 6 MB (loop 8–15 s)',
        notes: 'Siempre en bucle silenciado; el overlay del bloque se aplica encima.',
      },
    ],
  },
  {
    slug: 'services',
    name: 'Servicios 360°',
    category: 'Comercial y Marcas',
    summary:
      'Grilla de tarjetas con las unidades de negocio de Promovêre (Vê REPS®, Marketing Turístico, Relaciones Públicas, Events, Trade y FAMS) y enlace a sus páginas dedicadas.',
    whyToUse:
      'Presenta de forma ordenada y escaneable el ecosistema comercial B2B de Promovêre y dirige a las páginas detalladas de cada servicio principal.',
    howToUse: [
      'Carga cada servicio con subtítulo breve, título claro, descripción concisa y hasta 4 puntos destacados.',
      'Sube el logo SVG oficial de cada servicio en "Imagen de Branding": se renderiza limpio directamente sobre el título (sin recuadro ni numeración lateral).',
      'Las 3 primeras tarjetas enlazan automáticamente a /servicios/representaciones-turisticas, /servicios/marketing-turistico y /servicios/relaciones-publicas.',
      'Ajusta Apariencia (color de fondo, fondo SVG opcional y overlay 0%–95%) si deseas diferenciar esta sección.',
    ],
    avoid: [
      'No agregues tarifas, paquetes con precios ni promesas comerciales no validadas.',
      'No subas logos con fondo blanco opaco si el fondo de tarjeta o sección no coincide; usa SVG transparente.',
    ],
    mediaSpecs: [
      {
        slot: 'Logo del Servicio',
        desktop: '240 × 80 px (alto útil 56–64 px)',
        mobile: 'Escala proporcional automática',
        formats: 'SVG (preferido) o PNG transparente',
        maxWeight: '≤ 80 KB',
        notes: 'Alineado a la izquierda directamente sobre el título.',
      },
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: '1920 × 1080 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 250 KB',
      },
    ],
  },
  {
    slug: 'representations',
    name: 'Representaciones Turísticas (Vê REPS®)',
    category: 'Comercial y Marcas',
    summary:
      'Mosaico visual de destinos, cadenas hoteleras y DMCs representados oficialmente, conectado en vivo a la colección Representaciones.',
    whyToUse:
      'Muestra el portfolio oficial de marcas representadas y dirige cada tarjeta a su ficha completa en /reps/[slug] y al catálogo en Comunidad.',
    howToUse: [
      'Gestiona las marcas desde Sitios → Representaciones: solo las marcadas con "Publicada" (isPublished = true) aparecen en la Home y en /reps/[slug].',
      'Si despublicas una Rep, desaparece automáticamente de la Home y su URL devuelve 404.',
      'En este bloque de página puedes editar badge, título, subtítulo y la Apariencia de la sección.',
    ],
    avoid: [
      'No dupliques Reps manualmente dentro del bloque si ya están administradas en la colección Representaciones.',
      'No incluyas tarifas de alojamiento ni cotizaciones públicas.',
    ],
    mediaSpecs: [
      {
        slot: 'Portada de cada Rep (en colección Reps)',
        desktop: '1200 × 900 px (4:3 o 16:10)',
        mobile: '800 × 800 px (encuadre centrado)',
        formats: 'WebP, JPG',
        maxWeight: '≤ 250 KB',
      },
      {
        slot: 'Logo de la Rep',
        desktop: '300 × 300 px (cuadrado o horizontal con margen)',
        mobile: '48 × 48 px en tarjeta',
        formats: 'SVG, PNG transparente',
        maxWeight: '≤ 100 KB',
      },
    ],
  },
  {
    slug: 'distribution',
    name: 'Red de Distribución en LATAM',
    category: 'Comercial y Marcas',
    summary:
      'Sección de alcance comercial B2B con métricas clave, países emisores de LATAM y carrete continuo infinito de logos de operadores y marcas.',
    whyToUse:
      'Demuestra la capilaridad regional de Promovêre frente a marcas internacionales y respalda el alcance comercial con los logos reales de la red de distribución.',
    howToUse: [
      'Actualiza las métricas de alcance y los 2 CTAs (por ejemplo contacto comercial y /comunidad).',
      'En "Carrusel de Marcas / Operadores" puedes agregar, reordenar, activar/desactivar o reemplazar cualquiera de los logos desde Biblioteca Multimedia.',
      'Controla velocidad (Lenta / Normal / Rápida) y pausa al pasar el cursor. El carrete corre continuo y limpio sin degradados laterales.',
      'Al editar en Live Preview, los logos se preservan automáticamente sin desaparecer.',
    ],
    avoid: [
      'No cargues logos borrosos o sin recortar; usa archivos recortados con buen margen interno.',
      'No desactives todos los ítems si el toggle "Mostrar Carrusel" permanece encendido.',
    ],
    mediaSpecs: [
      {
        slot: 'Logos del Carrete de Operadores',
        desktop: '320 × 120 px (altura renderizada 48–56 px)',
        mobile: 'Escala proporcional en tarjeta de 155 × 76 px',
        formats: 'PNG transparente, WebP o SVG',
        maxWeight: '≤ 80 KB por logo',
        notes: 'Fondo blanco o transparente limpio; se muestran dentro de tarjetas blancas.',
      },
    ],
  },
  {
    slug: 'partners',
    name: 'Partners / Nuestras Campañas',
    category: 'Comercial y Marcas',
    summary:
      'Grilla de marcas globales y aliados estratégicos con los que Promovêre desarrolla campañas de marketing y relaciones públicas en LATAM.',
    whyToUse:
      'Refuerza credibilidad institucional mostrando casos y marcas que confían en las campañas anuales de marketing y PR de Promovêre.',
    howToUse: [
      'Edita el listado de marcas (nombre, categoría, breve descripción y logo opcional desde Media).',
      'Configura el botón CTA hacia #contacto o hacia la página de servicio correspondiente.',
      'Personaliza fondo, color de acento y overlay (0%–95%) desde el grupo Apariencia.',
    ],
    avoid: [
      'No satures cada tarjeta con párrafos extensos; mantené descripciones de 1 a 2 líneas.',
    ],
    mediaSpecs: [
      {
        slot: 'Logo de Marca Aliada',
        desktop: '280 × 120 px',
        mobile: 'Escala proporcional automática',
        formats: 'SVG, PNG transparente, WebP',
        maxWeight: '≤ 100 KB',
      },
    ],
  },
  {
    slug: 'partnersMarquee',
    name: 'Marquesina de Logos (Partners)',
    category: 'Comercial y Marcas',
    summary:
      'Banda horizontal animada de logotipos con modo desplazamiento infinito o transición por lotes y control de escala de grises.',
    whyToUse:
      'Ideal para páginas internas o de servicios donde se quiera mostrar una barra liviana y continua de logos de clientes o aliados.',
    howToUse: [
      'Elige tipo de animación (Infinite Scroll o Batch Fade) y velocidad.',
      'Define si los logos se muestran en escala de grises con color al hover o siempre a color.',
      'Sube logos horizontales con fondo transparente desde Media y agrega URL opcional si corresponde.',
    ],
    avoid: [
      'Evita mezclar logos verticales muy altos con logos apaisados sin margen equilibrado.',
    ],
    mediaSpecs: [
      {
        slot: 'Logo Horizontal',
        desktop: '320 × 100 px (proporción ~3:1)',
        mobile: 'Escala proporcional automática',
        formats: 'SVG, PNG transparente, WebP',
        maxWeight: '≤ 80 KB',
      },
    ],
  },
  {
    slug: 'impactBanner',
    name: 'Banner de Impacto (ImpactBanner)',
    category: 'Portada y Conversión',
    summary:
      'Banner modular de alto impacto con 5 estilos de fondo (Gradiente, Color Sólido, Imagen Fotográfica, Video con respaldo Mobile o Fondo Gráfico SVG) y hasta 2 botones CTA.',
    whyToUse:
      'Úsalo como separador estratégico o llamado a la acción intermedio en páginas internas, servicios o Comunidad.',
    howToUse: [
      'Elige Estilo de Fondo: Gradiente, Color Sólido, Imagen, Video o Fondo Gráfico SVG del repositorio.',
      'Si eliges Video, sube el MP4/WebM en Video de Fondo, sube la Fotografía de Fondo como poster/respaldo móvil y deja marcado "Usar imagen estática en Mobile".',
      'Ajusta Color del Overlay e Intensidad (0% a 95%) y selecciona Tema Dark o Light para asegurar contraste del texto.',
      'Agrega 1 o 2 botones CTA (Primario y Secundario) y un gráfico secundario opcional.',
    ],
    avoid: [
      'No uses más de 2 botones CTA ni títulos de más de 2 líneas.',
      'Evita activar overlay en 0% si el texto blanco queda sobre una fotografía clara.',
      'Evita subir GIFs o piezas diseñadas exclusivamente para escritorio sin adaptar: pierden legibilidad o se recortan en celular.',
    ],
    mediaSpecs: [
      {
        slot: 'Fotografía de Fondo / Poster',
        desktop: '1920 × 600 px (estándar) o 1200 × 150 px (altura natural)',
        mobile: '1080 × 720 px (encuadre centrado)',
        formats: 'WebP, JPG',
        maxWeight: '≤ 300 KB',
      },
      {
        slot: 'Video de Fondo (Opcional)',
        desktop: '1920 × 720 px o 1920 × 1080 px',
        mobile: 'Usa fotografía estática automáticamente',
        formats: 'MP4 (H.264) o WebM',
        maxWeight: '≤ 6 MB',
      },
      {
        slot: 'Elemento Visual Secundario',
        desktop: '600 × 400 px',
        mobile: 'Escala fluida debajo del texto',
        formats: 'PNG transparente, SVG, WebP',
        maxWeight: '≤ 150 KB',
      },
    ],
  },
  {
    slug: 'fullWidthImage',
    name: 'Banner Full-Width (Ancho Completo)',
    category: 'Portada y Conversión',
    summary:
      'Banner publicitario o editorial de ancho completo con soporte de imagen desktop + imagen mobile diferenciada, video con respaldo móvil, fondo SVG y enlace completo o por botón.',
    whyToUse:
      'Perfecto para campañas visuales, banners promocionales de marcas representadas o divisores fotográficos con o sin texto superpuesto.',
    howToUse: [
      'Sube la Imagen Principal (Desktop) y, para una experiencia óptima en celular, carga también la Imagen Adaptativa para Móvil (768 × 320 px a 1080 × 450 px, peso ≤ 200 KB).',
      'Si no se carga versión mobile, el sistema utiliza automáticamente la imagen principal de escritorio como respaldo.',
      'También puedes elegir un Fondo Gráfico SVG o un Video de Fondo (MP4/WebM) manteniendo la imagen estática como respaldo en celular.',
      'Usa "100% Altura Real de la Imagen" para banners con medidas exactas (ej. 1200 × 150 px) o alturas fijas para héroes visuales.',
      'Regula Color del Overlay e Intensidad (0% a 95%); en 0% la imagen se muestra completamente limpia.',
    ],
    avoid: [
      'Evita subir GIFs o piezas horizontales pensadas exclusivamente para escritorio sin adaptar: pierden legibilidad, pesan demasiado o se recortan en celular.',
      'Si tu banner ya trae texto incrustado en la imagen, deja Intensidad del Overlay en 0% y no agregues título superpuesto.',
    ],
    mediaSpecs: [
      {
        slot: 'Banner Desktop',
        desktop: '1920 × 500 px (fijo) o 1200 × 150–280 px (altura natural)',
        mobile: 'Respaldo automático si no se carga Imagen Móvil',
        formats: 'WebP (preferido), JPG, PNG',
        maxWeight: '≤ 300 KB',
      },
      {
        slot: 'Banner Mobile (Recomendado)',
        desktop: 'No se muestra en desktop',
        mobile: '768 × 320 px a 1080 × 450 px',
        formats: 'WebP, JPG (sin GIFs)',
        maxWeight: '≤ 200 KB',
        notes: 'Priorizar encuadre limpio y texto legible en pantalla chica (375–390 px).',
      },
    ],
  },
  {
    slug: 'ctaBanner',
    name: 'Banner de Conversión (CTA)',
    category: 'Portada y Conversión',
    summary:
      'Tarjeta destacada con esquinas redondeadas orientada a agendar reuniones comerciales o derivar a Comunidad Promovêre.',
    whyToUse:
      'Úsalo al cierre de páginas de servicios o campañas para convertir lectores en reuniones comerciales o altas de agencias en Comunidad.',
    howToUse: [
      'Completa badge, título directo, argumento de valor y hasta dos botones (primario + secundario).',
      'En Apariencia puedes aplicar color corporativo sólido, un Fondo Gráfico SVG o una foto con overlay (0%–95%).',
    ],
    avoid: [
      'No incluyas más de 2 acciones simultáneas ni textos extensos que empujen los botones fuera de foco.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Tarjeta (Opcional)',
        desktop: '1600 × 640 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP, JPG',
        maxWeight: '≤ 250 KB',
      },
    ],
  },
  {
    slug: 'contact',
    name: 'Contacto Institucional',
    category: 'Portada y Conversión',
    summary:
      'Sección de contacto B2B con datos oficiales de Promovêre (Buenos Aires) y formulario de consultas comerciales.',
    whyToUse:
      'Brinda un punto de contacto directo al pie de la Home o de las páginas de Servicios para marcas, destinos y operadores.',
    howToUse: [
      'Personaliza título, bajada y datos institucionales si se requiere una variante específica.',
      'Mantén el ancla #contacto para que todos los botones de consulta comercial desplacen correctamente hasta el formulario.',
    ],
    avoid: [
      'No modifiques el correo ni el teléfono por datos ficticios; verifica siempre con el equipo comercial.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: '1920 × 1080 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 250 KB',
      },
    ],
  },
  {
    slug: 'blog',
    name: 'Blog / Promo News',
    category: 'Editorial y Prensa',
    summary:
      'Grilla editorial conectada a la colección Blog (News → Blog), con apertura en pestaña nueva, categorías y banners configurables en Ajustes de blog.',
    whyToUse:
      'Difunde novedades propias de Promovêre, lanzamientos de marcas representadas y tendencias del trade latinoamericano.',
    howToUse: [
      'Crea y edita las notas desde News → Blog (todas abren en pestaña nueva target="_blank").',
      'Configura títulos, metadatos y Banners Destacados (Desktop + Mobile) desde News → Ajustes de blog.',
      'En la Home se muestran automáticamente las últimas 6 publicaciones con CTA a /blog.',
    ],
    avoid: [
      'No agregues enlaces de "fuente original" ni encabezados redundantes en las notas.',
      'No subas portadas sin relación horizontal para evitar recortes en las tarjetas.',
    ],
    mediaSpecs: [
      {
        slot: 'Portada de Nota de Blog',
        desktop: '1200 × 675 px (16:9)',
        mobile: 'Escala proporcional en tarjeta',
        formats: 'WebP, JPG',
        maxWeight: '≤ 220 KB',
      },
      {
        slot: 'Banners de Promo News (en Ajustes de blog)',
        desktop: '1200 × 220 px (horizontal)',
        mobile: '768 × 320 px (imagen mobile dedicada)',
        formats: 'WebP, JPG, PNG',
        maxWeight: '≤ 250 KB',
      },
    ],
  },
  {
    slug: 'press',
    name: 'Prensa y Contenidos (Videos)',
    category: 'Editorial y Prensa',
    summary:
      'Sección unificada que combina notas en medios externos (target="_blank") y entrevistas/coberturas audiovisuales con reproductor modal único.',
    whyToUse:
      'Visibiliza la presencia mediática de Promovêre en prensa especializada del trade y concentra entrevistas en video sin sacar al usuario del sitio.',
    howToUse: [
      'Administra notas externas y videos desde News → Prensa y Contenidos.',
      'Las notas externas abren en pestaña nueva; los videos se reproducen en el modal único de YouTube/Vimeo sin duplicar iframes.',
      'Configura los banners intercalados de Prensa/Contenidos (Desktop + Mobile) desde News → Ajustes de blog.',
    ],
    avoid: [
      'No cargues notas sin URL externa válida ni videos con enlaces rotos.',
    ],
    mediaSpecs: [
      {
        slot: 'Portada de Nota / Miniatura de Video',
        desktop: '800 × 600 px (4:3) o 1200 × 675 px (16:9)',
        mobile: 'Escala fluida en tarjeta apilada',
        formats: 'WebP, JPG (o miniatura automática de YouTube)',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'prMetrics',
    name: 'Métricas de Relaciones Públicas (PR)',
    category: 'Editorial y Prensa',
    summary:
      'Tres indicadores de impacto editorial (Alcance de PR, Ad Value y Cantidad de Eventos) con enlace directo a la página de Relaciones Públicas.',
    whyToUse:
      'Respalda con evidencia cuantitativa el valor del área de Relaciones Públicas en América Latina.',
    howToUse: [
      'Edita únicamente valores reales validados por el equipo (si aún no están cerrados, mantén "A definir").',
      'Ajusta colores y fondo desde Apariencia manteniendo legibilidad de los números destacados.',
    ],
    avoid: [
      'Nunca inventes métricas, alcances ni cifras de Ad Value no verificadas.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: '1920 × 800 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'faq',
    name: 'Preguntas Frecuentes (FAQ)',
    category: 'Contenido y Confianza',
    summary:
      'Acordeón de preguntas y respuestas estructuradas para aclarar el modelo B2B y procesos de trabajo en páginas internas.',
    whyToUse:
      'Resuelve dudas frecuentes en páginas de servicios o landings específicas (recuerda que las FAQs generales del sitio viven exclusivamente en el Footer para AEO).',
    howToUse: [
      'Redacta preguntas claras y respuestas breves de 2 a 4 líneas.',
      'Asegura consistencia con el modelo 100% B2B de Promovêre.',
    ],
    avoid: [
      'No agregues un enlace de FAQ en el menú superior (Navbar): las FAQs institucionales pertenecen al Footer.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'testimonials',
    name: 'Testimonios',
    category: 'Contenido y Confianza',
    summary:
      'Tarjetas con citas de directivos de cadenas hoteleras, oficinas de turismo y operadores aliados.',
    whyToUse:
      'Aporta prueba social cualitativa de clientes y socios del trade latinoamericano.',
    howToUse: [
      'Incluye cita breve, nombre, cargo y organización real.',
      'Sube opcionalmente un retrato cuadrado bien iluminado desde Media.',
    ],
    avoid: [
      'No publiques testimonios ficticios ni citas sin autorización de marca.',
    ],
    mediaSpecs: [
      {
        slot: 'Avatar / Retrato (Opcional)',
        desktop: '200 × 200 px (1:1)',
        mobile: '200 × 200 px (1:1)',
        formats: 'WebP, JPG',
        maxWeight: '≤ 80 KB',
      },
    ],
  },
  {
    slug: 'stats',
    name: 'Estadísticas / Indicadores',
    category: 'Contenido y Confianza',
    summary:
      'Bloque modular de cifras clave (ej. años de trayectoria, cobertura regional, acciones anuales) adaptable a cualquier página interna.',
    whyToUse:
      'Permite destacar 3 o 4 métricas reales en páginas de servicios o presentaciones institucionales.',
    howToUse: [
      'Usa valores cortos y claros (ej. "+10 años", "100% B2B") con etiqueta concisa.',
      'Combina con fondo Gris Antracita o Fondo SVG corporativo y texto Dark para mayor impacto.',
    ],
    avoid: [
      'No incluyas más de 4 métricas por fila ni inventes cifras.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: '1920 × 700 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'gallery',
    name: 'Galería Visual',
    category: 'Contenido y Confianza',
    summary:
      'Grilla fotográfica responsive para mostrar eventos, workshops, roadshows, Fam Tours o destinos representados.',
    whyToUse:
      'Ideal para documentar visualmente acciones presenciales, ferias internacionales (FIT, WTM, ANATO) y experiencias de marca.',
    howToUse: [
      'Sube fotografías con proporción coherente (preferentemente 4:3 o 16:9) desde Biblioteca Multimedia.',
      'Completa el texto alternativo (Alt) y epígrafe breve para accesibilidad y SEO.',
    ],
    avoid: [
      'Evita mezclar fotos de muy baja resolución (< 800 px) con imágenes de alta calidad.',
    ],
    mediaSpecs: [
      {
        slot: 'Fotografías de Galería',
        desktop: '1200 × 900 px (4:3) o 1280 × 720 px (16:9)',
        mobile: 'Escala fluida a 1–2 columnas',
        formats: 'WebP, JPG',
        maxWeight: '≤ 250 KB por foto',
      },
    ],
  },
  {
    slug: 'timeline',
    name: 'Línea de Tiempo / Trayectoria',
    category: 'Contenido y Confianza',
    summary:
      'Secuencia cronológica o por etapas para contar la historia de Promovêre o el proceso de trabajo de un servicio.',
    whyToUse:
      'Excelente para la página Nosotros o para detallar metodologías paso a paso en páginas de servicios.',
    howToUse: [
      'Ordena los hitos de forma lógica con año o número de etapa, título corto y descripción clara.',
      'Mantén entre 3 y 6 hitos para conservar ritmo de lectura.',
    ],
    avoid: [
      'Evita bloques de texto demasiado largos dentro de cada hito.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'richText',
    name: 'Contenido Enriquecido (Rich Text)',
    category: 'Contenido y Confianza',
    summary:
      'Editor de texto estructurado con títulos, listas, citas y enlaces para desarrollar contenido institucional o editorial extenso.',
    whyToUse:
      'Úsalo cuando necesites explicar en profundidad un servicio, políticas institucionales o contenido informativo largo.',
    howToUse: [
      'Usa jerarquía semántica limpia (H2 para secciones, H3 para subtemas, viñetas para escaneo rápido).',
      'Ajusta el fondo y el contraste en Apariencia para mantener lectura cómoda.',
    ],
    avoid: [
      'No pegues estilos copiados desde Word/PDF; limpia el formato antes de guardar.',
    ],
    mediaSpecs: [
      {
        slot: 'Imágenes insertadas en el texto',
        desktop: '1200 px de ancho máximo',
        mobile: '100% ancho fluido',
        formats: 'WebP, JPG, PNG',
        maxWeight: '≤ 220 KB',
      },
    ],
  },
  {
    slug: 'promovereAnimCounter',
    name: 'Contador Animado Promovêre',
    category: 'Contenido y Confianza',
    summary:
      'Bloque animado de contadores numéricos para resaltar hitos de trayectoria y volumen operativo en LATAM.',
    whyToUse:
      'Aporta dinamismo visual en secciones institucionales cuando se quieren destacar cifras de alto impacto al hacer scroll.',
    howToUse: [
      'Define el número objetivo, prefijo/sufijo (+, %, años) y etiqueta descriptiva.',
      'Configura fondo, Fondo SVG opcional y overlay (0%–95%) desde Apariencia.',
    ],
    avoid: [
      'No cargues cifras inventadas ni uses demasiados contadores simultáneos (ideal: 3 a 4).',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: '1920 × 800 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communityTradeBanner',
    name: 'Banner Comunidad Trade B2B',
    category: 'Comunidad B2B',
    summary:
      'Banner destacado de acceso a Comunidad Promovêre (badge, título, bajada y botones Ir a Comunidad Promovêre / Iniciar Sesión) editable como bloque independiente.',
    whyToUse:
      'Conecta directamente a agencias de viajes y operadores mayoristas con el portal privado de Comunidad y el login desde la Home o cualquier página interna.',
    howToUse: [
      'Edita el badge ("Comunidad Trade B2B"), el título, la bajada y ambos botones CTA libremente.',
      'Conserva el degradado corporativo oficial por defecto o personaliza el fondo usando el Repositorio SVG, una foto y el overlay por bloque (0%–95%).',
    ],
    avoid: [
      'No publiques tarifas ni acceso al consumidor final; el mensaje está dirigido al trade turístico B2B.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Tarjeta (Opcional)',
        desktop: '1600 × 420 px o Fondo SVG del repositorio',
        mobile: 'Adaptación cover automática',
        formats: 'SVG, WebP, JPG',
        maxWeight: '≤ 220 KB',
      },
    ],
  },
  {
    slug: 'communityHero',
    name: 'Comunidad: Hero de Landing',
    category: 'Comunidad B2B',
    summary:
      'Encabezado principal de la landing de captación de Comunidad Promovêre (/comunidad) orientado a agencias de viajes y operadores mayoristas.',
    whyToUse:
      'Abre la página /comunidad explicando los beneficios exclusivos del portal B2B y guiando al registro o login.',
    howToUse: [
      'Redacta título y subtítulo enfocados en profesionales del trade (agentes minoristas y operadores mayoristas).',
      'Personaliza fondo, Fondo SVG y overlay (0%–95%) desde Apariencia.',
    ],
    avoid: [
      'No dirijas el mensaje al pasajero final ni menciones venta directa al público.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Hero Comunidad',
        desktop: '1920 × 900 px o Fondo SVG del repositorio',
        mobile: 'Encuadre central seguro',
        formats: 'WebP, JPG, SVG',
        maxWeight: '≤ 300 KB',
      },
    ],
  },
  {
    slug: 'communityCommercialTools',
    name: 'Comunidad: Herramientas Comerciales',
    category: 'Comunidad B2B',
    summary:
      'Vista previa de kits comerciales, fichas técnicas, webinars grabados y materiales descargables del portal Comunidad.',
    whyToUse:
      'Muestra a las agencias qué herramientas prácticas obtienen al iniciar sesión en Comunidad Promovêre.',
    howToUse: [
      'Edita el encabezado del módulo y su Apariencia manteniendo foco en herramientas B2B (sin tarifas públicas).',
    ],
    avoid: [
      'No expongas enlaces privados de descarga directa en la landing pública; deben requerir login en /comunidad/login.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communityPromotionsPreview',
    name: 'Comunidad: Promociones y Eventos',
    category: 'Comunidad B2B',
    summary:
      'Bloque de anticipo de acciones comerciales vigentes, webinars en vivo, roadshows y eventos exclusivos para el trade.',
    whyToUse:
      'Incentiva el registro y la recurrencia de agencias mostrando actividad comercial y capacitaciones activas.',
    howToUse: [
      'Ajusta badge, título, subtítulo y Apariencia; las promociones y eventos detallados se gestionan en el grupo Comunidad del sidebar.',
    ],
    avoid: [
      'No publiques tarifas netas ni condiciones confidenciales en la vista pública.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communitySmartTools',
    name: 'Comunidad: Herramientas Inteligentes',
    category: 'Comunidad B2B',
    summary:
      'Presentación de utilidades digitales del portal B2B (catálogo de marcas, filtros por destino y recursos de venta).',
    whyToUse:
      'Refuerza el diferencial tecnológico y operativo de Comunidad Promovêre para la fuerza de ventas.',
    howToUse: [
      'Edita textos introductorios y Apariencia manteniendo coherencia con la paleta institucional.',
    ],
    avoid: [
      'No prometas integraciones o funciones que no existan en el portal.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communityFeaturedProducts',
    name: 'Comunidad: Productos Destacados',
    category: 'Comunidad B2B',
    summary:
      'Vitrina de productos y destinos destacados disponibles dentro del ecosistema Comunidad.',
    whyToUse:
      'Despierta interés comercial mostrando ejemplos de marcas y líneas de producto disponibles para agentes registrados.',
    howToUse: [
      'Edita encabezado y Apariencia; recuerda mantener la consistencia con las Reps publicadas.',
    ],
    avoid: [
      'Nunca agregues precios o tarifas por noche en las tarjetas.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Sección (Opcional)',
        desktop: 'Fondo sólido o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communityWhatsApp',
    name: 'Comunidad: Banner de WhatsApp',
    category: 'Comunidad B2B',
    summary:
      'Llamado a la acción directo para sumarse al canal de difusión de WhatsApp del trade turístico.',
    whyToUse:
      'Facilita la suscripción rápida a alertas de webinars, lanzamientos y novedades comerciales.',
    howToUse: [
      'Verifica el enlace o número oficial de WhatsApp antes de publicar y personaliza el mensaje de invitación.',
    ],
    avoid: [
      'No utilices números personales ni enlaces sin probar.',
    ],
    mediaSpecs: [
      {
        slot: 'Fondo de Banner (Opcional)',
        desktop: 'Fondo sólido verde/azul o Fondo SVG del repositorio',
        mobile: 'Adaptación automática',
        formats: 'SVG, WebP',
        maxWeight: '≤ 200 KB',
      },
    ],
  },
  {
    slug: 'communityLanding',
    name: 'Comunidad: Landing Integral (Legacy)',
    category: 'Comunidad B2B',
    summary:
      'Bloque compuesto que agrupa los 6 submódulos de /comunidad en un único contenedor (se recomienda usar los 6 bloques individuales para mayor flexibilidad).',
    whyToUse:
      'Mantenido por compatibilidad con páginas existentes que aún no migraron a los 6 bloques modulares independientes.',
    howToUse: [
      'Edita los títulos y bajadas de cada subsección desde un único panel.',
      'Para nuevas landings, preferí agregar los 6 bloques individuales de Comunidad para controlar orden, fondos y overlays por separado.',
    ],
    avoid: [
      'No combines este bloque integral junto con los 6 bloques individuales en la misma página para no duplicar secciones.',
    ],
    mediaSpecs: [
      {
        slot: 'Medios heredados',
        desktop: 'Mismas especificaciones que los 6 bloques individuales de Comunidad',
        mobile: 'Diseño 100% responsive automático',
        formats: 'WebP, SVG, PNG',
        maxWeight: '≤ 250 KB',
      },
    ],
  },
];

export const MODULES_KB_MAP: Record<string, ModuleDocItem> = Object.fromEntries(
  MODULES_KNOWLEDGE_BASE.map((item) => [item.slug, item]),
);

export function getModuleDoc(slug?: string | null): ModuleDocItem | null {
  if (!slug) return null;
  return MODULES_KB_MAP[slug] || null;
}

export const CMS_GENERAL_BEST_PRACTICES = [
  {
    title: 'Identidad Visual Oficial',
    points: [
      'Paleta obligatoria: Gris Antracita (#4d4e4f), Verde Corporativo (#3cac59), Azul Brillante (#1b87c7) y Blanco Humo (#f9f9f9).',
      'Tipografías del sistema: Baloo Da 2 para titulares (H1, H2, H3) y Roboto para textos de cuerpo y botones.',
      'En el Hero Banner puedes colorear letras o palabras con <span style="color:#1b87c7">...</span> o <span style="color:#3cac59">...</span> de forma segura.',
    ],
  },
  {
    title: 'Overlay por Bloque (0% a 95%) y Fondos SVG',
    points: [
      'Cada bloque controla su propio Color de Overlay e Intensidad (0% a 95%, paso de 5%). En 0% no se renderiza capa; el tope en 95% evita tapar el fondo por completo.',
      'Todos los bloques incluyen el Repositorio Gráfico de 18 fondos vectoriales SVG de Promovêre. Si además subís una fotografía propia, la fotografía tiene prioridad.',
    ],
  },
  {
    title: 'Banners Mobile / Responsive (Promo News, Prensa, Contenidos y Comunidad)',
    points: [
      'Evita subir GIFs o piezas diseñadas exclusivamente para escritorio sin adaptar: pierden legibilidad, aumentan el peso de descarga o se recortan en pantallas de 375–390 px.',
      'Prioriza encuadre limpio, tipografía legible en pantalla chica y peso liviano (≤ 200 KB en WebP o JPG, proporción recomendada 768 × 320 px a 1080 × 450 px).',
      'Respaldo automático: si no se carga la versión mobile, el sistema muestra la imagen principal de escritorio, pero se recomienda subir siempre la pieza adaptada en Ajustes de blog y Full-Width.',
    ],
  },
  {
    title: 'Videos de Fondo con Prioridad Mobile',
    points: [
      'Sube videos ligeros en MP4 (H.264) o WebM (≤ 6 MB, loop de 8–15 s sin audio) desde Biblioteca Multimedia.',
      'Carga siempre una fotografía de respaldo y mantén activo "Usar imagen estática en Mobile" para priorizar imagen estática en celulares cuando exista video de fondo o piezas pensadas solo para escritorio.',
    ],
  },
  {
    title: 'Reglas Comerciales B2B, Revisión UX y Roles',
    points: [
      'Nunca publiques tarifas, precios ni promociones al consumidor final: Promovêre opera 100% B2B con el trade turístico.',
      'Roles del sistema: admin (control total + reportes ejecutivos y Project Manager), editor (gestión de contenidos según capacidades), mayorista (Portal Trade + Mis Contratos) y minorista (Portal Trade sin acceso a contratos ni /admin).',
      'Revisión previa a publicar: verifica en Live Preview tanto Desktop (1440 px) como Mobile (375 px) que no haya recortes de texto, desbordes ni imágenes rotas. Las notas externas y del Blog abren en pestaña nueva (target="_blank") y los videos de Entrevistas/Coberturas se reproducen en el modal único.',
    ],
  },
];

export const MASTER_MEDIA_SPECS: MediaSpecRow[] = [
  {
    slot: 'Hero Banner — Fotografía / Poster',
    desktop: '1920 × 1080 px (16:9)',
    mobile: '1080 × 1350 px o foco centrado',
    formats: 'WebP (preferido), JPG',
    maxWeight: '≤ 350 KB',
    notes: 'Respaldo principal en celulares si hay video de fondo.',
  },
  {
    slot: 'Hero / ImpactBanner / Full-Width — Video',
    desktop: '1920 × 1080 px · 24/30 fps · mudo',
    mobile: 'Imagen estática obligatoria (no reproduce video)',
    formats: 'MP4 (H.264), WebM',
    maxWeight: '≤ 6 MB',
    notes: 'Loop de 8–15 s; priorizar siempre imagen estática en mobile.',
  },
  {
    slot: 'Banners de Promo News, Prensa y Contenidos',
    desktop: '1200 × 150 a 280 px',
    mobile: '768 × 320 px a 1080 × 450 px (versión mobile dedicada)',
    formats: 'WebP, JPG, PNG (evitar GIFs)',
    maxWeight: '≤ 200 KB (mobile) / ≤ 250 KB (desktop)',
    notes: 'Si se omite mobile, usa la imagen principal como respaldo automático.',
  },
  {
    slot: 'ImpactBanner / Full-Width Banner',
    desktop: '1920 × 500–620 px (fijo) o 1200 × 150–280 px (natural)',
    mobile: '768 × 320 px a 1080 × 450 px (sin GIFs ni piezas solo desktop)',
    formats: 'WebP, JPG, PNG',
    maxWeight: '≤ 200 KB (mobile) / ≤ 300 KB (desktop)',
    notes: 'Encuadre limpio y texto legible en 375–390 px.',
  },
  {
    slot: 'Portadas de Blog, Prensa y Reps',
    desktop: '1200 × 675 px (16:9) o 1200 × 900 px (4:3)',
    mobile: 'Escala fluida automática',
    formats: 'WebP, JPG',
    maxWeight: '≤ 220 KB',
  },
  {
    slot: 'Logos de Servicios, Reps y Carrete LATAM',
    desktop: '280–320 × 100–120 px',
    mobile: 'Escala proporcional automática',
    formats: 'SVG (preferido), PNG transparente, WebP',
    maxWeight: '≤ 80 KB',
    notes: 'Recortados limpios sin márgenes excesivos.',
  },
];
