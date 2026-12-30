'use client';

import { useCallback, useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierInProgressRoutes,
  selectCourierInProgressError,
  selectCourierInProgressRoutes,
  selectCourierInProgressStatus,
} from '@/lib/entity/route';
import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { ROUTES } from '@/lib/shared/config/routes';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { PageState } from '@/lib/shared/ui/state';
import {
  CourierOfflineHero,
  CourierOrdersWaiting,
  CourierPreviousShiftCard,
  CourierRecentCompleted,
  useCourierShiftSummary,
} from '@/lib/widgets/courier-home';
import {
  CourierOrderCard,
  CourierOrderCardSkeletonList,
} from '@/lib/widgets/courier-order-card';
import {
  CourierRouteTimeline,
  CourierRouteTimelineSkeleton,
} from '@/lib/widgets/courier-route-timeline';

import { CourierDeliveriesPageSkeleton } from './courier-deliveries-page-skeleton';
import {
  OrdersViewSwitcher,
  type OrdersViewMode,
} from '@/lib/widgets/orders-view-switcher';

export function CourierOrdersPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const routes = useAppSelector(selectCourierInProgressRoutes);
  const status = useAppSelector(selectCourierInProgressStatus);
  const error = useAppSelector(selectCourierInProgressError);
  const [viewMode, setViewMode] = useState<OrdersViewMode>('timeline');

  const isCourier = profile?.role === 'COURIER';
  const shiftStatus = isCourier
    ? profile.courier.courierPresence.shiftStatus
    : null;
  const isOnShift = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';
  const {
    previousShift,
    recentCompleted,
    status: summaryStatus,
  } = useCourierShiftSummary({
    enabled: Boolean(isCourier),
    isOnShift,
  });

  const refreshInProgress = useCallback(() => {
    void dispatch(fetchCourierInProgressRoutes());
  }, [dispatch]);

  useEffect(() => {
    refreshInProgress();

    const onFocus = () => {
      refreshInProgress();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshInProgress]);

  if (!profile) {
    return <CourierDeliveriesPageSkeleton />;
  }

  if (!isCourier || !shiftStatus) {
    return <PageState>Страница доступна только курьерам.</PageState>;
  }

  const summaryLoading =
    summaryStatus === 'idle' || summaryStatus === 'loading';
  const inProgressLoading =
    (status === 'idle' || status === 'loading') && routes.length === 0;
  const showSwitcher = routes.length > 0;
  const showOfflineEmpty =
    !isOnShift && !inProgressLoading && status !== 'failed' && routes.length === 0;

  return (
    <div className="h-full min-h-0 overflow-y-auto bg-page">
      <div className="flex w-full flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">
        {inProgressLoading ? (
          <div className="grid grid-cols-2 gap-2 rounded-card border border-gray-200 bg-background p-1.5">
            <Skeleton className="h-control" />
            <Skeleton className="h-control" />
          </div>
        ) : showSwitcher ? (
          <div className="flex items-center gap-2">
            <OrdersViewSwitcher value={viewMode} onChange={setViewMode} />
            {isOnShift ? (
              <div className="hidden md:block">
                <CourierShiftControls mode="break-toggle" />
              </div>
            ) : null}
          </div>
        ) : (
          <div className="hidden items-center justify-between gap-3 md:flex">
            <h1 className="text-lg font-bold text-gray-900">Доставки</h1>
            {isOnShift ? <CourierShiftControls mode="break-toggle" /> : null}
          </div>
        )}

        {!isOnShift && showSwitcher ? (
          <>
            <p className="text-sm leading-6 text-gray-500">
              Выйдите на линию, чтобы выполнять заказы. Пока смена не начата,
              доставки можно только просматривать.
            </p>
            <CourierShiftControls mode="start" />
          </>
        ) : null}

        {showOfflineEmpty ? (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <CourierOfflineHero
                subtitle="Начни смену, чтобы видеть заказы в работе."
                title="Смена не начата"
              />
              <div className="hidden lg:block">
                <CourierShiftControls mode="start" />
              </div>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-5 lg:max-w-[400px] xl:max-w-[440px]">
              <CourierPreviousShiftCard
                failed={summaryStatus === 'failed'}
                loading={summaryLoading}
                shift={previousShift}
              />
            </div>
            <div className="lg:hidden">
              <CourierShiftControls mode="start" />
            </div>
          </div>
        ) : inProgressLoading ? (
          viewMode === 'list' ? (
            <CourierOrderCardSkeletonList />
          ) : (
            <CourierRouteTimelineSkeleton />
          )
        ) : status === 'failed' ? (
          <PageState tone="error" onRetry={refreshInProgress}>
            {error ?? 'Не удалось загрузить заказы'}
          </PageState>
        ) : routes.length === 0 ? (
          <div className="flex flex-col gap-5">
            <CourierOrdersWaiting
              actionHref={ROUTES.home}
              actionLabel="К свободным заказам"
              description="Свободные заказы можно взять на главной. Когда заказ будет в работе, он появится здесь."
              onRefresh={refreshInProgress}
              title="Нет заказов в работе"
            />
            <CourierRecentCompleted
              loading={summaryLoading}
              routes={recentCompleted}
            />
          </div>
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
      </div>
    </div>
  );
}
