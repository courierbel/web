import Link from 'next/link';
import { Bike, ChevronRight } from 'lucide-react';

import type { Route } from '@/lib/entity/route';
import {
  formatRoutePrice,
  formatShortDateTime,
  getRouteCourierLabel,
  RouteStatusBadge,
} from '@/lib/entity/route';
import { getRouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import { ROUTES } from '@/lib/shared/config/routes';
import { DeliveryHistoryWaypoints } from '@/lib/widgets/delivery-history-waypoints';

type RecentDeliveriesProps = {
  routes: Route[];
};

function RecentDeliveryCard({ route }: { route: Route }) {
  const status = getRouteKanbanColumn(route);

  return (
    <Link
      className="block rounded-card border border-gray-200 bg-background p-4 shadow-card transition hover:border-gray-300 hover:shadow-raised"
      href={ROUTES.delivery(route.id)}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-base font-bold text-gray-900">#{route.id}</p>

        <RouteStatusBadge status={status} />

        <span className="text-sm text-gray-500">
          Создан {formatShortDateTime(route.createdAt) ?? '—'}
        </span>

        <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
          <Bike className="size-3.5 shrink-0 text-gray-400" strokeWidth={2} />
          <span>
            Курьер:{' '}
            <span className="font-normal text-gray-800">{getRouteCourierLabel(route)}</span>
          </span>
        </span>

        <p className="ml-auto text-base font-bold text-gray-900">
          {formatRoutePrice(route.paymentAmount)}
        </p>
      </div>

      <div className="mt-3">
        <DeliveryHistoryWaypoints route={route} />
      </div>
    </Link>
  );
}

export function RecentDeliveries({ routes }: RecentDeliveriesProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-heading">Последние доставки</h2>
        <Link
          className="inline-flex items-center gap-0.5 text-sm font-bold text-primary transition hover:text-primary-dark"
          href={ROUTES.history}
        >
          Все
          <ChevronRight className="size-4" strokeWidth={2.25} />
        </Link>
      </div>

      {routes.length === 0 ? (
        <div className="rounded-card border border-dashed border-gray-200 bg-background/60 px-4 py-8 text-center text-sm text-gray-400">
          Пока нет завершённых доставок
        </div>
      ) : (
        <div className="space-y-3">
          {routes.map((route) => (
            <RecentDeliveryCard key={route.id} route={route} />
          ))}
        </div>
      )}
    </section>
  );
}
