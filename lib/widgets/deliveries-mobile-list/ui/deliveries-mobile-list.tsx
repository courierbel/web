'use client';

import { useMemo, useState } from 'react';

import type { Route } from '@/lib/entity/route';
import {
  getRouteKanbanColumn,
  groupRoutesByKanbanColumn,
  ROUTE_KANBAN_COLUMNS,
  type RouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';
import { EmptyState } from '@/lib/shared/ui';
import { DeliveryCard } from '@/lib/widgets/deliveries-kanban';

type FilterId = 'all' | RouteKanbanColumn;

type DeliveriesMobileListProps = {
  routes: Route[];
};

export function DeliveriesMobileList({ routes }: DeliveriesMobileListProps) {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const groupedRoutes = useMemo(() => groupRoutesByKanbanColumn(routes), [routes]);

  const filters = useMemo(
    () => [
      { id: 'all' as const, title: 'Все', count: routes.length },
      ...ROUTE_KANBAN_COLUMNS.map(({ id, title }) => ({
        id,
        title,
        count: groupedRoutes[id].length,
      })),
    ],
    [groupedRoutes, routes.length],
  );

  const visibleRoutes = useMemo(() => {
    if (activeFilter === 'all') {
      return routes.map((route) => ({
        route,
        column: getRouteKanbanColumn(route),
      }));
    }

    return groupedRoutes[activeFilter].map((route) => ({
      route,
      column: activeFilter,
    }));
  }, [activeFilter, groupedRoutes, routes]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="-mx-4 overflow-x-auto px-4 md:-mx-6 md:px-6">
        <div className="flex w-max gap-2 pb-1">
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;

            return (
              <button
                key={filter.id}
                aria-pressed={isActive}
                className={`inline-flex h-control shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-bold transition ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-200 bg-background text-gray-600 hover:border-gray-300 hover:text-gray-900'
                }`}
                onClick={() => {
                  setActiveFilter(filter.id);
                }}
                type="button"
              >
                <span>{filter.title}</span>
                <span className={isActive ? 'text-white/90' : 'text-gray-400'}>
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {visibleRoutes.length > 0 ? (
          <div className="flex flex-col gap-3 pb-4">
            {visibleRoutes.map(({ route, column }) => (
              <DeliveryCard key={route.id} column={column} route={route} size="large" />
            ))}
          </div>
        ) : (
          <EmptyState>Нет доставок</EmptyState>
        )}
      </div>
    </div>
  );
}
