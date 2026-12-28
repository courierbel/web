'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierInProgressRoutes,
  selectCourierInProgressError,
  selectCourierInProgressRoutes,
  selectCourierInProgressStatus,
} from '@/lib/entity/route';
import { IconButton } from '@/lib/shared/ui/button';
import { PageContainer } from '@/lib/shared/ui/layout';
import { EmptyState, PageState } from '@/lib/shared/ui/state';
import { CourierOrderCard } from '@/lib/widgets/courier-order-card';
import { CourierRouteTimeline } from '@/lib/widgets/courier-route-timeline';
import {
  OrdersViewSwitcher,
  type OrdersViewMode,
} from '@/lib/widgets/orders-view-switcher';

export function CourierOrdersPage() {
  const dispatch = useAppDispatch();
  const routes = useAppSelector(selectCourierInProgressRoutes);
  const status = useAppSelector(selectCourierInProgressStatus);
  const error = useAppSelector(selectCourierInProgressError);
  const [viewMode, setViewMode] = useState<OrdersViewMode>('timeline');

  const refresh = useCallback(() => {
    void dispatch(fetchCourierInProgressRoutes());
  }, [dispatch]);

  useEffect(() => {
    refresh();

    const onFocus = () => {
      refresh();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <PageContainer className="flex flex-col gap-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-bold text-gray-900">Моя смена</h1>
          <div className="flex items-center gap-2">
            <OrdersViewSwitcher value={viewMode} onChange={setViewMode} />
            <IconButton aria-label="Обновить" onClick={refresh}>
              <RefreshCw className="size-4" />
            </IconButton>
          </div>
        </div>

        {status === 'idle' || status === 'loading' ? (
          <PageState>Загрузка...</PageState>
        ) : status === 'failed' ? (
          <PageState tone="error">
            {error ?? 'Не удалось загрузить заказы'}
          </PageState>
        ) : routes.length === 0 ? (
          <EmptyState>Нет заказов в работе</EmptyState>
        ) : viewMode === 'timeline' ? (
          <CourierRouteTimeline routes={routes} />
        ) : (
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
        )}
      </PageContainer>
    </div>
  );
}
