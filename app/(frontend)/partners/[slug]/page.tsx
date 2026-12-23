import type { Metadata } from 'next';
import PublicPartnerLanding, {
  getPublicPartnerDoc,
} from '@/components/partners/PublicPartnerLanding';

export const dynamic = 'force-dynamic';

interface PartnerPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PartnerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getPublicPartnerDoc(slug);
  if (!doc) {
    return { title: 'Partner no encontrado | Promovêre' };
  }
  const brand = String(doc.brand || doc.title || 'Partner');
  return {
    title: `${brand} — Partners | Promovêre`,
    description: String(doc.tagline || doc.description || ''),
  };
}

export default async function PartnerSlugPage({ params }: PartnerPageProps) {
  const { slug } = await params;
  return <PublicPartnerLanding rawSlug={slug} />;
}
