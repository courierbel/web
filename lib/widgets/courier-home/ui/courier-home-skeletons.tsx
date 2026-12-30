import { Skeleton } from '@/lib/shared/ui/skeleton';

export function CourierMobileHeaderSkeleton() {
  return (
    <header
      aria-busy="true"
      aria-label="Загрузка"
      className="shrink-0 border-b border-gray-200 bg-page px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 md:hidden"
    >
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-6 w-36" />
        </div>
        <Skeleton className="size-10" />
      </div>
    </header>
  );
}

export function CourierHomeIdentitySkeleton() {
  return (
    <div aria-busy="true" aria-label="Загрузка" className="flex items-center gap-3">
      <Skeleton className="size-12 rounded-full" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-2 h-7 w-40" />
      </div>
      <Skeleton className="hidden size-10 md:block" />
    </div>
  );
}

export function CourierShiftMetricsSkeleton({
  withCompletedCount = true,
}: {
  withCompletedCount?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка"
      className="grid grid-cols-2 gap-3"
    >
      <div className="rounded-card-lg bg-background p-4 shadow-card">
        <div className="flex items-center gap-2">
          <Skeleton className="size-8" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="mt-3 h-8 w-28" />
        {withCompletedCount ? <Skeleton className="mt-1.5 h-5 w-24" /> : null}
      </div>
      <div className="rounded-card-lg bg-background p-4 shadow-card">
        <div className="flex items-center gap-2">
          <Skeleton className="size-8" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="mt-3 h-8 w-24" />
      </div>
    </div>
  );
}

export function CourierInProgressBannerSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка"
      className="flex items-center gap-3 rounded-card-lg bg-background px-4 py-3.5 shadow-card"
    >
      <div className="min-w-0 flex-1">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="mt-2 h-4 w-36" />
      </div>
      <Skeleton className="size-4" />
    </div>
  );
}

export function CourierPreviousShiftCardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка"
      className="rounded-card-lg bg-background p-4 shadow-card"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="size-8" />
        <Skeleton className="h-4 w-44" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div>
          <Skeleton className="h-3 w-12" />
          <Skeleton className="mt-2 h-6 w-16" />
        </div>
        <div>
          <Skeleton className="h-3 w-12" />
          <Skeleton className="mt-2 h-6 w-8" />
        </div>
        <div>
          <Skeleton className="h-3 w-12" />
          <Skeleton className="mt-2 h-6 w-14" />
        </div>
      </div>
    </section>
  );
}

export function CourierOrdersWaitingSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка"
      className="flex flex-col items-center rounded-card-lg bg-background px-5 py-8 text-center shadow-card"
    >
      <Skeleton className="size-16 rounded-full" />
      <Skeleton className="mt-4 h-6 w-52" />
      <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      <Skeleton className="mt-2 h-4 w-48 max-w-full" />
      <Skeleton className="mt-5 h-10 w-32" />
    </section>
  );
}

export function CourierHomePageSkeleton({
  onShift = true,
}: {
  onShift?: boolean;
}) {
  return (
    <div className="h-full min-h-0 overflow-y-auto bg-page">
      <div className="flex w-full flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">
        <div className="hidden md:block">
          <CourierHomeIdentitySkeleton />
        </div>
        {onShift ? (
          <>
            <CourierShiftMetricsSkeleton />
            <CourierInProgressBannerSkeleton />
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="size-10 md:hidden" />
            </div>
            <CourierOrdersWaitingSkeleton />
          </>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <section className="flex flex-col items-center rounded-card-lg bg-background px-5 py-8 shadow-card">
                <Skeleton className="size-28 rounded-full" />
                <Skeleton className="mt-5 h-8 w-56" />
                <Skeleton className="mt-2 h-4 w-64 max-w-full" />
              </section>
              <Skeleton className="hidden h-cta w-full lg:block" />
            </div>
            <div className="flex w-full shrink-0 flex-col gap-5 lg:max-w-[400px] xl:max-w-[440px]">
              <CourierPreviousShiftCardSkeleton />
            </div>
            <Skeleton className="h-cta w-full lg:hidden" />
          </div>
        )}
      </div>
    </div>
  );
}
