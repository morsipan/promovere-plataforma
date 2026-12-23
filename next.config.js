const { withPayload } = require('@payloadcms/next/withPayload');

/** @type {import('next').NextConfig} */
const nextConfig = {
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA,
  serverExternalPackages: [
    'sharp',
    '@payloadcms/db-sqlite',
    '@payloadcms/db-postgres',
  ],
  outputFileTracingIncludes: {
    '/api/admin/magazine/publish': ['./public/fonts/**/*'],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb',
    },
  },
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  async redirects() {
    return [
      // Inicio histórico -> Home
      {
        source: '/inicio',
        destination: '/',
        permanent: true,
      },
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      // Servicios históricos (/servicios_1/...) -> /servicios/...
      {
        source: '/servicios_1',
        destination: '/servicios',
        permanent: true,
      },
      {
        source: '/servicios_1/representaciones-turísticas',
        destination: '/servicios/representaciones-turisticas',
        permanent: true,
      },
      {
        source: '/servicios_1/representaciones-turisticas',
        destination: '/servicios/representaciones-turisticas',
        permanent: true,
      },
      {
        source: '/servicios_1/marketing-turístico',
        destination: '/servicios/marketing-turistico',
        permanent: true,
      },
      {
        source: '/servicios_1/marketing-turistico',
        destination: '/servicios/marketing-turistico',
        permanent: true,
      },
      {
        source: '/servicios_1/relaciones-públicas',
        destination: '/servicios/relaciones-publicas',
        permanent: true,
      },
      {
        source: '/servicios_1/relaciones-publicas',
        destination: '/servicios/relaciones-publicas',
        permanent: true,
      },
      {
        source: '/servicios_1/óleo',
        destination: '/servicios/oleo',
        permanent: true,
      },
      {
        source: '/servicios_1/oleo',
        destination: '/servicios/oleo',
        permanent: true,
      },
      {
        source: '/servicios_1/:slug',
        destination: '/servicios/:slug',
        permanent: true,
      },
      // Normalización de tildes en /servicios/...
      {
        source: '/servicios/representaciones-turísticas',
        destination: '/servicios/representaciones-turisticas',
        permanent: true,
      },
      {
        source: '/servicios/marketing-turístico',
        destination: '/servicios/marketing-turistico',
        permanent: true,
      },
      {
        source: '/servicios/relaciones-públicas',
        destination: '/servicios/relaciones-publicas',
        permanent: true,
      },
      {
        source: '/servicios/óleo',
        destination: '/servicios/oleo',
        permanent: true,
      },
      // Reps históricos (/reps raíz y variante con tilde islas-caimán)
      {
        source: '/reps',
        destination: '/representaciones',
        permanent: true,
      },
      {
        source: '/reps/islas-caimán',
        destination: '/reps/islas-caiman',
        permanent: true,
      },
      {
        source: '/reps/islas-caimán/sunvista',
        destination: '/reps/islas-caiman/sunvista',
        permanent: true,
      },
      // Novedades / Promo News históricos -> /blog
      {
        source: '/novedades/promo-news',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/novedades/promo-news/:slug',
        destination: '/blog/:slug',
        permanent: true,
      },
      {
        source: '/novedades',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/novedades/:slug',
        destination: '/blog/:slug',
        permanent: true,
      },
      {
        source: '/promo-news',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/promo-news/:slug',
        destination: '/blog/:slug',
        permanent: true,
      },
    ];
  },
};

module.exports = withPayload(nextConfig);
