'use client';

import { useCallback, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierAvailableRoutes,
  fetchCourierInProgressRoutes,
  formatRoutePrice,
  getCourierRewardKopecks,
  selectCourierAvailableError,
  selectCourierAvailableRoutes,
  selectCourierAvailableStatus,
  selectCourierInProgressRoutes,
  selectCourierInProgressStatus,
} from '@/lib/entity/route';
import { ClaimRouteButton } from '@/lib/features/claim-route';
import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { IconButton } from '@/lib/shared/ui/button';
import { PageState } from '@/lib/shared/ui/state';
import {
  CourierHomeIdentity,
  CourierHomePageSkeleton,
  CourierInProgressBanner,
  CourierOfflineHero,
  CourierOrdersWaiting,
  CourierPreviousShiftCard,
  CourierRecentCompleted,
  CourierShiftMetrics,
  useCourierShiftSummary,
} from '@/lib/widgets/courier-home';
import {
  CourierOrderCard,
  CourierOrderCardSkeletonList,
} from '@/lib/widgets/courier-order-card';

export function CourierHomePage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const available = useAppSelector(selectCourierAvailableRoutes);
  const status = useAppSelector(selectCourierAvailableStatus);
  const error = useAppSelector(selectCourierAvailableError);
  const inProgress = useAppSelector(selectCourierInProgressRoutes);
  const inProgressStatus = useAppSelector(selectCourierInProgressStatus);

  const isCourier = profile?.role === 'COURIER';
  const shiftStatus = isCourier
    ? profile.courier.courierPresence.shiftStatus
    : null;
  const lastShift = isCourier ? profile.courier.lastShift : null;
  const isOnShift = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';
  const {
    currentShift,
    previousShift,
    recentCompleted,
    refresh: refreshSummary,
    status: summaryStatus,
  } = useCourierShiftSummary({
    enabled: Boolean(isCourier),
    isOnShift,
  });

  const refreshAvailable = useCallback(() => {
    void dispatch(fetchCourierAvailableRoutes());
  }, [dispatch]);

  const refreshInProgress = useCallback(() => {
    void dispatch(fetchCourierInProgressRoutes());
  }, [dispatch]);

  const refreshOnShift = useCallback(() => {
    refreshAvailable();
    refreshInProgress();
    void refreshSummary();
  }, [refreshAvailable, refreshInProgress, refreshSummary]);

  useEffect(() => {
    if (!isCourier) {
      return;
    }
    refreshInProgress();
    if (isOnShift) {
      refreshAvailable();
    }
  }, [isCourier, isOnShift, refreshAvailable, refreshInProgress]);

  if (!profile) {
    return <CourierHomePageSkeleton />;
  }

  if (!isCourier || !shiftStatus) {
    return <PageState>Страница доступна только курьерам.</PageState>;
  }

  const summaryLoading =
    summaryStatus === 'idle' || summaryStatus === 'loading';
  const inProgressLoading =
    (inProgressStatus === 'idle' || inProgressStatus === 'loading') &&
    inProgress.length === 0;
  const availableLoading =
    (status === 'idle' || status === 'loading') && available.length === 0;
  const todayIncome = currentShift?.incomeKopecks ?? 0;
  const shiftStartedAt = currentShift?.startAt ?? lastShift?.startAt ?? null;
  const completedCount =
    inProgressStatus === 'succeeded' && currentShift
      ? Math.max(0, currentShift.routesCount - inProgress.length)
      : summaryStatus === 'succeeded'
        ? 0
        : null;

  return (
    <div className="h-full min-h-0 overflow-y-auto bg-page">
      <div className="flex w-full flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">
        <div className="hidden md:block">
          <CourierHomeIdentity
            actions={
              isOnShift ? (
                <>
                  <CourierShiftControls mode="break-toggle" />
                  <IconButton aria-label="Обновить" onClick={refreshOnShift}>
                    <RefreshCw className="size-4" />
                  </IconButton>
                </>
              ) : null
            }
            shiftStatus={shiftStatus}
            title={profile.courier.title}
          />
        </div>

        {!isOnShift ? (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <CourierOfflineHero />
              <CourierInProgressBanner
                loading={inProgressLoading}
                routes={inProgress}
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
        ) : (
          <>
            <CourierShiftMetrics
              completedCount={
                summaryLoading || inProgressLoading ? null : (completedCount ?? 0)
              }
              incomeKopecks={todayIncome}
              loading={summaryLoading}
              shiftStartedAt={shiftStartedAt}
            />

            <CourierInProgressBanner
              loading={inProgressLoading}
              routes={inProgress}
            />

            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-gray-900">
                Доступные доставки
              </h2>
              <div className="flex items-center gap-2">
                {available.length > 0 ? (
                  <span className="rounded-full bg-primary-tint px-2.5 py-1 text-xs font-bold text-primary">
                    {available.length}{' '}
                    {available.length === 1 ? 'новая' : 'новых'}
                  </span>
                ) : null}
                <IconButton
                  aria-label="Обновить"
                  className="md:hidden"
                  onClick={refreshOnShift}
                >
                  <RefreshCw className="size-4" />
                </IconButton>
              </div>
            </div>

            {availableLoading ? (
              <CourierOrderCardSkeletonList withAction />
            ) : status === 'failed' ? (
              <PageState tone="error" onRetry={refreshAvailable}>
                {error ?? 'Не удалось загрузить заказы'}
              </PageState>
            ) : available.length === 0 ? (
              <div className="flex flex-col gap-5">
                <CourierOrdersWaiting
                  description="Новые заказы появятся здесь, как только их опубликуют. Можно обновить список вручную."
                  onRefresh={refreshOnShift}
                  title="Свободных заказов пока нет"
                />
                <CourierRecentCompleted
                  loading={summaryLoading}
                  routes={recentCompleted}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {available.map((route) => (
                  <CourierOrderCard
                    key={route.id}
                    action={
                      <ClaimRouteButton
                        className="h-cta w-full rounded-none shadow-none"
                        label={`Взять в работу за ${formatRoutePrice(getCourierRewardKopecks(route))}`}
                        route={route}
                        routeId={route.id}
                        size="lg"
                      />
                    }
                    route={route}
                    variant="compact"
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
