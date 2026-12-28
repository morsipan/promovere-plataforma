import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import { BookX } from 'lucide-react';
import MagazinePreviewClient from '@/components/magazine/MagazinePreviewClient';
import { normalizeEditionPages } from '@/lib/magazineData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Promovêre Magazine Digital',
  description: 'Edición digital interactiva de Promovêre.',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

interface SharedMagazinePageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function SharedMagazinePage({ params }: SharedMagazinePageProps) {
  const resolved = await params;
  const token = typeof resolved?.token === 'string' ? resolved.token.trim() : '';

  if (!token) {
    return <UnavailableEditionView />;
  }

  const payload = await getPayload({ config });

  let matchedDoc: any = null;
  try {
    const res = await payload.find({
      collection: 'magazine-editions',
      where: {
        and: [
          { publicShareToken: { equals: token } },
          { publicShareEnabled: { equals: true } },
        ],
      },
      depth: 3,
      limit: 1,
      overrideAccess: true,
    });
    matchedDoc = res?.docs?.[0] || null;
  } catch {
    matchedDoc = null;
  }

  if (!matchedDoc || !matchedDoc.publicShareEnabled || matchedDoc.publicShareToken !== token) {
    return <UnavailableEditionView />;
  }

  const edition = normalizeEditionPages(matchedDoc);
  const hasPublished =
    edition.publishState !== 'draft_only' ||
    edition.pages.some((p) => Boolean(p.publishedImageUrl));

  // Las ediciones publicadas antes de migrar el renderizador a next/og (con fuentes
  // Baloo Da 2 / Roboto embebidas) pueden contener PNGs antiguos con glifos TOFU.
  // Mientras no se vuelvan a publicar desde /admin, mostramos las páginas HTML/CSS reales.
  const publishLog = typeof matchedDoc.publishLog === 'string' ? matchedDoc.publishLog : '';
  const isLegacyRasterPublish =
    publishLog.includes('páginas convertidas a imágenes en Media.') &&
    !publishLog.includes('Baloo Da 2');

  // Modo estrictamente "Solo Páginas": sin Navbar, sin Footer, sin barras superior ni inferior.
  return (
    <MagazinePreviewClient
      edition={edition}
      allEditions={[]}
      initialMode={hasPublished && !isLegacyRasterPublish ? 'published' : 'draft'}
      shareOnly={true}
    />
  );
}

function UnavailableEditionView() {
  return (
    <main className="min-h-screen w-full bg-[#f9f9f9] text-[#4d4e4f] font-sans flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-sm p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto mb-4">
          <BookX className="w-6 h-6" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#4d4e4f] mb-2">
          Edición no disponible
        </h1>
        <p className="text-sm text-[#4d4e4f]/75 leading-relaxed">
          Este enlace compartido no existe o fue deshabilitado por el equipo de Promovêre.
        </p>
      </div>
    </main>
  );
}
