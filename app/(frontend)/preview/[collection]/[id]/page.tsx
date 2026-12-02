import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import CollectionLivePreviewClient, {
  type PreviewCollectionSlug,
} from '@/components/admin/CollectionLivePreviewClient'

export const dynamic = 'force-dynamic'

const ALLOWED_COLLECTIONS = new Set<PreviewCollectionSlug>([
  'blog-posts',
  'press-items',
  'community-content',
  'representations',
])

interface PreviewRouteProps {
  params: Promise<{ collection: string; id: string }>
}

export default async function CollectionLivePreviewPage({ params }: PreviewRouteProps) {
  const { collection, id } = await params

  if (!ALLOWED_COLLECTIONS.has(collection as PreviewCollectionSlug)) {
    notFound()
  }

  const typedCollection = collection as PreviewCollectionSlug
  const payload = await getPayload({ config })

  // Para contenidos privados de Comunidad exigimos sesión interna (admin o editor)
  if (typedCollection === 'community-content') {
    const reqHeaders = await headers()
    const authRes = await payload.auth({ headers: reqHeaders }).catch(() => null)
    const role = (authRes?.user as any)?.role
    if (!role || !['admin', 'editor'].includes(role)) {
      return (
        <div className="min-h-screen bg-[#f9f9f9] flex items-center justify-center p-6 font-sans text-[#4d4e4f]">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md text-center">
            <h1 className="font-heading text-xl font-bold mb-2">Vista previa restringida</h1>
            <p className="text-sm text-[#4d4e4f]/75">
              Iniciá sesión en /admin como administrador o editor para previsualizar contenidos
              privados de Comunidad.
            </p>
          </div>
        </div>
      )
    }
  }

  let initialDoc: Record<string, any> = {}
  let blogSettings: any = null

  try {
    const [docRes, blogSettingsRes] = await Promise.all([
      id !== 'new'
        ? payload
            .findByID({
              collection: typedCollection,
              id,
              depth: 2,
              overrideAccess: true,
            })
            .catch(() => null)
        : Promise.resolve(null),
      typedCollection === 'blog-posts' || typedCollection === 'press-items'
        ? payload.findGlobal({ slug: 'blog-settings', depth: 2 }).catch(() => null)
        : Promise.resolve(null),
    ])

    if (docRes && typeof docRes === 'object') {
      initialDoc = docRes as Record<string, any>
    }
    blogSettings = blogSettingsRes
  } catch {
    // Fallback seguro con objeto vacío mientras el editor crea el documento
  }

  return (
    <CollectionLivePreviewClient
      collection={typedCollection}
      initialData={initialDoc}
      blogSettings={blogSettings}
    />
  )
}
