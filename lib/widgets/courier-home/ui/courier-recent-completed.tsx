import Link from 'next/link';

import type { Route } from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import {
  CourierOrderCard,
  CourierOrderCardSkeleton,
} from '@/lib/widgets/courier-order-card';

type CourierRecentCompletedProps = {
  routes: Route[];
  loading?: boolean;
};

export function CourierRecentCompleted({
  routes,
  loading = false,
}: CourierRecentCompletedProps) {
  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Загрузка"
        className="flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-16" />
        </div>
        <CourierOrderCardSkeleton />
      </section>
    );
  }

  if (routes.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-gray-900">Выполнено за смену</h2>
        <Link
          className="text-sm font-bold text-primary hover:underline"
          href={ROUTES.history}
        >
          История
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {routes.map((route) => (
          <CourierOrderCard
            key={route.id}
            route={route}
            showPrice
            variant="compact"
          />
        ))}
      </div>
    </section>
  );
}
