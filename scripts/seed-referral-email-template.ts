import { getPayload } from 'payload'
import config from '../payload.config'

const WHATSAPP_INFLUENCER_URL =
  'https://wa.me/5491145876932?text=' +
  encodeURIComponent('Hola Promovêre, estoy interesado en ser influencer o prensa.')

async function run() {
  const payload = await getPayload({ config })

  const templateData = {
    code: '#7',
    name: 'Invitación de Referidos (Influencers o Prensa)',
    category: 'comercial' as const,
    subject:
      '{{nombre_completo}}, te invitamos a formar parte de la red de influencers y prensa de Promovêre',
    preheader:
      'Estuvimos viendo tu material y queremos invitarte a colaborar con Promovêre LATAM.',
    eyebrow: 'RED DE INFLUENCERS Y PRENSA • PROMOVÊRE',
    heading: '¡Hola {{nombre_completo}}! Queremos trabajar con vos',
    bodyContent:
      'Hola {{nombre_completo}}, estuvimos viendo tu material y queremos saber si querés formar parte de la red de influencers o prensa de Promovêre. Mi nombre es {{titulo_item}}. Si estás interesado, hacé clic en el botón.',
    highlightBox:
      'Representamos destinos internacionales, hoteles y experiencias turísticas en toda América Latina. Sumate a nuestras acciones de prensa, cobertura y Fam Press.',
    ctaLabel: 'Quiero sumarme por WhatsApp',
    ctaDefaultUrl: WHATSAPP_INFLUENCER_URL,
    ctaColor: 'verde' as const,
    footerNote: 'Recibís esta invitación personalizada de parte del equipo de Promovêre LATAM.',
  }

  const existing = await payload.find({
    collection: 'email-templates',
    where: { code: { equals: '#7' } },
    limit: 1,
    overrideAccess: true,
  })

  if (existing.docs.length > 0) {
    await payload.update({
      collection: 'email-templates',
      id: existing.docs[0].id,
      data: templateData,
      overrideAccess: true,
    })
    console.log(`🔄 Plantilla #7 actualizada (id=${existing.docs[0].id}).`)
  } else {
    const created = await payload.create({
      collection: 'email-templates',
      data: templateData,
      overrideAccess: true,
    })
    console.log(`✅ Plantilla #7 creada en email-templates (id=${created.id}).`)
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en seed-referral-email-template:', err)
  process.exit(1)
})
