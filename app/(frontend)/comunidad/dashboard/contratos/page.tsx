import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import ContractsClient, {
  type MayoristaContractItem,
} from '@/components/comunidad/ContractsClient';
import { hasRoleCapability } from '@/lib/roleCapabilitiesServer';

export const dynamic = 'force-dynamic';

export default async function ComunidadContratosPage() {
  const payload = await getPayload({ config });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user) {
    redirect('/comunidad/login');
  }

  const userDoc = (await payload
    .findByID({
      collection: 'users',
      id: user.id,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => user)) as any;

  const role = userDoc?.role;
  // Bloqueo estricto: un usuario minorista NUNCA puede acceder a /comunidad/dashboard/contratos
  const canViewContracts = await hasRoleCapability(role, 'viewMyContracts');
  if ((role !== 'mayorista' && role !== 'admin') || !canViewContracts) {
    redirect('/comunidad/dashboard');
  }

  if (role === 'mayorista' && userDoc?.approvalStatus && userDoc.approvalStatus !== 'approved') {
    redirect('/comunidad/dashboard');
  }

  let contracts: MayoristaContractItem[] = [];
  try {
    const res = await payload.find({
      collection: 'contracts',
      where: {
        agent: {
          equals: user.id,
        },
      },
      depth: 1,
      sort: '-updatedAt',
      limit: 100,
      overrideAccess: true,
    });

    contracts = (res?.docs || []).map((doc: any) => {
      const rep =
        typeof doc.representation === 'object' && doc.representation !== null
          ? doc.representation
          : null;
      const attachmentObj =
        typeof doc.attachment === 'object' && doc.attachment !== null ? doc.attachment : null;

      return {
        id: doc.id,
        title: doc.title,
        status: doc.status || 'activo',
        brandName: doc.brandName || rep?.brand || rep?.title || 'Marca Promovêre',
        startDate: doc.startDate || null,
        endDate: doc.endDate || null,
        operationalConditions: doc.operationalConditions || null,
        attachment: attachmentObj?.url
          ? {
              id: attachmentObj.id,
              url: attachmentObj.url,
              filename: attachmentObj.filename || 'contrato.pdf',
            }
          : null,
        updatedAt: doc.updatedAt || null,
      };
    });
  } catch (err) {
    console.error('[ContratosPage] Error cargando contratos:', err);
    contracts = [];
  }

  const userName =
    userDoc?.firstName ||
    (userDoc?.name ? String(userDoc.name).split(' ')[0] : 'Mayorista');
  const agencyName = userDoc?.agencyName || userDoc?.company || '';

  return (
    <ContractsClient
      userName={userName}
      agencyName={agencyName}
      contracts={contracts}
    />
  );
}
