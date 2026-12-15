import PageLivePreview from '@/components/PageLivePreview';
import { getPayload } from 'payload';
import config from '@payload-config';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Comunidad Promovêre | Espacio Exclusivo para Profesionales de Turismo',
  description:
    'Unite a la Comunidad Promovêre. Acceso exclusivo para agencias de viajes y operadores mayoristas: herramientas operativas, itinerarios con IA, promociones y fam tours.',
};

export default async function ComunidadLandingPage() {
  let comunidadPage: any = null;
  let headerData: any = null;
  let footerData: any = null;
  let faqSettings: any = null;
  let siteSettings: any = null;
  let blogSettings: any = null;
  let blogPosts: any[] = [];
  let pressItems: any[] = [];
  let representations: any[] = [];

  try {
    const payload = await getPayload({ config });

    const [
      pageRes,
      headerRes,
      footerRes,
      faqSettingsRes,
      settingsRes,
      blogSettingsRes,
      blogPostsRes,
      pressRes,
      repsRes,
    ] = await Promise.all([
        payload.find({
          collection: 'pages',
          where: {
            slug: { equals: 'comunidad' },
          },
          depth: 3,
          limit: 1,
        }),
        payload.findGlobal({ slug: 'header', depth: 2 }).catch(() => null),
        payload.findGlobal({ slug: 'footer', depth: 2 }).catch(() => null),
        payload.findGlobal({ slug: 'faq-settings' as any, depth: 1 }).catch(() => null),
        payload.findGlobal({ slug: 'site-settings', depth: 2 }).catch(() => null),
        payload.findGlobal({ slug: 'blog-settings', depth: 2 }).catch(() => null),
        payload
          .find({
            collection: 'blog-posts',
            where: { status: { equals: 'published' } },
            sort: '-publishedDate',
            depth: 2,
            limit: 12,
          })
          .catch(() => null),
        payload
          .find({
            collection: 'press-items',
            where: { status: { equals: 'published' } },
            sort: '-publishedDate',
            depth: 2,
            limit: 20,
          })
          .catch(() => null),
        payload
          .find({
            collection: 'representations',
            where: { isPublished: { equals: true } },
            sort: 'order',
            depth: 2,
            limit: 50,
          })
          .catch(() => null),
      ]);

    if (pageRes.docs && pageRes.docs.length > 0) {
      comunidadPage = pageRes.docs[0];
    }
    headerData = headerRes;
    footerData = footerRes;
    faqSettings = faqSettingsRes;
    siteSettings = settingsRes;
    blogSettings = blogSettingsRes;
    blogPosts = blogPostsRes?.docs || [];
    pressItems = pressRes?.docs || [];
    representations = repsRes?.docs || [];
  } catch (error) {
    console.warn('Payload Comunidad Landing: usando configuración base.', error);
  }

  return (
    <PageLivePreview
      initialData={comunidadPage}
      headerData={headerData}
      footerData={footerData}
      faqSettings={faqSettings}
      siteSettings={siteSettings}
      blogSettings={blogSettings}
      blogPosts={blogPosts}
      pressItems={pressItems}
      representations={representations}
      slug="comunidad"
      showFaqs={true}
    />
  );
}
