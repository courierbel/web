import type { Route } from '@/lib/entity/route';
import {
  groupRoutesByKanbanColumn,
  ROUTE_KANBAN_COLUMNS,
  type RouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';
import { ROUTE_STATUS_BADGE_TONE } from '@/lib/entity/route/lib/route-status-labels';
import { Badge, EmptyState } from '@/lib/shared/ui';

import { DeliveryCard } from './delivery-card';

type DeliveriesKanbanProps = {
  routes: Route[];
};

const COLUMN_DOT: Record<RouteKanbanColumn, string> = {
  waiting: 'bg-status-searching',
  accepted: 'bg-courier-accepted',
  in_transit: 'bg-status-in-progress',
  delivered: 'bg-status-completed',
  cancelled: 'bg-status-cancelled',
};

export function DeliveriesKanban({ routes }: DeliveriesKanbanProps) {
  const groupedRoutes = groupRoutesByKanbanColumn(routes);

  return (
    <div className="h-full min-h-0 overflow-x-auto overflow-y-hidden">
      <div className="flex h-full min-w-max gap-4">
        {ROUTE_KANBAN_COLUMNS.map(({ id, title }) => {
          const columnRoutes = groupedRoutes[id];

          return (
            <section key={id} className="flex h-full w-72 shrink-0 flex-col">
              <header className="mb-3 flex shrink-0 items-center gap-2 px-1">
                <span className={`size-2 shrink-0 rounded-full ${COLUMN_DOT[id]}`} />
                <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-gray-900">
                  {title}
                </h2>
                <Badge tone={ROUTE_STATUS_BADGE_TONE[id]}>{columnRoutes.length}</Badge>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                <div className="flex flex-col gap-3 pb-1">
                  {columnRoutes.length > 0 ? (
                    columnRoutes.map((route) => (
                      <DeliveryCard key={route.id} column={id} route={route} />
                    ))
                  ) : (
                    <EmptyState className="px-4 py-8 text-xs">Нет доставок</EmptyState>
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
