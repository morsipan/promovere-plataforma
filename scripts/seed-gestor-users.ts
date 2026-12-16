import { getPayload } from 'payload'
import config from '../payload.config'

const GESTOR_DEMO_PASSWORD = process.env.GESTOR_DEMO_PASSWORD || 'PromovereGestor2026!'

const GESTOR_USERS = [
  {
    firstName: 'Mariano',
    name: 'Mariano (Gestor Portal Trade)',
    email: 'mariano@promovere.com.ar',
    company: 'Promovêre S.R.L.',
    agencyName: 'Promovêre Portal Trade',
    country: 'Argentina',
  },
  {
    firstName: 'Claudia',
    name: 'Claudia (Gestor Portal Trade)',
    email: 'claudia@promovere.com.ar',
    company: 'Promovêre S.R.L.',
    agencyName: 'Promovêre Portal Trade',
    country: 'Argentina',
  },
  {
    firstName: 'Fernanda',
    name: 'Fernanda (Gestor Portal Trade)',
    email: 'fernanda@promovere.com.ar',
    company: 'Promovêre S.R.L.',
    agencyName: 'Promovêre Portal Trade',
    country: 'Argentina',
  },
] as const

async function run() {
  const payload = await getPayload({ config })

  console.log('🌱 Sincronizando usuarios demo con rol "gestor"...')

  for (const item of GESTOR_USERS) {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: item.email } },
      limit: 1,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      const existingUser = existing.docs[0]
      await payload.update({
        collection: 'users',
        id: existingUser.id,
        data: {
          firstName: item.firstName,
          name: item.name,
          role: 'gestor',
          approvalStatus: 'approved',
          verified: true,
          company: item.company,
          agencyName: item.agencyName,
          country: item.country,
          password: GESTOR_DEMO_PASSWORD,
        },
        overrideAccess: true,
        context: {
          skipNotionSync: true,
          skipApprovalWelcomeEmail: true,
        },
      })
      console.log(`🔄 Usuario gestor actualizado: ${item.firstName} <${item.email}> (id=${existingUser.id})`)
    } else {
      const created = await payload.create({
        collection: 'users',
        data: {
          email: item.email,
          password: GESTOR_DEMO_PASSWORD,
          firstName: item.firstName,
          name: item.name,
          role: 'gestor',
          approvalStatus: 'approved',
          verified: true,
          company: item.company,
          agencyName: item.agencyName,
          country: item.country,
        },
        overrideAccess: true,
        context: {
          skipNotionSync: true,
          skipApprovalWelcomeEmail: true,
        },
      })
      console.log(`✅ Usuario gestor creado: ${item.firstName} <${item.email}> (id=${created.id})`)
    }
  }

  // Verificación de login real contra Payload para confirmar que los 3 usuarios pueden autenticarse
  for (const item of GESTOR_USERS) {
    const loginRes = await payload.login({
      collection: 'users',
      data: {
        email: item.email,
        password: GESTOR_DEMO_PASSWORD,
      },
    })
    console.log(
      `🔐 Login verificado: ${item.email} -> role=${(loginRes.user as any)?.role}, approvalStatus=${(loginRes.user as any)?.approvalStatus}`,
    )
  }

  console.log('✨ Seed de usuarios gestor completado.')
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error en seed-gestor-users:', err)
  process.exit(1)
})
