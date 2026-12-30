import { Skeleton } from '@/lib/shared/ui/skeleton';

type CourierOrderCardSkeletonProps = {
  withAction?: boolean;
};

export function CourierOrderCardSkeleton({
  withAction = false,
}: CourierOrderCardSkeletonProps) {
  return (
    <article className="overflow-hidden rounded-card-lg border border-gray-200 bg-background">
      <div className="flex flex-col gap-3.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-6 w-20" />
          </div>
          <Skeleton className="h-7 w-20" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-3 w-2/5" />
            </div>
          </div>
        </div>
      </div>
      {withAction ? (
        <div className="border-t border-gray-200 p-3">
          <Skeleton className="h-cta w-full rounded-none" />
        </div>
      ) : null}
    </article>
  );
}

export function CourierOrderCardSkeletonList({
  count = 2,
  withAction = false,
}: {
  count?: number;
  withAction?: boolean;
}) {
  return (
    <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, index) => (
        <CourierOrderCardSkeleton key={index} withAction={withAction} />
      ))}
    </div>
  );
}
