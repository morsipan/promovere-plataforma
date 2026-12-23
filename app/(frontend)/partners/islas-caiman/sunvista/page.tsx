import type { Metadata } from 'next';
import PublicPartnerLanding, {
  getPublicPartnerDoc,
} from '@/components/partners/PublicPartnerLanding';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getPublicPartnerDoc('sunvista');
  if (!doc) {
    return { title: 'SunVista — Islas Caimán | Promovêre' };
  }
  return {
    title: 'SunVista — Islas Caimán | Promovêre',
    description: String(doc.tagline || doc.description || ''),
  };
}

export default async function SunVistaPartnerPage() {
  return <PublicPartnerLanding rawSlug="sunvista" />;
}
