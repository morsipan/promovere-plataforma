import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  buildUserTemplateVars,
  DEFAULT_GMAIL_RATE_LIMIT_MS,
  isGmailConfigured,
  sendBatchGmailMessages,
  type GmailMessageInput,
} from '@/lib/gmailMailer'
import {
  buildStructuredEmailHtml,
  buildStructuredEmailPlainText,
  interpolateEmailVars,
} from '@/lib/emailTemplateRenderer'

const MAX_RECIPIENTS_PER_REQUEST = 50

/**
 * POST /api/crm/send-template
 * Protegido exclusivamente para usuarios `admin` y `editor`.
 *
 * Body esperado:
 * {
 *   templateId?: string | number,
 *   templateCode?: string,
 *   userIds: Array<string | number>
 * }
 */
export async function POST(request: Request) {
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

    const body = await request.json().catch(() => null)
    const templateId = body?.templateId
    const templateCode = typeof body?.templateCode === 'string' ? body.templateCode.trim() : ''
    const rawUserIds: Array<string | number> = Array.isArray(body?.userIds)
      ? body.userIds
      : body?.userId
        ? [body.userId]
        : []

    if (!templateId && !templateCode) {
      return NextResponse.json(
        { error: 'Debés indicar templateId o templateCode.' },
        { status: 400 }
      )
    }

    if (rawUserIds.length === 0) {
      return NextResponse.json(
        { error: 'Debés seleccionar al menos un destinatario.' },
        { status: 400 }
      )
    }

    if (rawUserIds.length > MAX_RECIPIENTS_PER_REQUEST) {
      return NextResponse.json(
        {
          error: `Por seguridad y límites de Google Workspace, enviá hasta ${MAX_RECIPIENTS_PER_REQUEST} destinatarios por lote.`,
        },
        { status: 400 }
      )
    }

    // 1. Obtener la plantilla de correo
    let template: any = null
    if (templateId) {
      try {
        template = await payload.findByID({
          collection: 'email-templates' as any,
          id: templateId,
          overrideAccess: true,
        })
      } catch {
        template = null
      }
    } else if (templateCode) {
      const found = await payload.find({
        collection: 'email-templates' as any,
        where: { code: { equals: templateCode } },
        limit: 1,
        overrideAccess: true,
      })
      template = found.docs?.[0] || null
    }

    if (!template) {
      return NextResponse.json(
        { error: 'No se encontró la plantilla de correo solicitada.' },
        { status: 404 }
      )
    }

    // 2. Obtener destinatarios desde `users`
    const usersRes = await payload.find({
      collection: 'users',
      where: {
        id: {
          in: rawUserIds,
        },
      },
      limit: MAX_RECIPIENTS_PER_REQUEST,
      overrideAccess: true,
    })

    const recipients = (usersRes.docs || []) as any[]
    if (recipients.length === 0) {
      return NextResponse.json(
        { error: 'No se encontraron usuarios válidos para los IDs seleccionados.' },
        { status: 404 }
      )
    }

    // 3. Renderizar variables {{nombre}}, {{agencia}}, {{rol}}, {{intereses}}, etc. por cada usuario
    const baseSiteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
      process.env.NEXT_PUBLIC_SERVER_URL?.trim().replace(/\/$/, '') ||
      'https://promovere.com.ar'

    const messages: GmailMessageInput[] = recipients
      .filter((u) => typeof u?.email === 'string' && u.email.includes('@'))
      .map((u) => {
        const vars = buildUserTemplateVars(u, {
          ctaUrl: typeof body?.ctaUrl === 'string' ? body.ctaUrl : undefined,
          tituloItem: typeof body?.tituloItem === 'string' ? body.tituloItem : undefined,
          detalleItem: typeof body?.detalleItem === 'string' ? body.detalleItem : undefined,
        })

        return {
          to: u.email,
          subject: interpolateEmailVars(String(template.subject || ''), vars),
          html: buildStructuredEmailHtml(template, vars, baseSiteUrl),
          text: buildStructuredEmailPlainText(template, vars, baseSiteUrl),
        }
      })

    // 4. Enviar respetando el rate limiter de ~3s entre envíos (<= 20/minuto)
    const configured = isGmailConfigured()
    const results = await sendBatchGmailMessages(messages, DEFAULT_GMAIL_RATE_LIMIT_MS)

    const summary = {
      total: results.length,
      sent: results.filter((r) => r.status === 'sent').length,
      failed: results.filter((r) => r.status === 'failed').length,
      skipped: results.filter((r) => r.status === 'skipped_not_configured').length,
    }

    return NextResponse.json({
      ok: true,
      configured,
      template: {
        id: template.id,
        code: template.code,
        name: template.name,
      },
      summary,
      results,
      ...(configured
        ? {}
        : {
            message:
              'Gmail API no está configurada aún en .env (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_SENDER_EMAIL).',
          }),
    })
  } catch (err: any) {
    console.error('[CRM SendTemplate] Error enviando plantilla:', err)
    return NextResponse.json(
      { error: 'Ocurrió un error al procesar el envío de la plantilla.' },
      { status: 500 }
    )
  }
}
