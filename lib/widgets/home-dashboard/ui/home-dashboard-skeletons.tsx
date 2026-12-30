import { Skeleton } from '@/lib/shared/ui/skeleton';

export function HeroDeliveryCarouselSkeleton() {
  return (
    <section aria-busy="true" aria-label="Загрузка" className="space-y-3">
      <Skeleton className="h-5 w-40" />
      <div className="flex gap-3 overflow-hidden">
        <div className="flex min-h-[210px] w-[min(100%,340px)] shrink-0 flex-col justify-between rounded-card-lg border-2 border-gray-200 bg-background p-5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-5 w-16" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-10" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="mt-2 h-4 w-44" />
            </div>
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <div className="hidden min-h-[210px] w-24 shrink-0 rounded-card-lg bg-gray-200 sm:block" />
      </div>
    </section>
  );
}

export function RecentDeliveriesSkeleton() {
  return (
    <section aria-busy="true" aria-label="Загрузка" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-10" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="rounded-card border border-gray-200 bg-background p-4 shadow-card"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-12" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-5 w-16" />
            </div>
            <Skeleton className="mt-3 h-4 w-48" />
            <Skeleton className="mt-2 h-4 w-56" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function MetricsGridSkeleton() {
  return (
    <div aria-busy="true" aria-label="Загрузка" className="grid grid-cols-2 gap-3">
      {Array.from({ length: 2 }, (_, index) => (
        <div key={index} className="rounded-card-lg bg-background p-3 shadow-raised">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="size-10" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="mt-3 h-10 w-12" />
          <Skeleton className="mt-2 h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

export function RecentTransactionsSkeleton() {
  return (
    <section aria-busy="true" aria-label="Загрузка" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-10" />
      </div>
      <div className="overflow-hidden rounded-card border border-gray-200 bg-background shadow-card">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0"
          >
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-44 max-w-full" />
              <Skeleton className="mt-2 h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </section>
  );
}
