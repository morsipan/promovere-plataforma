import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import ContractsClient, {
  type ContractCatalogEntry,
  type MayoristaContractItem,
} from '@/components/comunidad/ContractsClient';
import { hasRoleCapability } from '@/lib/roleCapabilitiesServer';
import { getPartnersCampaignCatalog } from '@/lib/partnersCatalog';
import { getMediaUrl } from '@/lib/media';

export const dynamic = 'force-dynamic';

function normKey(value?: string | null): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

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
  const rawContractsByRepId = new Map<string, MayoristaContractItem>();
  const rawContractsList: MayoristaContractItem[] = [];

  const [contractsRes, repsRes, partnersCatalog] = await Promise.all([
    payload
      .find({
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
      })
      .catch((err) => {
        console.error('[ContratosPage] Error cargando contratos:', err);
        return null;
      }),
    payload
      .find({
        collection: 'representations',
        where: {
          isPublished: { equals: true },
        },
        sort: 'order',
        depth: 1,
        limit: 50,
        overrideAccess: true,
      })
      .catch(() => null),
    getPartnersCampaignCatalog(payload).catch(() => []),
  ]);

  contracts = (contractsRes?.docs || []).map((doc: any) => {
    const rep =
      typeof doc.representation === 'object' && doc.representation !== null
        ? doc.representation
        : null;
    const repId = rep?.id ?? (doc.representation ? doc.representation : null);
    const attachmentObj =
      typeof doc.attachment === 'object' && doc.attachment !== null ? doc.attachment : null;

    const item: MayoristaContractItem = {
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

    if (repId !== null && repId !== undefined) {
      rawContractsByRepId.set(String(repId), item);
    }
    rawContractsList.push(item);
    return item;
  });

  const matchedContractIds = new Set<string>();

  const findContractMatch = (
    entityId: string | number | null,
    name: string,
    altName?: string
  ): MayoristaContractItem | null => {
    if (entityId !== null && rawContractsByRepId.has(String(entityId))) {
      const m = rawContractsByRepId.get(String(entityId))!;
      matchedContractIds.add(String(m.id));
      return m;
    }
    const n1 = normKey(name);
    const n2 = normKey(altName);
    const matched = rawContractsList.find((c) => {
      const b = normKey(c.brandName);
      const t = normKey(c.title);
      if (n1 && (b === n1 || b.includes(n1) || n1.includes(b) || t.includes(n1))) return true;
      if (n2 && (b === n2 || b.includes(n2) || n2.includes(b) || t.includes(n2))) return true;
      return false;
    });
    if (matched) {
      matchedContractIds.add(String(matched.id));
      return matched;
    }
    return null;
  };

  const catalogEntries: ContractCatalogEntry[] = [];

  for (const rep of (repsRes?.docs || []) as any[]) {
    const brandName = String(rep.brand || rep.title || 'Representación').trim();
    const matched = findContractMatch(rep.id, brandName, rep.title);
    catalogEntries.push({
      key: `rep-${rep.id}`,
      name: brandName,
      category: String(rep.category || 'Representación Oficial').trim(),
      countryOrSubtitle: String(rep.country || '').trim(),
      kind: 'rep',
      logoUrl: getMediaUrl(rep.logo, '') || '',
      isActive: matched?.status === 'activo',
      contract: matched,
    });
  }

  const isExcludedFromCommunity = (name?: string | null, slug?: string | null) => {
    const k = normKey(`${name || ''} ${slug || ''}`);
    return k.includes('coris') || k.includes('arajet') || k.includes('arjet');
  };

  for (const partner of partnersCatalog) {
    // Coris y Arajet se mantienen fuera de Comunidad (solo en la web institucional sin enlace activo)
    if (isExcludedFromCommunity(partner.name, partner.slug)) continue;
    const matched = findContractMatch(null, partner.name, partner.slug);
    catalogEntries.push({
      key: `partner-${partner.slug}`,
      name: partner.name,
      category: String(partner.category || 'Partner / Campaña').trim(),
      countryOrSubtitle: '',
      kind: 'partner',
      logoUrl: partner.logoUrl || '',
      isActive: matched?.status === 'activo',
      contract: matched,
    });
  }

  // Contratos adicionales que no coincidan exactamente con una REP/Partner del catálogo
  const extraContracts = rawContractsList.filter(
    (c) => !matchedContractIds.has(String(c.id))
  );

  const userName =
    userDoc?.firstName ||
    (userDoc?.name ? String(userDoc.name).split(' ')[0] : 'Mayorista');
  const agencyName = userDoc?.agencyName || userDoc?.company || '';

  return (
    <ContractsClient
      userName={userName}
      agencyName={agencyName}
      contracts={contracts}
      catalogEntries={catalogEntries}
      extraContracts={extraContracts}
    />
  );
}
