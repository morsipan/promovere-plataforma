import PromovereLoader from '@/components/PromovereLoader';

export default function ComunidadDashboardLoading() {
  return (
    <div className="min-h-[360px] w-full flex items-center justify-center p-8">
      <PromovereLoader size="lg" />
    </div>
  );
}
