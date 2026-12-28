import { ChevronRight, LoaderCircle, Plus } from 'lucide-react';

export type CreateDeliveryCtaProps = {
  loading?: boolean;
  onClick: () => void;
};

export function CreateDeliveryCta({ loading = false, onClick }: CreateDeliveryCtaProps) {
  return (
    <button
      aria-label="Создать доставку"
      className="flex min-h-cta w-full items-center gap-3 rounded-card bg-primary p-5 text-left shadow-raised transition hover:bg-primary-dark disabled:opacity-90"
      disabled={loading}
      onClick={onClick}
      type="button"
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-white">
        {loading ? (
          <LoaderCircle className="size-6 animate-spin text-primary" />
        ) : (
          <Plus className="size-6 text-primary" strokeWidth={2.5} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-base font-bold text-white">Создать доставку</p>
        <p className="text-sm font-normal text-white/88">
          {loading ? 'Создаём черновик…' : 'Забор, получатель, посылки — 4 шага'}
        </p>
      </div>

      <ChevronRight className="size-5 shrink-0 text-white" strokeWidth={2.25} />
    </button>
  );
}
