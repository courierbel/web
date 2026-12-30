import { Skeleton } from '@/lib/shared/ui/skeleton';

export function CourierRouteTimelineSkeleton() {
  return (
    <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-4">
      <section className="rounded-card-lg border border-gray-200 bg-background p-4">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="mt-3 h-8 w-28" />
        <Skeleton className="mt-3 h-5 w-3/4" />
        <Skeleton className="mt-2 h-4 w-1/2" />
        <Skeleton className="mt-3 h-8 w-28" />
        <div className="mt-3 rounded-md bg-gray-100 p-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-4 w-24" />
        </div>
        <Skeleton className="mt-3 h-5 w-36" />
        <div className="mt-4 flex gap-2">
          <Skeleton className="h-cta flex-1" />
          <Skeleton className="h-cta flex-1" />
        </div>
        <Skeleton className="mt-3 h-cta w-full" />
      </section>
      <div className="flex items-stretch gap-2">
        <Skeleton className="size-7 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-card border border-gray-200 bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    </div>
  );
}
