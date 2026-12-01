import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { fetchNotionDatabaseContacts } from '@/lib/notionSync'

/**
 * POST /api/crm/notion/sync-contacts
 * Protegido para `admin` y `editor`.
 * Importa o actualiza contactos desde NOTION_DATABASE_ID hacia `users` con `approvalStatus: 'invited'`
 * sin sobrescribir usuarios que ya estén `approved`.
 */
export async function POST() {
  try {
    const payload = await getPayload({ config })
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const role = (user as any)?.role
    if (!role || !['admin', 'editor'].includes(role)) {
      return NextResponse.json(
        { error: 'Acceso restringido a administradores y editores.' },
        { status: 403 }
      )
    }

    const notionResult = await fetchNotionDatabaseContacts()
    if (!notionResult.configured) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          error:
            'NOTION_API_KEY o NOTION_DATABASE_ID aún no están configuradas en las variables de entorno.',
        },
        { status: 503 }
      )
    }

    if (notionResult.error) {
      return NextResponse.json(
        { ok: false, configured: true, error: notionResult.error },
        { status: 502 }
      )
    }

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
          if (contact.notionPageId && !existing.notionPageId) {
            await payload.update({
              collection: 'users',
              id: existing.id,
              overrideAccess: true,
              context: { skipNotionSync: true },
              data: { notionPageId: contact.notionPageId } as any,
            })
          }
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
            ...(contact.name ? { name: contact.name } : {}),
            ...(contact.firstName ? { firstName: contact.firstName } : {}),
            ...(contact.lastName ? { lastName: contact.lastName } : {}),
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

      // Contraseña aleatoria interna de respaldo hasta que el usuario defina la suya en /activar-cuenta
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

    return NextResponse.json({
      ok: true,
      configured: true,
      summary: {
        scanned: notionResult.contacts.length,
        created,
        updated,
        skippedApproved,
      },
    })
  } catch (err: any) {
    console.error('[CRM NotionSyncContacts] Error:', err)
    return NextResponse.json(
      { error: 'Error importando contactos desde Notion.' },
      { status: 500 }
    )
  }
}
