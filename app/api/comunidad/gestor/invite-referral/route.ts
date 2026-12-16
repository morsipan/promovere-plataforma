import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  buildStructuredEmailHtml,
  buildStructuredEmailPlainText,
  type StructuredEmailTemplate,
} from '@/lib/emailTemplateRenderer'
import { sendGmailMessage } from '@/lib/gmailMailer'

const WHATSAPP_INFLUENCER_CTA_URL =
  'https://wa.me/5491145876932?text=' +
  encodeURIComponent('Hola Promovêre, estoy interesado en ser influencer o prensa.')

function isAuthorizedGestorOrStaff(user: any): boolean {
  if (!user) return false
  const role = String(user.role || '').toLowerCase()
  const email = String(user.email || '').trim().toLowerCase()
  return (
    role === 'gestor' ||
    role === 'admin' ||
    role === 'editor' ||
    email === 'projectmanager@promovere.com.ar'
  )
}

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: req.headers })

    if (!isAuthorizedGestorOrStaff(user)) {
      return NextResponse.json(
        { error: 'No tenés permisos para enviar invitaciones de referidos.' },
        { status: 403 }
      )
    }

    const body = (await req.json().catch(() => ({}))) as {
      recipientName?: string
      recipientEmail?: string
      subject?: string
      bodyText?: string
    }

    const recipientName = String(body.recipientName || '').trim()
    const recipientEmail = String(body.recipientEmail || '').trim().toLowerCase()
    const customSubject = String(body.subject || '').trim()
    const customBodyText = String(body.bodyText || '').trim()

    if (!recipientName) {
      return NextResponse.json(
        { error: 'Ingresá el nombre completo del referido.' },
        { status: 400 }
      )
    }

    if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
      return NextResponse.json(
        { error: 'Ingresá una dirección de correo electrónico válida.' },
        { status: 400 }
      )
    }

    const gestorName =
      (typeof (user as any)?.firstName === 'string' && (user as any).firstName.trim()) ||
      (typeof (user as any)?.name === 'string' && (user as any).name.trim()) ||
      'el equipo de Promovêre'

    // Cargar plantilla #7 desde EmailTemplates si existe (respaldo seguro si aún no se cargó)
    let dbTpl: StructuredEmailTemplate | null = null
    try {
      const tplRes = await payload.find({
        collection: 'email-templates',
        where: { code: { equals: '#7' } },
        limit: 1,
        overrideAccess: true,
      })
      if (tplRes.docs.length > 0) {
        dbTpl = tplRes.docs[0] as unknown as StructuredEmailTemplate
      }
    } catch {
      dbTpl = null
    }

    const defaultBody = `Hola ${recipientName}, estuvimos viendo tu material y queremos saber si querés formar parte de la red de influencers o prensa de Promovêre. Mi nombre es ${gestorName}. Si estás interesado, hacé clic en el botón.`
    const defaultSubject = `${recipientName}, te invitamos a formar parte de la red de influencers y prensa de Promovêre`

    const finalSubject = customSubject || defaultSubject
    const finalBody = customBodyText || defaultBody

    const effectiveTemplate: StructuredEmailTemplate = {
      code: dbTpl?.code || '#7',
      name: dbTpl?.name || 'Invitación de Referidos (Influencers o Prensa)',
      subject: finalSubject,
      preheader:
        dbTpl?.preheader ||
        'Estuvimos viendo tu material y queremos invitarte a colaborar con Promovêre LATAM.',
      eyebrow: dbTpl?.eyebrow || 'RED DE INFLUENCERS Y PRENSA • PROMOVÊRE',
      heading: `¡Hola ${recipientName}! Queremos trabajar con vos`,
      bodyContent: finalBody,
      highlightBox:
        dbTpl?.highlightBox ||
        'Representamos destinos internacionales, hoteles y experiencias turísticas en toda América Latina.',
      ctaLabel: dbTpl?.ctaLabel || 'Quiero sumarme por WhatsApp',
      ctaDefaultUrl: WHATSAPP_INFLUENCER_CTA_URL,
      ctaColor: 'verde',
      footerNote:
        dbTpl?.footerNote ||
        'Recibís esta invitación personalizada de parte del equipo de Promovêre LATAM.',
    }

    const vars = {
      nombre: recipientName.split(' ')[0] || recipientName,
      nombreCompleto: recipientName,
      email: recipientEmail,
      ctaUrl: WHATSAPP_INFLUENCER_CTA_URL,
      tituloItem: gestorName,
    }

    const html = buildStructuredEmailHtml(effectiveTemplate, vars)
    const text = buildStructuredEmailPlainText(effectiveTemplate, vars)

    const result = await sendGmailMessage({
      to: recipientEmail,
      subject: finalSubject,
      html,
      text,
      replyTo: typeof (user as any)?.email === 'string' ? (user as any).email : undefined,
    })

    if (result.status === 'sent') {
      return NextResponse.json({
        ok: true,
        status: 'sent',
        messageId: result.messageId,
        message: `Invitación enviada correctamente a ${recipientName} (${recipientEmail}).`,
      })
    }

    if (result.status === 'skipped_not_configured') {
      return NextResponse.json(
        {
          ok: false,
          status: 'skipped_not_configured',
          error:
            result.error ||
            'Gmail API no está configurada en este entorno. Verificá las credenciales de Gmail.',
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      {
        ok: false,
        status: 'failed',
        error: result.error || 'No se pudo enviar el correo de invitación.',
      },
      { status: 500 }
    )
  } catch (err: any) {
    console.error('[POST /api/comunidad/gestor/invite-referral] Error:', err)
    return NextResponse.json(
      { error: err?.message || 'Error inesperado al enviar la invitación.' },
      { status: 500 }
    )
  }
}
