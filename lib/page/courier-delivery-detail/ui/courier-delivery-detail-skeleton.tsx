import { Skeleton } from '@/lib/shared/ui/skeleton';

export function CourierDeliveryDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка"
      className="flex h-full min-h-0 flex-col overflow-hidden bg-page max-md:pb-mobile-nav-clearance"
    >
      <div className="shrink-0 border-b border-gray-200 bg-background px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5">
        <div className="flex items-center gap-2">
          <Skeleton className="size-10 md:size-8" />
          <Skeleton className="h-6 w-16" />
          <Skeleton className="ml-auto h-6 w-24 rounded-full" />
        </div>
      </div>
      <div className="shrink-0 px-4 pt-4">
        <div className="grid grid-cols-2 gap-2 rounded-card border border-gray-200 bg-background p-1.5">
          <Skeleton className="h-control" />
          <Skeleton className="h-control" />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-4 pb-4">
          <section className="rounded-card-lg border border-gray-200 bg-background p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-8 w-28" />
            <Skeleton className="mt-3 h-5 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/2" />
            <Skeleton className="mt-3 h-8 w-28" />
            <div className="mt-3 rounded-md bg-gray-100 p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-2 h-4 w-24" />
            </div>
            <div className="mt-4 flex gap-2">
              <Skeleton className="h-cta flex-1" />
              <Skeleton className="h-cta flex-1" />
            </div>
            <Skeleton className="mt-3 h-cta w-full" />
          </section>
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}
