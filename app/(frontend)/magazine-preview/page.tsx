import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Lock } from 'lucide-react';
import MagazinePreviewClient, {
  type MagazineEditionOption,
  type MagazineEditionViewData,
} from '@/components/magazine/MagazinePreviewClient';
import { canAccessMagazine } from '@/lib/magazineAccess';
import {
  buildFallbackMagazineEdition,
  normalizeEditionPages,
} from '@/lib/magazineData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Vista Previa — Magazine Virtual | Promovêre',
  description:
    'Previsualización aislada del Magazine Virtual táctil (uso interno Project Manager / Lucas).',
  robots: {
    index: false,
    follow: false,
  },
};

interface MagazinePreviewPageProps {
  searchParams: Promise<{
    edition?: string;
    id?: string;
    mode?: string;
  }>;
}

export default async function MagazinePreviewPage({
  searchParams,
}: MagazinePreviewPageProps) {
  const payload = await getPayload({ config });
  const reqHeaders = await headers();
  const authRes = await payload.auth({ headers: reqHeaders }).catch(() => null);
  const user = authRes?.user as {
    id?: string | number;
    role?: string;
    email?: string;
    canAccessMagazine?: boolean;
  } | null;

  // Aislamiento estricto: solo Project Manager, Lucas (admin) o usuarios autorizados en servidor.
  if (!canAccessMagazine(user)) {
    return (
      <div className="min-h-screen bg-[#f9f9f9] text-[#4d4e4f] font-sans flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-sm p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1b87c7]/10 text-[#1b87c7] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#4d4e4f] mb-2">
            Vista Previa Restringida
          </h1>
          <p className="text-sm text-[#4d4e4f]/75 leading-relaxed mb-6">
            El módulo de <strong>Magazine Virtual</strong> está aislado en fase de preparación y
            es visible únicamente para el equipo autorizado de revisión (Project Manager y Lucas).
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1b87c7] hover:bg-[#1b87c7]/90 text-white text-sm font-bold transition-colors"
          >
            Ingresar al Panel /admin
          </Link>
        </div>
      </div>
    );
  }

  const resolvedParams = await searchParams;
  const requestedSlug =
    typeof resolvedParams?.edition === 'string' ? resolvedParams.edition.trim() : '';
  const requestedId =
    typeof resolvedParams?.id === 'string' ? resolvedParams.id.trim() : '';
  const requestedMode: 'draft' | 'published' =
    resolvedParams?.mode === 'published' ? 'published' : 'draft';

  let editionDocs: any[] = [];
  try {
    const editionsRes = await payload.find({
      collection: 'magazine-editions',
      sort: '-updatedAt',
      depth: 3,
      limit: 50,
      overrideAccess: false,
      user: user as any,
    });
    editionDocs = editionsRes?.docs || [];
  } catch {
    editionDocs = [];
  }

  const allEditions: MagazineEditionOption[] = editionDocs.map((doc: any) => ({
    id: String(doc.id),
    slug: typeof doc.slug === 'string' ? doc.slug : '',
    title: typeof doc.title === 'string' ? doc.title : 'Sin título',
    editionNumber: typeof doc.editionNumber === 'string' ? doc.editionNumber : '',
    status: typeof doc.status === 'string' ? doc.status : 'draft',
  }));

  let selectedDoc: any = null;
  if (requestedSlug) {
    selectedDoc = editionDocs.find((d: any) => d?.slug === requestedSlug) || null;
  }
  if (!selectedDoc && requestedId) {
    selectedDoc = editionDocs.find((d: any) => String(d?.id) === requestedId) || null;
  }
  if (!selectedDoc && editionDocs.length > 0) {
    selectedDoc = editionDocs[0];
  }

  let viewData: MagazineEditionViewData;

  if (selectedDoc && Array.isArray(selectedDoc.pages) && selectedDoc.pages.length > 0) {
    viewData = normalizeEditionPages(selectedDoc);
  } else {
    let recentPosts: any[] = [];
    try {
      const blogRes = await payload.find({
        collection: 'blog-posts',
        where: { status: { equals: 'published' } },
        sort: '-createdAt',
        depth: 2,
        limit: 6,
      });
      recentPosts = blogRes?.docs || [];
    } catch {
      recentPosts = [];
    }

    viewData = buildFallbackMagazineEdition(recentPosts, selectedDoc);
  }

  return (
    <MagazinePreviewClient
      edition={viewData}
      allEditions={allEditions}
      initialMode={requestedMode}
    />
  );
}
