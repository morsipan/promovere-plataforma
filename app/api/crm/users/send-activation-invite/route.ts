import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  buildActivationInviteMessage,
  buildMessageFromDbTemplate,
  DEFAULT_GMAIL_RATE_LIMIT_MS,
  isGmailConfigured,
  sendBatchGmailMessages,
  type GmailMessageInput,
} from '@/lib/gmailMailer'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
const MAX_BATCH_SIZE = 20

/**
 * POST /api/crm/users/send-activation-invite
 * Protegido para `admin` y `editor`.
 *
 * Body soportado:
 * - { userIds: Array<string | number> } -> envío puntual o por lote seleccionado
 * - { sendToAllInvited: true, batchSize?: number } -> envío masivo controlado por lotes (máx 20/lote)
 *
 * Genera `activationToken` único (válido por 7 días) y envía el Correo 1 vía Gmail API
 * respetando el rate-limiter de 3 segundos entre envíos de Google Workspace.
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
    const sendToAllInvited = Boolean(body?.sendToAllInvited)
    const batchSize = Math.min(
      MAX_BATCH_SIZE,
      Math.max(1, Number(body?.batchSize) || MAX_BATCH_SIZE)
    )

    const rawUserIds: Array<string | number> = Array.isArray(body?.userIds)
      ? body.userIds.slice(0, MAX_BATCH_SIZE)
      : body?.userId
        ? [body.userId]
        : []

    let targets: any[] = []

    if (sendToAllInvited) {
      const res = await payload.find({
        collection: 'users',
        where: {
          approvalStatus: { equals: 'invited' },
        } as any,
        sort: 'createdAt',
        limit: batchSize,
        depth: 0,
        overrideAccess: true,
      })
      targets = res.docs || []
    } else if (rawUserIds.length > 0) {
      const res = await payload.find({
        collection: 'users',
        where: {
          and: [
            { id: { in: rawUserIds } },
            { approvalStatus: { equals: 'invited' } },
          ],
        } as any,
        limit: MAX_BATCH_SIZE,
        depth: 0,
        overrideAccess: true,
      })
      targets = res.docs || []
    } else {
      return NextResponse.json(
        { error: 'Indicá userIds o sendToAllInvited: true.' },
        { status: 400 }
      )
    }

    if (targets.length === 0) {
      return NextResponse.json({
        ok: true,
        configured: isGmailConfigured(),
        summary: { total: 0, sent: 0, failed: 0, skipped: 0 },
        message: 'No se encontraron usuarios en estado "invited" para invitar.',
      })
    }

    const now = new Date()
    const expiresAt = new Date(now.getTime() + SEVEN_DAYS_MS).toISOString()
    const invitedAtIso = now.toISOString()

    const messages: GmailMessageInput[] = []

    for (const target of targets) {
      if (!target?.email) continue
      const token = crypto.randomBytes(32).toString('hex')

      await payload.update({
        collection: 'users',
        id: target.id,
        overrideAccess: true,
        context: { skipNotionSync: true },
        data: {
          activationToken: token,
          activationTokenExpires: expiresAt,
          invitedAt: invitedAtIso,
        } as any,
      })

      const baseUrl =
        process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
        process.env.NEXT_PUBLIC_SERVER_URL?.trim().replace(/\/$/, '') ||
        'https://promovere.com.ar'
      const activationUrl = `${baseUrl}/activar-cuenta?token=${encodeURIComponent(token)}`

      const dbMsg = await buildMessageFromDbTemplate('#1', target, {
        ctaUrl: activationUrl,
        payloadInstance: payload,
      })

      messages.push(
        dbMsg ||
          buildActivationInviteMessage({
            to: target.email,
            firstName: target.firstName || (target.name ? String(target.name).split(' ')[0] : ''),
            role: target.role,
            agencyName: target.agencyName || target.company,
            activationToken: token,
          })
      )
    }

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
      summary,
      results,
      ...(configured
        ? {}
        : {
            message:
              'Tokens de activación generados (7 días). Configurá Gmail API en .env para despachar los correos.',
          }),
    })
  } catch (err: any) {
    console.error('[CRM SendActivationInvite] Error:', err)
    return NextResponse.json(
      { error: 'Error al generar o enviar invitaciones de activación.' },
      { status: 500 }
    )
  }
}
