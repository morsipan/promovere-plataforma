import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/kit-comercial', '/admin', '/comunidad/dashboard'],
      },
    ],
  };
}
