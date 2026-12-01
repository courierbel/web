import { Plus } from 'lucide-react';

import type { Route } from '@/lib/entity/route';
import {
  groupRoutesByKanbanColumn,
  ROUTE_KANBAN_COLUMNS,
  type RouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';

import { DeliveryCard } from './delivery-card';

type DeliveriesKanbanProps = {
  routes: Route[];
};

const COLUMN_THEME: Record<
  RouteKanbanColumn,
  { dotClassName: string; badgeClassName: string }
> = {
  waiting: {
    dotClassName: 'bg-amber-400',
    badgeClassName: 'bg-amber-50 text-amber-700',
  },
  accepted: {
    dotClassName: 'bg-violet-400',
    badgeClassName: 'bg-violet-50 text-violet-700',
  },
  in_transit: {
    dotClassName: 'bg-blue-500',
    badgeClassName: 'bg-blue-50 text-blue-700',
  },
  delivered: {
    dotClassName: 'bg-emerald-500',
    badgeClassName: 'bg-emerald-50 text-emerald-700',
  },
  cancelled: {
    dotClassName: 'bg-gray-400',
    badgeClassName: 'bg-gray-100 text-gray-600',
  },
};

export function DeliveriesKanban({ routes }: DeliveriesKanbanProps) {
  const groupedRoutes = groupRoutesByKanbanColumn(routes);

  return (
    <div className="h-full min-h-0 overflow-x-auto overflow-y-hidden">
      <div className="flex h-full min-w-max gap-4">
        {ROUTE_KANBAN_COLUMNS.map(({ id, title }) => {
          const columnRoutes = groupedRoutes[id];
          const theme = COLUMN_THEME[id];

          return (
            <section key={id} className="flex h-full w-72 shrink-0 flex-col">
              <header className="mb-3 flex shrink-0 items-center gap-2 px-1">
                <span className={`size-2 shrink-0 rounded-full ${theme.dotClassName}`} />
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">
                  {title}
                </h2>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${theme.badgeClassName}`}
                >
                  {columnRoutes.length}
                </span>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                <div className="flex flex-col gap-3 pb-1">
                  {columnRoutes.length > 0 ? (
                    columnRoutes.map((route) => (
                      <DeliveryCard key={route.id} column={id} route={route} />
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/80 px-4 py-8 text-center text-xs text-gray-400">
                      Нет доставок
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
