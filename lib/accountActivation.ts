/**
 * Lógica pura (cliente y servidor) para evaluar el estado de activación por correo
 * y el período de gracia de 5 días en Comunidad Promovêre.
 */
export const ACTIVATION_GRACE_DAYS = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ActivationUserLike {
  role?: string | null;
  verified?: boolean | null;
  approvalStatus?: string | null;
  registeredAt?: string | null;
  activatedAt?: string | null;
  createdAt?: string | null;
}

export interface EmailActivationStatus {
  isPending: boolean;
  graceDays: number;
  daysElapsed: number;
  daysRemaining: number;
  isExpired: boolean;
}

export function getEmailActivationStatus(
  user?: ActivationUserLike | null
): EmailActivationStatus {
  if (!user) {
    return {
      isPending: false,
      graceDays: ACTIVATION_GRACE_DAYS,
      daysElapsed: 0,
      daysRemaining: ACTIVATION_GRACE_DAYS,
      isExpired: false,
    };
  }

  const role = String(user.role || '').toLowerCase();
  const isCommunityMember = role === 'minorista' || role === 'mayorista';
  const approvalStatus = String(user.approvalStatus || '').toLowerCase();

  // El equipo interno (admin, editor, gestor) y cuentas ya verificadas o rechazadas
  // no muestran el aviso de período de gracia de activación por correo.
  if (
    !isCommunityMember ||
    Boolean(user.verified) ||
    Boolean(user.activatedAt) ||
    approvalStatus === 'rejected'
  ) {
    return {
      isPending: false,
      graceDays: ACTIVATION_GRACE_DAYS,
      daysElapsed: 0,
      daysRemaining: ACTIVATION_GRACE_DAYS,
      isExpired: false,
    };
  }

  const refDateRaw = user.registeredAt || user.createdAt || null;
  const refMs = refDateRaw ? new Date(refDateRaw).getTime() : Number.NaN;
  const daysElapsed = Number.isNaN(refMs)
    ? 0
    : Math.max(0, Math.floor((Date.now() - refMs) / DAY_MS));
  const daysRemaining = Math.max(0, ACTIVATION_GRACE_DAYS - daysElapsed);

  return {
    isPending: true,
    graceDays: ACTIVATION_GRACE_DAYS,
    daysElapsed,
    daysRemaining,
    isExpired: daysElapsed >= ACTIVATION_GRACE_DAYS,
  };
}
