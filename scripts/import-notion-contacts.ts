import crypto from 'crypto'
import { getPayload } from 'payload'
import config from '../payload.config'
import { fetchNotionDatabaseContacts } from '../lib/notionSync'

async function run() {
  const notionResult = await fetchNotionDatabaseContacts()
  if (!notionResult.configured) {
    console.error(
      '❌ Faltan NOTION_API_KEY y/o NOTION_DATABASE_ID en .env para importar contactos.'
    )
    process.exit(1)
  }
  if (notionResult.error) {
    console.error('❌ Error consultando Notion:', notionResult.error)
    process.exit(1)
  }

  const payload = await getPayload({ config })
  let created = 0
  let updated = 0
  let skippedApproved = 0

  for (const contact of notionResult.contacts) {
    if (!contact.email) continue

    const existingRes = await payload.find({
      collection: 'users',
      where: { email: { equals: contact.email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const existing = existingRes.docs?.[0] as any
    if (existing) {
      if (existing.approvalStatus === 'approved') {
        skippedApproved++
        continue
      }
      await payload.update({
        collection: 'users',
        id: existing.id,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: {
          ...(contact.notionPageId ? { notionPageId: contact.notionPageId } : {}),
          ...(contact.agencyName
            ? { agencyName: contact.agencyName, company: contact.agencyName }
            : {}),
          ...(contact.whatsapp
            ? { whatsapp: contact.whatsapp, phone: contact.whatsapp }
            : {}),
          ...(contact.country ? { country: contact.country } : {}),
        } as any,
      })
      updated++
      continue
    }

    const fallbackName =
      contact.name ||
      [contact.firstName, contact.lastName].filter(Boolean).join(' ').trim() ||
      contact.email.split('@')[0]

    const safeRole =
      contact.role === 'mayorista' || contact.role === 'minorista'
        ? contact.role
        : 'minorista'

    const backupPassword = `PrM_${crypto.randomBytes(24).toString('hex')}!9`

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      context: { skipNotionSync: true },
      data: {
        email: contact.email,
        password: backupPassword,
        name: fallbackName,
        firstName: contact.firstName || fallbackName.split(' ')[0] || '',
        lastName: contact.lastName || fallbackName.split(' ').slice(1).join(' '),
        agencyName: contact.agencyName || '',
        company: contact.agencyName || '',
        whatsapp: contact.whatsapp || '',
        phone: contact.whatsapp || '',
        country: contact.country || '',
        role: safeRole,
        approvalStatus: 'invited',
        verified: false,
        registeredAt: new Date().toISOString(),
        ...(contact.notionPageId ? { notionPageId: contact.notionPageId } : {}),
      } as any,
    })
    created++
  }

  console.log('✅ Importación desde Notion finalizada:', {
    scanned: notionResult.contacts.length,
    created,
    updated,
    skippedApproved,
  })
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en import-notion-contacts:', err)
  process.exit(1)
})
