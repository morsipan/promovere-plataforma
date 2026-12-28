import { ArrowUpRight, Sparkles } from 'lucide-react';

export interface InfluencerPressBannerData {
  title?: string | null;
  subtitle?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

interface InfluencerPressBannerProps {
  data?: InfluencerPressBannerData | null;
}

function normalizeExternalUrl(raw?: string | null): string {
  const fallback = 'https://tally.so/r/2EkoN9';
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  // Si el enlace viene envuelto por Google redirect (?q=...), extraemos la URL real
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('google.') && parsed.pathname === '/url') {
      const target = parsed.searchParams.get('q');
      if (target && /^https?:\/\//i.test(target)) return target;
    }
  } catch {
    return fallback;
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : fallback;
}

/**
 * Banner público de postulación para influencers y prensa en la página abierta de Comunidad.
 * Reubicado desde el dashboard con login (`community-settings.adBannerMiddle`).
 */
export default function InfluencerPressBanner({ data }: InfluencerPressBannerProps) {
  const title =
    data?.title?.trim() || '¿Sos influencer o prensa y querés trabajar con nosotros?';
  const subtitle =
    data?.subtitle?.trim() ||
    'Postulate a nuestros fams trip completando el form, analizaremos tu perfil para que puedas acceder a los mejores viajes de capacitación en destino.';
  const ctaLabel = data?.ctaLabel?.trim() || 'Postulate acá';
  const ctaUrl = normalizeExternalUrl(data?.ctaUrl);

  return (
    <section
      id="influencers-prensa"
      className="scroll-mt-24 py-12 sm:py-16 bg-[#f9f9f9] font-roboto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#0e496d] text-white p-7 sm:p-10 shadow-lg border border-white/15">
          <div className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 w-64 h-64 rounded-full bg-[#3cac59]/20 blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-bold uppercase tracking-wider text-white">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Red de Influencers y Prensa</span>
              </div>
              <h2 className="font-baloo text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight text-white">
                {title}
              </h2>
              <p className="text-sm sm:text-base text-white/88 leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="shrink-0">
              <a
                href={ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white hover:bg-[#f9f9f9] text-[#4d4e4f] font-black text-sm sm:text-base shadow-lg transition-all duration-200 hover:-translate-y-0.5 no-underline"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-[#1b87c7]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
