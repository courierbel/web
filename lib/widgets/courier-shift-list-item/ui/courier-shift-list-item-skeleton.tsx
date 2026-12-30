import { Skeleton } from '@/lib/shared/ui/skeleton';

export function CourierShiftListItemSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-background p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-3 w-40" />
        </div>
        <div className="shrink-0">
          <Skeleton className="ml-auto h-4 w-20" />
          <Skeleton className="mt-2 ml-auto h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

export function CourierShiftListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, index) => (
        <CourierShiftListItemSkeleton key={index} />
      ))}
    </div>
  );
}
