import { Skeleton } from '@/lib/shared/ui/skeleton';
import { CourierRouteTimelineSkeleton } from '@/lib/widgets/courier-route-timeline';

export function CourierDeliveriesPageSkeleton() {
  return (
    <div className="h-full min-h-0 overflow-y-auto bg-page">
      <div className="flex w-full flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-2 gap-2 rounded-card border border-gray-200 bg-background p-1.5">
          <Skeleton className="h-control" />
          <Skeleton className="h-control" />
        </div>
        <CourierRouteTimelineSkeleton />
      </div>
    </div>
  );
}
