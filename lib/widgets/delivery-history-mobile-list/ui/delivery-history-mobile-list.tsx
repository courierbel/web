'use client';

import Link from 'next/link';
import { Bike, Contact } from 'lucide-react';

import type { Route } from '@/lib/entity/route';
import {
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  getRouteCourierLabel,
  getRouteCustomerLabel,
  RouteStatusBadge,
} from '@/lib/entity/route';
import { getRouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import { ROUTES } from '@/lib/shared/config/routes';
import { useInfiniteSentinel } from '@/lib/shared/lib/hooks';
import { Card, EmptyState, LoadMoreFooter } from '@/lib/shared/ui';
import { DeliveryHistoryWaypoints } from '@/lib/widgets/delivery-history-waypoints';

type DeliveryHistoryMobileListProps = {
  emptyMessage?: string;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMoreError?: string | null;
  onLoadMore: () => void;
  onRetryLoadMore?: () => void;
  routes: Route[];
  showCustomer?: boolean;
};

function DeliveryHistoryCard({
  route,
  showCustomer,
}: {
  route: Route;
  showCustomer: boolean;
}) {
  const status = getRouteKanbanColumn(route);
  const customerLabel = showCustomer ? getRouteCustomerLabel(route) : null;

  return (
    <Link href={ROUTES.delivery(route.id)}>
      <Card className="rounded-card p-4 transition hover:border-gray-300">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-base font-bold text-gray-900">{formatRouteNumber(route.id)}</p>

          <RouteStatusBadge status={status} />

          <span className="text-sm text-gray-500">
            Создан {formatShortDateTime(route.createdAt) ?? '—'}
          </span>

          <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
            <Bike className="size-3.5 shrink-0 text-gray-400" strokeWidth={2} />
            <span>
              Курьер:{' '}
              <span className="font-bold text-gray-900">{getRouteCourierLabel(route)}</span>
            </span>
          </span>

          {customerLabel ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
              <Contact className="size-3.5 shrink-0 text-gray-400" strokeWidth={2} />
              <span>
                Клиент: <span className="font-bold text-gray-900">{customerLabel}</span>
              </span>
            </span>
          ) : null}

          <p className="ml-auto text-base font-bold text-gray-900">
            {formatRoutePrice(route.paymentAmount)}
          </p>
        </div>

        <div className="mt-4">
          <DeliveryHistoryWaypoints route={route} />
        </div>
      </Card>
    </Link>
  );
}

export function DeliveryHistoryMobileList({
  emptyMessage = 'Нет доставок',
  hasMore,
  isLoadingMore,
  loadMoreError,
  onLoadMore,
  onRetryLoadMore,
  routes,
  showCustomer = false,
}: DeliveryHistoryMobileListProps) {
  const sentinelRef = useInfiniteSentinel({
    enabled: hasMore,
    onIntersect: onLoadMore,
    rootMargin: '120px',
  });

  if (routes.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
      {routes.map((route) => (
        <DeliveryHistoryCard
          key={route.id}
          route={route}
          showCustomer={showCustomer}
        />
      ))}

      <LoadMoreFooter
        className="py-2"
        error={loadMoreError}
        loading={isLoadingMore}
        onRetry={onRetryLoadMore}
        sentinelRef={sentinelRef}
      />
      {!hasMore && !isLoadingMore && !loadMoreError ? (
        <p className="pb-2 text-center text-sm text-gray-400">Все доставки загружены</p>
      ) : null}
    </div>
  );
}
