// ============================================================
// Promovêre — Archivo de contenido centralizado
// Contenido institucional, comercial y estructura del sitio
// ============================================================

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  addressDetail: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    facebook: string;
  };
}

export interface NavLink {
  label: string;
  href: string;
}

export interface ServiceItem {
  id: string;
  image?: string;
  icon?: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

export interface RepresentationItem {
  id: string;
  title: string;
  brand: string;
  country: string;
  category: string;
  description: string;
  image: string;
  tag: string;
}

export interface PartnerItem {
  name: string;
  logoUrl?: string;
  category: string;
  description: string;
  initials: string;
}

export interface FooterFaqItem {
  question: string;
  answer: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  brand: string;
  publishedDate: string;
  excerpt: string;
  image: string;
  externalUrl?: string;
}

export interface PressItem {
  id: string;
  format: 'nota' | 'video';
  mediaOutlet: string;
  title: string;
  publishedDate: string;
  summary: string;
  image: string;
  articleUrl?: string;
  videoUrl?: string;
  duration?: string;
}

export const siteConfig: SiteConfig = {
  name: "Promovêre",
  legalName: "Promovere S.R.L.",
  tagline: "Marketing Turístico",
  description:
    "Con una década de experiencia comercial en el trade de LATAM, conectamos destinos, cadenas hoteleras y marcas de viajes con los principales operadores y agencias de la región.",
  phone: "+54 9 11 3472-4020",
  email: "marketing@promovere.com.ar",
  address: "Av. Roque Sáenz Peña 720",
  addressDetail: "Piso 6 - Of AB, Ciudad Autónoma de Buenos Aires, Argentina",
  socialLinks: {
    linkedin: "https://linkedin.com/company/promovere",
    instagram: "https://instagram.com/promovere",
    facebook: "https://facebook.com/promovere",
  },
};

// Nota: Las Preguntas Frecuentes (FAQs) se ubican exclusivamente en el Footer (AEO).
export const navLinks: NavLink[] = [
  { label: "Servicios", href: "#servicios" },
  { label: "Representaciones", href: "#representaciones" },
  { label: "Blog", href: "#blog" },
  { label: "Prensa", href: "#prensa" },
  { label: "Contacto", href: "#contacto" },
];

export const heroContent = {
  badge: "Especialistas en Marketing y Representación Turística",
  title: "Somos Promovêre",
  subtitle:
    "Impulsamos marcas turísticas en los mercados de América Latina, promoviendo su desarrollo comercial y posicionamiento a partir de estrategias personalizadas para una amplia red de tour operadores y agencias de viajes que denominamos Comunidad Promovere con el soporte de alianzas de relaciones públicas con medios especializados, tradicionales, masivos, creadores de contenidos e influencers.",
  cta1: { label: "Nuestras Representaciones", href: "#representaciones" },
  cta2: { label: "Comunidad Promovêre", href: "/comunidad" },
  backgroundImage: "/assets/WebP/hero-bg-promovere.webp",
};

export const servicesContent = {
  badge: "Nuestros Servicios",
  title: "Solución integral para tu marca turística",
  subtitle:
    "Contamos con un ecosistema estratégico 360 para apoyar la comercialización, posicionar y expandir marcas turísticas en los mercados de Argentina, Brasil, Bolivia, Chile, Colombia, Paraguay, Perú y Uruguay.",
  services: [
    {
      id: "ve-reps",
      image: "/assets/SVG/servicio-reps.svg",
      title: "Representaciones Turísticas (Vê REPS®)",
      subtitle: "GESTIÓN COMERCIAL ACTIVA",
      description:
        "Distribución activa en mercados de Argentina y Cono Sur, misiones y visitas comerciales a operadores mayoristas y agencias, capacitaciones presenciales y virtuales, participación en workshops y eventos, organización de famtours y fampress estratégicos.",
      highlights: [
        "Visitas y misiones comerciales",
        "Capacitación continua al trade",
        "Presencia en eventos sectoriales y gestión de PR",
        "Famtours y fampress exclusivos",
      ],
    },
    {
      id: "marketing-turistico",
      image: "/assets/SVG/servicio-mkt.svg",
      title: "Marketing Turístico (Vê MKT®)",
      subtitle: "CAMPAÑAS DE ALTA CONVERSIÓN",
      description:
        "Campañas integrales de marketing digital, branding turístico, captación de leads cualificados y generación de demanda orientada a resultados promocionales y comerciales.",
      highlights: [
        "Estrategia digital y promocional",
        "Campaña de branding y posicionamiento",
        "Generación de leads B2B y B2C",
        "Gestión de prensa",
      ],
    },
    {
      id: "relaciones-publicas",
      image: "/assets/SVG/servicio-pr.svg",
      title: "Relaciones Públicas (Vê PR®)",
      subtitle: "VISIBILIDAD EN PRENSA Y TRADE",
      description:
        "Estrategias de comunicación online y offline en medios masivos y prensa especializada del trade turístico, organización de ruedas de prensa, coordinación de entrevistas y acuerdos con líderes de opinión.",
      highlights: [
        "Cobertura en medios del trade",
        "Notas de prensa y comunicados",
        "Media tours y entrevistas",
        "Gestión de reputación de marca",
      ],
    },
    {
      id: "events",
      image: "/assets/SVG/servicio-events.svg",
      title: "Eventos personalizados",
      subtitle: "Organización de eventos",
      description:
        "Organización integral de eventos de lanzamiento y presentaciones de producto, organización de caravanas comerciales y roadshows, coordinación logística en ciudades estratégicas de América Latina.",
      highlights: [
        "Caravanas comerciales en ciudades clave",
        "Roadshows y sesiones de trabajo",
        "Eventos de lanzamiento y workshops",
        "Producción y coordinación logística integral",
      ],
    },
    {
      id: "trade",
      image: "/assets/SVG/servicio-trade.svg",
      title: "Capacitación en el sector turístico",
      subtitle: "Posicionamiento a través de capacitaciones trade",
      description:
        "Formación especializada para la red de distribución de mayoristas y agencias de viajes, tanto online como en formato presencial. Apoyo en desarrollo de producto y capacitación para la fuerza de ventas.",
      highlights: [
        "Capacitación y desarrollo de producto",
        "Webinars y talleres interactivos",
        "Distribución de material audiovisual y fichas técnicas",
        "Entrenamiento para fuerza de ventas",
      ],
    },
    {
      id: "fams",
      image: "/assets/SVG/servicio-fams.svg",
      title: "Gestión y organización de viajes de familiarización",
      subtitle: "Experiencias memorables que incentivan la venta",
      description:
        "Diseño y coordinación integral de Fam Tours para agentes top producers y Fam Press con periodistas y medios estratégicos para vivir el destino y las marcas turísticas en primera persona.",
      highlights: [
        "Fam Tours con agentes top producers",
        "Fam Press con prensa especializada",
        "Curaduría de agenda e inspecciones",
        "Cobertura editorial y seguimiento trade",
      ],
    },
  ] as ServiceItem[],
};

export const representationsContent = {
  badge: "Nuestras Representaciones",
  title: "Destinos y Marcas Internacionales",
  subtitle:
    "Orgullosos de ser representantes de prestigiosos destinos turísticos, cadenas hoteleras líderes y DMC's.",
  items: [
    {
      id: "caribe-mexicano",
      title: "Caribe Mexicano",
      brand: "Caribe Mexicano",
      country: "México",
      category: "Destino",
      serviceBadge: "Destino",
      locationSubtitle: "12 destinos para explorar",
      description:
        "Promoción turística de los destinos del Caribe Mexicano, conectando su diversidad cultural, gastronómica y hotelera.",
      popupSummary:
        "Desarrollamos los servicios de relaciones públicas y gestión de prensa para el destino con foco en el mercado argentino logrando generar posicionamiento tanto en el trade como en el público B2C.",
      popupHighlights: "12 destinos",
      image: "/assets/reps/rep-hero-caribe-mexicano.jpg",
      tag: "Cultura, arqueología y playas",
    },
    {
      id: "atelier-de-hoteles",
      title: "Atelier de Hoteles",
      brand: "Atelier de Hoteles",
      country: "México",
      category: "Cadena hotelera solo adultos",
      serviceBadge: "Cadena hotelera solo adultos",
      locationSubtitle: "Playa Mujeres",
      description:
        "Cadena hotelera 100% mexicana reconocida por su concepto de Hospitalidad Hecha a Mano, lujo y arte contemporáneo, con experiencias gastronómicas y de wellness.",
      popupSummary:
        "Desde su inauguración en el año 2019 impulsamos la promoción de su propiedad ATELIER Playa Mujeres para mayores de 16 años en segmento lujo, tailor made, serendipians y virtuoso con foco en leisure, romance, bodas y MICE.",
      popupHighlights: "+25 centros de consumo",
      image: "/assets/reps/rep-hero-atelier-de-hoteles.jpg",
      tag: "Lujo descalzo, gastronomía a la carta",
    },
    {
      id: "hoteles-solaris",
      title: "Hoteles Solaris",
      brand: "Hoteles Solaris",
      country: "México",
      category: "Cadena hotelera familiar y solo adultos",
      serviceBadge: "Cadena hotelera familiar y solo adultos",
      locationSubtitle: "Cancún y Los Cabos",
      description:
        "Hoteles todo incluido ubicados en el Caribe y el Pacífico mexicano con propuestas pensadas para familias, parejas y solo adultos, combinando servicio personalizado, entretenimiento y gastronomía.",
      popupSummary:
        "Acercamos la propuesta hotelera a tour operadores con venta de paquetes con cupos aéreos confirmados, y agencias especializadas en comercialización de FIT, y grupos tanto sociales como de segmento Bodas.",
      popupHighlights: "5 propiedades",
      image: "/assets/reps/rep-hero-hoteles-solaris.jpg",
      tag: "Resorts 4* y 5*",
    },
    {
      id: "enjoy-travel-group",
      title: "Enjoy Travel Group",
      brand: "Enjoy Travel Group",
      country: "América y Europa",
      category: "DMC - Receptivo",
      serviceBadge: "DMC - Receptivo",
      locationSubtitle: "Multidestino",
      description:
        "DMC con más de 20 años de trayectoria con operación receptiva en diversos destinos de América y Europa. Cuenta con EnjoyPro una plataforma dedicada al trade con confirmación inmediata de hotelería y servicios.",
      popupSummary:
        "Desde el año 2021 trabajamos en el posicionamiento de los servicios de este DMC que se destaca por su servicio personalizado más allá de su plataforma online. Durante los últimos 2 años acompañamos las aperturas de sus nuevos receptivos en México, República Dominicana, Canadá, Argentina y Europa.",
      popupHighlights: "+10 países",
      image: "/assets/reps/rep-hero-enjoy-travel-group.jpg",
      tag: "Plataforma de confirmación inmediata",
    },
    {
      id: "islas-caiman",
      title: "Islas Caimán",
      brand: "Islas Caimán",
      country: "Islas Caimán",
      category: "Destino",
      serviceBadge: "Destino",
      locationSubtitle: "Capital culinaria del Caribe",
      description:
        "Promoción turística de las tres islas que conforman este maravilloso destino: Grand Cayman, Cayman Brac y Little Cayman, que destacan por su gastronomía y hotelería de primer nivel, sus atractivos naturales y playas y sus +365 sitios de buceo.",
      popupSummary:
        "Desde hace 5 años gestionamos tanto actividades trade como de PR para el destino en el mercado de Argentina, desarrollando acciones consistentes a aumentar el volumen de turistas argentinos con ingreso y pernocte en el destino.",
      popupHighlights: "+365 sitios de buceo",
      image: "/assets/reps/rep-hero-islas-caiman.jpg",
      tag: "Ultra lujo, gastronomía, playas",
    },
    {
      id: "xplorer-dmc",
      title: "Xplorer USA",
      brand: "Xplorer USA",
      country: "Estados Unidos",
      category: "DMC - Receptivo",
      serviceBadge: "DMC - Receptivo",
      locationSubtitle: "La Florida, Costa Oeste y Costa Este",
      description:
        "Operador receptivo integral en los Estados Unidos, especializado en circuitos guiados en español, hotelería y servicios así como experiencias a medida para pasajeros exigentes, VIP y que buscan lujo.",
      popupSummary:
        "Nos enfocamos en la promoción, comercialización y distribución entre tour operadores y agencias de viajes de los mercados de Cono Sur que buscan soluciones de producto diferencial en USA.",
      popupHighlights: "+500 experiencias",
      image: "/assets/reps/rep-hero-xplorer-usa.jpg",
      tag: "Casas, yates, campervans, lujo",
    },
    {
      id: "mais-brasil",
      title: "Mais Brasil",
      brand: "Mais Brasil",
      country: "Brasil",
      category: "DMC - Receptivo",
      serviceBadge: "DMC - Receptivo",
      locationSubtitle: "+7.000 hoteles y servicios con confirmación inmediata",
      description:
        "Receptivo DMC con operación en todo el territorio brasilero que se destaca por su plataforma tecnológica, integrada a varios channels como también por su servicio personalizado, la comercialización de grandes eventos (Fórmula 1 y espectáculos internacionales), así como por el manejo de grupos tanto sociales como corporativos.",
      popupSummary:
        "Incorporada en 2026 como representación turística, promoveremos sus servicios y valores agregados entre tour operadores de Argentina, y la región, gestionando también su presencia en medios.",
      popupHighlights: "+7.000 hoteles y servicios",
      image: "/assets/reps/rep-hero-mais-brasil.jpg",
      tag: "Plataforma online, eventos y grupos",
    },
    {
      id: "hellenic-travel-network",
      title: "Hellenic Travel Network",
      brand: "Hellenic Travel Network",
      country: "Europa",
      category: "DMC - Receptivo",
      serviceBadge: "DMC - Receptivo",
      locationSubtitle: "Grecia, Turquía y combinados",
      description:
        "DMC con sede en Atenas, y operación de circuitos garantizados en todo Grecia, Turquía y combinados con destinos de Europa y Oriente. Cuenta con un amplio catálogo así como con una plataforma de confirmación inmediata. Asimismo, ofrece armado a medida de propuestas tanto para individuales como para grupos.",
      popupSummary:
        "Desde el año 2023 somos sus representantes para toda la región, logrando no solo afianzar mercados maduros como Argentina y Uruguay sino también aperturar y generar ventas en nuevas plazas como Paraguay, Bolivia y Perú.",
      popupHighlights: "+50 circuitos garantizados",
      image: "/assets/reps/rep-hero-hellenic-travel-network.jpg",
      tag: "+50 circuitos con salidas garantizadas",
    },
  ],
};

export const partnersContent = {
  badge: "Nuestras Campañas",
  title: "Campañas de marketing y PR",
  subtitle:
    "Trabajamos con marcas globales con el objetivo de acercarlos a los mercados emisivos de Cono Sur y LATAM y potenciar su alcance promocional en la región.",
  ctaLabel: "Quiero mi campaña anual",
  ctaHref: "#contacto",
  partners: [
    {
      name: "Grupo LOMAS",
      category: "Hotelería y Resorts",
      description: "Colección exclusiva de hoteles y experiencias en el Caribe Mexicano y Los Cabos.",
      initials: "GL",
    },
    {
      name: "Lifestyle Vacation Resorts",
      category: "Hotelería y Resorts",
      description: "Resorts vacacionales y hospitalidad all-inclusive en Puerto Plata.",
      initials: "LS",
    },
    {
      name: "Vila Galé",
      category: "Cadena Hotelera",
      description: "Uno de los mayores grupos hoteleros de Portugal. Líderes en Brasil y con opciones también en España.",
      initials: "VG",
    },
    {
      name: "Las Vegas en Tu Idioma",
      category: "Operador Receptivo",
      description: "Servicios receptivos, shows y excursiones personalizadas en Las Vegas.",
      initials: "LV",
    },
    {
      name: "Nueva York en Tu Idioma",
      category: "Operador Receptivo",
      description: "Especialistas en recorridos y experiencias en español en New York.",
      initials: "NY",
    },
    {
      name: "Sun Vista",
      category: "Operador Turístico",
      description: "DMC especializado en Islas Caimán con propuestas de lujo y actividades imperdibles.",
      initials: "SV",
    },
    {
      name: "Coris",
      category: "Asistencia al Viajero",
      description: "Compañía internacional líder en asistencia integral en viaje.",
      initials: "CO",
    },
    {
      name: "Arajet",
      category: "Aerolínea Regional",
      description: "La Aerolínea líder de República Dominicana con Cono Sur.",
      initials: "AJ",
    },
    {
      name: "Doppler",
      category: "Marketing Automation",
      description: "Plataforma líder en Email, Automation Marketing & Data para turismo.",
      initials: "DP",
    },
  ],
};

export const distributionContent = {
  badge: "Alcance Comercial Regional",
  title: "Red de Distribución Turística en LATAM",
  subtitle:
    "Presencia activa en los principales mercados emisores de América Latina. Conectamos tu producto directamente con quienes deciden la compra turística",
  stats: [
    { value: "+ 150", label: "Tour operadores mayoristas" },
    { value: "+ 18.000", label: "Agentes de viajes" },
    { value: "+4.000", label: "Profesionales capacitados" },
    { value: "100%", label: "B2B" },
  ],
  countries: [
    "ARGENTINA",
    "BRASIL",
    "CHILE",
    "URUGUAY",
    "PARAGUAY",
    "PERU",
    "BOLIVIA",
    "COLOMBIA",
  ],
  cta1: { label: "Sumar mi marca a las representaciones", href: "#contacto" },
  cta2: { label: "", href: "" },
};

export const blogContent = {
  badge: "Blog Propio",
  title: "Novedades de Promovêre y Nuestras Marcas",
  subtitle:
    "Artículos editoriales, lanzamientos, tendencias del turismo latinoamericano y actualizaciones directas de los destinos y cadenas que representamos.",
  ctaLabel: "Ver todas las notas del Blog",
  ctaHref: "/blog",
  posts: [
    {
      id: "blog-10-anos-promovere",
      slug: "una-decada-conectando-marcas-turisticas-con-latinoamerica",
      title: "Una década conectando marcas turísticas con Latinoamérica",
      category: "Institucional",
      brand: "Promovêre",
      publishedDate: "2026-10-15",
      excerpt:
        "Repasamos una década construyendo puentes comerciales entre cadenas hoteleras, oficinas de turismo, operadores mayoristas y agencias de viajes en toda la región.",
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    },
    {
      id: "blog-caribe-mexicano-atelier",
      slug: "novedades-temporada-caribe-mexicano-y-atelier",
      title: "Novedades de temporada en Caribe Mexicano y hospitalidad artesanal",
      category: "Marcas Representadas",
      brand: "Caribe Mexicano & Atelier",
      publishedDate: "2026-09-28",
      excerpt:
        "Nuevas experiencias gastronómicas, renovaciones de suites y diferenciales clave para potenciar la venta de resorts de lujo en el canal trade.",
      image:
        "https://images.unsplash.com/photo-1512815779344-99b39868f763?w=800&q=80",
    },
    {
      id: "blog-grecia-circuitos-mediterraneo",
      slug: "claves-para-vender-grecia-y-el-mediterraneo-en-espanol",
      title: "Claves para vender Grecia y el Mediterráneo con operación en español",
      category: "Tendencias Trade",
      brand: "Hellenic Travel Network",
      publishedDate: "2026-09-10",
      excerpt:
        "Cómo estructurar circuitos combinados entre Atenas y las Islas Griegas aprovechando la mejor estacionalidad y conectividad aérea desde Sudamérica.",
      image:
        "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80",
    },
  ] as BlogPostItem[],
};

export const pressContent = {
  badge: "Prensa & Medios",
  title: "Promovêre en Prensa, Entrevistas y Videos",
  subtitle:
    "Un único espacio que reúne nuestras apariciones en medios especializados del trade turístico junto con entrevistas, participaciones en ferias y coberturas audiovisuales.",
  allPressLabel: "Ver todas las notas de prensa y medios",
  allPressHref: "/prensa",
  communityBannerTitle: "¿Sos agencia de viajes u operador mayorista?",
  communityBannerSubtitle:
    "Accedé a nuestra Comunidad Promovêre para descargar kits comerciales, fichas técnicas, webinars grabados y novedades exclusivas del trade.",
  communityCtaLabel: "Ir a Comunidad Promovêre",
  communityCtaHref: "/comunidad",
  items: [
    {
      id: "prensa-nota-fit",
      format: "nota",
      mediaOutlet: "Ladevi Medios y Soluciones",
      title: "Promovêre fortalece su estrategia de representación turística en el Cono Sur",
      publishedDate: "2026-10-08",
      summary:
        "Cobertura sobre la agenda comercial, alianzas con operadores mayoristas y las acciones de promoción de destinos internacionales para la próxima temporada.",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
      articleUrl: "https://promovere.com.ar/prensa",
    },
    {
      id: "prensa-video-entrevista-latam",
      format: "video",
      mediaOutlet: "Entrevista Audiovisual · Trade TV",
      title: "Entrevista: diez años impulsando destinos y hoteles en la región",
      publishedDate: "2026-09-22",
      summary:
        "Conversación en profundidad sobre el rol de la representación comercial B2B, la capacitación a agencias y la evolución de la Comunidad Promovêre.",
      image:
        "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      duration: "12:40",
    },
    {
      id: "prensa-nota-caribe",
      format: "nota",
      mediaOutlet: "Mensajero Turístico",
      title: "Roadshows y capacitaciones: el diferencial de Promovêre para el canal minorista",
      publishedDate: "2026-08-30",
      summary:
        "Nota destacada sobre el ciclo anual de encuentros presenciales y webinars orientados a potenciar las ventas de las agencias de viajes de la región.",
      image:
        "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
      articleUrl: "https://promovere.com.ar/prensa",
    },
    {
      id: "prensa-video-feria-fit",
      format: "video",
      mediaOutlet: "Cobertura en Video · Ferias Internacionales",
      title: "Resumen audiovisual: presencia de nuestras marcas representadas en FIT",
      publishedDate: "2026-08-14",
      summary:
        "Testimonios de directivos de cadenas hoteleras, oficinas de turismo y operadores aliados durante las jornadas profesionales de negocios.",
      image:
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      duration: "04:15",
    },
  ] as PressItem[],
};

export const faqContent = {
  title: "Preguntas Frecuentes",
  subtitle:
    "Respuestas claras sobre nuestra representación comercial B2B, alcance en LATAM y acceso a la Comunidad Promovêre.",
  items: [
    {
      question: "¿Qué es Promovêre y cuál es su modelo de negocio?",
      answer:
        "Somos una empresa líder en representación comercial, marketing y posicionamiento estratégico de destinos turísticos, cadenas hoteleras, operadores receptivos (DMCs) y proveedores de servicios turísticos. Actuamos como el nexo directo entre marcas internacionales y el canal de distribución de viajes de la región Cono Sur y LATAM.",
    },
    {
      question: "¿En qué mercados operan?",
      answer:
        "Nuestra base operativa está en Argentina y gestionamos estrategias comerciales con alcance regional en todo el Cono Sur, incluyendo Chile, Uruguay, Paraguay, Bolivia, Colombia, Brasil y Perú.",
    },
    {
      question: "¿Promovêre vende paquetes o servicios directamente al pasajero final?",
      answer:
        "No. Nuestro enfoque es exclusivamente B2B (Business-to-Business). Trabajamos de forma conjunta con operadores mayoristas y agencias de viajes minoristas para potenciar sus ventas, sin competir con el canal tradicional. A través de nuestro ecosistema digital Comunidad Promovêre (comunidad.promovere.com.ar), diseñado exclusivamente para profesionales del turismo, los agentes encontrarán promociones exclusivas, kits de promoción listos para redes sociales, calendarios de capacitación y herramientas de gestión.",
    },
    {
      question: "¿Qué servicios ofrece Promovêre a una marca que busca expandirse en Latinoamérica?",
      answer:
        "Ofrecemos representación comercial integral: desarrollo de canales de venta, visitas a operadores y agencias clave, organización de eventos y roadshows, estrategia de prensa y relaciones públicas, diseño de campañas de marketing B2B y reportes periódicos de inteligencia de mercado. Cuidamos la sinergia de nuestro portafolio para evitar conflictos de interés directos, asegurando que cada destino, cadena hotelera o servicio cuente con foco comercial dedicado y estrategias personalizadas.",
    },
  ] as FooterFaqItem[],
};

export const contactContent = {
  badge: "Contacto Institucional",
  title: "Potenciemos juntos tu marca en LATAM",
  subtitle:
    "Coordina una reunión con nuestro equipo de profesionales para evaluar las oportunidades de crecimiento y representación de tu marca o destino.",
  info: [
    {
      icon: "MapPin",
      label: "Oficinas Centrales",
      value: "Av. Roque Sáenz Peña 720 - Piso 6 - Of AB\nCiudad Autónoma de Buenos Aires, Argentina",
      href: "https://maps.google.com/?q=Av.+Roque+S%C3%A1enz+Pe%C3%B1a+720+Buenos+Aires",
    },
    {
      icon: "Phone",
      label: "Teléfono Comercial",
      value: "+54 9 11 4587 6932",
      href: "tel:+5491145876932",
    },
    {
      icon: "Mail",
      label: "Correo Institucional",
      value: "marketing@promovere.com.ar",
      href: "mailto:marketing@promovere.com.ar",
    },
    {
      icon: "Clock",
      label: "Horario de Atención",
      value: "Lunes a Viernes: 9:00 a 18:00 hs (ART)",
      href: null,
    },
  ],
  form: {
    title: "Envíanos tu consulta",
    subtitle: "Comunícate directamente con nuestro equipo de desarrollo y marketing.",
    submitLabel: "Enviar mensaje comercial",
  },
};

export const footerContent = {
  description:
    "Promovêre es la agencia de representación y marketing turístico con una década de trayectoria en América Latina, conectando destinos, cadenas hoteleras y operadores con el trade regional.",
  columns: [
    {
      title: "Servicios",
      links: [
        { label: "Representaciones Turísticas (Vê REPS®)", href: "#servicios" },
        { label: "Marketing Turístico (Vê MKT®)", href: "#servicios" },
        { label: "Relaciones Públicas (Vê PR®)", href: "#servicios" },
        { label: "Eventos personalizados", href: "#servicios" },
        { label: "Capacitación en el sector turístico", href: "#servicios" },
        { label: "Viajes de familiarización", href: "#servicios" },
      ],
    },
    {
      title: "Prensa & Medios",
      links: [
        { label: "Prensa", href: "/prensa" },
        { label: "Notas de Prensa", href: "/prensa#notas-de-prensa" },
        { label: "Entrevistas y Coberturas", href: "/prensa#entrevistas-y-coberturas" },
        { label: "Nuestras Campañas", href: "#partners" },
      ],
    },
    {
      title: "Comunidad & Legal",
      links: [
        { label: "Comunidad Promovêre", href: "/comunidad" },
        { label: "Preguntas Frecuentes", href: "#faq" },
        { label: "Términos y Condiciones", href: "/terminos-y-condiciones" },
        { label: "Contacto Institucional", href: "#contacto" },
      ],
    },
  ],
  legal: `© ${new Date().getFullYear()} Promovêre. Todos los derechos reservados.`,
};
