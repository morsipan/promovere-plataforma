import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isNotionConfigured, parseNotionWebhookPayload } from '@/lib/notionSync'

/**
 * POST /api/webhooks/notion
 * Recibe actualizaciones desde webhooks de Notion hacia Payload CMS (colección `users`).
 *
 * Seguridad:
 * - Si `NOTION_WEBHOOK_SECRET` está definido, exige coincidencia en el header
 *   `x-notion-webhook-secret` o `Authorization: Bearer <secret>`.
 * - Nunca dispara un bucle de sincronización gracias a `context: { skipNotionSync: true }`.
 * - Maneja de forma segura la ausencia de variables de entorno sin romper el servidor.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null)
    if (!rawBody || typeof rawBody !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Payload JSON inválido.' },
        { status: 400 }
      )
    }

    // Handshake de verificación de suscripción de Notion Webhooks
    if (typeof (rawBody as any).verification_token === 'string') {
      return NextResponse.json({
        ok: true,
        verification_token: (rawBody as any).verification_token,
      })
    }

    // Validación de secreto si fue configurado en variables de entorno
    const expectedSecret = process.env.NOTION_WEBHOOK_SECRET?.trim()
    if (expectedSecret) {
      const headerSecret =
        request.headers.get('x-notion-webhook-secret')?.trim() ||
        request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim()

      if (headerSecret !== expectedSecret) {
        return NextResponse.json(
          { ok: false, error: 'Firma o secreto de webhook de Notion inválido.' },
          { status: 401 }
        )
      }
    }

    if (!isNotionConfigured()) {
      return NextResponse.json({
        ok: true,
        status: 'skipped_not_configured',
        message:
          'Variables NOTION_API_KEY / NOTION_DATABASE_ID aún no configuradas en el entorno.',
      })
    }

    const parsed = parseNotionWebhookPayload(rawBody)
    if (!parsed.notionPageId && !parsed.email) {
      return NextResponse.json({
        ok: true,
        status: 'ignored',
        message: 'El evento no contiene notionPageId ni email identificable.',
      })
    }

    const payload = await getPayload({ config })

    // Buscar usuario existente por notionPageId o email
    let existingUser: any = null
    if (parsed.notionPageId) {
      const byNotion = await payload.find({
        collection: 'users',
        where: { notionPageId: { equals: parsed.notionPageId } },
        limit: 1,
        overrideAccess: true,
      })
      existingUser = byNotion.docs?.[0] || null
    }

    if (!existingUser && parsed.email) {
      const byEmail = await payload.find({
        collection: 'users',
        where: { email: { equals: parsed.email } },
        limit: 1,
        overrideAccess: true,
      })
      existingUser = byEmail.docs?.[0] || null
    }

    if (!existingUser) {
      return NextResponse.json({
        ok: true,
        status: 'not_found',
        message: 'No se encontró un agente coincidente en Payload para actualizar.',
      })
    }

    // Construir solo los campos presentes en el webhook (sin elevar privilegios a admin)
    const updateData: Record<string, unknown> = {}
    if (parsed.notionPageId) updateData.notionPageId = parsed.notionPageId
    if (parsed.name) updateData.name = parsed.name
    if (parsed.firstName) updateData.firstName = parsed.firstName
    if (parsed.lastName) updateData.lastName = parsed.lastName
    if (parsed.agencyName) {
      updateData.agencyName = parsed.agencyName
      updateData.company = parsed.agencyName
    }
    if (parsed.whatsapp) {
      updateData.whatsapp = parsed.whatsapp
      updateData.phone = parsed.whatsapp
    }
    if (parsed.country) updateData.country = parsed.country
    if (parsed.interests && parsed.interests.length > 0) {
      updateData.interests = parsed.interests
    }
    if (parsed.tags && parsed.tags.length > 0) {
      updateData.tags = parsed.tags
    }
    // Solo permitir cambios de rol entre perfiles comerciales desde webhook externo
    if (parsed.role && ['mayorista', 'minorista'].includes(parsed.role)) {
      updateData.role = parsed.role
    }

    await payload.update({
      collection: 'users',
      id: existingUser.id,
      data: updateData,
      overrideAccess: true,
      context: { skipNotionSync: true },
    })

    return NextResponse.json({
      ok: true,
      status: 'updated',
      userId: existingUser.id,
      notionPageId: parsed.notionPageId || existingUser.notionPageId || null,
    })
  } catch (err: any) {
    console.error('[Webhook Notion] Error procesando actualización:', err)
    return NextResponse.json(
      { ok: false, error: 'Error interno procesando webhook de Notion.' },
      { status: 500 }
    )
  }
}
