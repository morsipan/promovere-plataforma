import { getPayload } from 'payload'
import config from '../payload.config'
import { buildDefault20PageTemplate } from '../lib/magazineTemplate'

try {
  process.loadEnvFile?.('.env')
} catch {}

async function run() {
  console.log('🔄 Inicializando plantilla precargada de 20 páginas en Magazine Virtual...')
  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'magazine-editions',
    limit: 1,
    overrideAccess: true,
  })

  if (existing.totalDocs > 0) {
    const first = existing.docs[0] as any
    if (Array.isArray(first?.pages) && first.pages.length >= 20) {
      console.log(
        `✅ Ya existe una edición con ${first.pages.length} páginas ("${first.title}", id=${first.id}). No se sobrescribe.`
      )
      process.exit(0)
    }

    // Si existía una edición previa sin las 20 páginas, completamos `pages` sin borrar otros campos
    const blogRes = await payload.find({
      collection: 'blog-posts',
      where: { status: { equals: 'published' } },
      sort: '-createdAt',
      depth: 0,
      limit: 6,
      overrideAccess: true,
    })

    const templatePages = buildDefault20PageTemplate(blogRes.docs as any[])
    await payload.update({
      collection: 'magazine-editions',
      id: first.id,
      data: {
        pages: templatePages as any,
      },
      overrideAccess: true,
    })
    console.log(`✅ Edición existente (id=${first.id}) completada con plantilla de 20 páginas.`)
    process.exit(0)
  }

  // Obtener las notas más recientes del Blog para vincular la Portada (Nota Central) y páginas por destino
  const blogRes = await payload.find({
    collection: 'blog-posts',
    where: { status: { equals: 'published' } },
    sort: '-createdAt',
    depth: 1,
    limit: 6,
    overrideAccess: true,
  })

  const leadPost = blogRes.docs[0] as any
  const leadCoverId =
    leadPost?.coverImage && typeof leadPost.coverImage === 'object'
      ? leadPost.coverImage.id
      : typeof leadPost?.coverImage === 'number'
        ? leadPost.coverImage
        : undefined

  const templatePages = buildDefault20PageTemplate(blogRes.docs as any[])

  const created = await payload.create({
    collection: 'magazine-editions',
    data: {
      title: 'Promovêre Magazine — Edición Especial Trade LATAM',
      subtitle:
        'Edición base de 20 páginas: portada vinculada a nota central, destinos destacados (Caribe Mexicano, Brasil, Grecia, Islas Caimán) y espacios publicitarios configurables.',
      editionNumber: 'Edición #01',
      periodLabel: 'Plantilla Base · 20 Páginas',
      slug: 'edicion-01-base',
      status: 'draft',
      coverImage: leadCoverId,
      editorialNote:
        'Esta edición base de 20 páginas sirve como plantilla lista para usar en el Magazine Virtual de Promovêre. Editá cada hoja, vinculá notas del Blog o cargá creatividades desde Media.',
      pages: templatePages as any,
    },
    overrideAccess: true,
  })

  console.log(
    `✅ Plantilla de 20 páginas creada con éxito: "${created.title}" (id=${created.id}, slug=${created.slug}).`
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error precargando plantilla de Magazine Virtual:', err)
  process.exit(1)
})
