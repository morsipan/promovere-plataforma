import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

function extractHostname(raw: string | null): string {
  if (!raw) return '';
  return raw.split(',')[0].trim().replace(/:\d+$/, '').toLowerCase();
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  const reqHeaders = await headers();
  const host =
    extractHostname(reqHeaders.get('x-forwarded-host')) ||
    extractHostname(reqHeaders.get('host'));

  const isVercelPreviewHost = host.endsWith('.vercel.app');
  const isNonProduction = Boolean(
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production'
  );

  if (isVercelPreviewHost || isNonProduction) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/comunidad/dashboard',
          '/kit-comercial',
          '/magazine-preview',
          '/magazine/share',
          '/api/admin',
        ],
      },
    ],
  };
}
