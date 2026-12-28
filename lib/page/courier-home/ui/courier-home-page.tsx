'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, RefreshCw } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierAvailableRoutes,
  fetchCourierCompletedRoutesRequest,
  fetchCourierInProgressRoutes,
  formatRouteNumber,
  formatRoutePrice,
  getCourierRewardKopecks,
  getGlobalRemainingStops,
  sumCourierRewardKopecks,
  selectCourierAvailableError,
  selectCourierAvailableRoutes,
  selectCourierAvailableStatus,
  selectCourierInProgressRoutes,
  type WaypointType,
} from '@/lib/entity/route';
import { ClaimRouteButton } from '@/lib/features/claim-route';
import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { ROUTES } from '@/lib/shared/config/routes';
import { IconButton } from '@/lib/shared/ui/button';
import { SectionCard } from '@/lib/shared/ui/card';
import { PageContainer } from '@/lib/shared/ui/layout';
import { EmptyState, PageState } from '@/lib/shared/ui/state';
import { CourierOrderCard } from '@/lib/widgets/courier-order-card';
import { CourierShiftHeader } from '@/lib/widgets/courier-shift-header';

const NEXT_STOP_ACTION: Record<WaypointType, string> = {
  PICKUP: 'Забрать',
  DELIVERY: 'Привезти',
  RETURN: 'Вернуть',
};

function formatOrdersCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} заказ`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} заказа`;
  }
  return `${count} заказов`;
}

export function CourierHomePage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const available = useAppSelector(selectCourierAvailableRoutes);
  const status = useAppSelector(selectCourierAvailableStatus);
  const error = useAppSelector(selectCourierAvailableError);
  const inProgress = useAppSelector(selectCourierInProgressRoutes);

  const [lastShiftIncome, setLastShiftIncome] = useState(0);
  const [lastShiftCount, setLastShiftCount] = useState(0);
  const [todayIncome, setTodayIncome] = useState(0);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const isCourier = profile?.role === 'COURIER';
  const shiftStatus = isCourier
    ? profile.courier.courierPresence.shiftStatus
    : null;
  const lastShift = isCourier ? profile.courier.lastShift : null;
  const isOnShift = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';
  const greetingName = isCourier
    ? profile.courier.title?.trim().split(/\s+/)[0] || 'курьер'
    : 'курьер';
  const nextStop = getGlobalRemainingStops(inProgress).next;

  const refreshAvailable = useCallback(() => {
    void dispatch(fetchCourierAvailableRoutes());
  }, [dispatch]);

  const refreshInProgress = useCallback(() => {
    void dispatch(fetchCourierInProgressRoutes());
  }, [dispatch]);

  const refreshSummary = useCallback(async () => {
    if (!lastShift?.startAt) {
      setLastShiftIncome(0);
      setLastShiftCount(0);
      setTodayIncome(0);
      return;
    }

    setSummaryLoading(true);
    try {
      const completed = await fetchCourierCompletedRoutesRequest({
        courierShiftStartFrom: lastShift.startAt,
        ...(lastShift.endAt ? { courierShiftStartTo: lastShift.endAt } : {}),
      });
      const income = sumCourierRewardKopecks(completed);
      setLastShiftCount(completed.length);
      setLastShiftIncome(income);
      setTodayIncome(lastShift.endAt ? 0 : income);
    } catch {
      setLastShiftIncome(0);
      setLastShiftCount(0);
      setTodayIncome(0);
    } finally {
      setSummaryLoading(false);
    }
  }, [lastShift?.endAt, lastShift?.startAt]);

  const refreshOnShift = useCallback(() => {
    refreshAvailable();
    refreshInProgress();
    void refreshSummary();
  }, [refreshAvailable, refreshInProgress, refreshSummary]);

  useEffect(() => {
    if (!isCourier) {
      return;
    }
    void refreshSummary();
  }, [isCourier, refreshSummary]);

  useEffect(() => {
    if (!isCourier || !isOnShift) {
      return;
    }
    refreshAvailable();
    refreshInProgress();
  }, [isCourier, isOnShift, refreshAvailable, refreshInProgress]);

  if (!profile) {
    return <PageState>Загрузка...</PageState>;
  }

  if (!isCourier || !shiftStatus) {
    return <PageState>Страница доступна только курьерам.</PageState>;
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <PageContainer className="flex flex-col gap-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Привет,</p>
            <h1 className="text-xl font-bold text-gray-900">{greetingName}</h1>
          </div>
          {isOnShift ? (
            <IconButton aria-label="Обновить" onClick={refreshOnShift}>
              <RefreshCw className="size-4" />
            </IconButton>
          ) : null}
        </div>

        {!isOnShift ? (
          <>
            <SectionCard bodyClassName="p-4">
              <h2 className="mb-2 text-sm font-bold text-gray-900">
                Итоги предыдущей смены
              </h2>
              {summaryLoading ? (
                <p className="text-sm text-gray-500">Загрузка...</p>
              ) : lastShift ? (
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Доход</p>
                    <p className="font-bold text-gray-900">
                      {formatRoutePrice(lastShiftIncome)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Заказов</p>
                    <p className="font-bold text-gray-900">{lastShiftCount}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">Смен ещё не было</p>
              )}
            </SectionCard>

            <CourierShiftControls mode="start" />
          </>
        ) : (
          <>
            <CourierShiftHeader
              shiftStatus={shiftStatus}
              shiftStartedAt={lastShift?.startAt ?? null}
              incomeKopecks={todayIncome}
            />

            {inProgress.length > 0 ? (
              <Link
                className="flex items-center gap-3 rounded-card border border-gray-200 bg-white px-4 py-3"
                href={ROUTES.dashboard}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">
                    В работе · {formatOrdersCount(inProgress.length)}
                  </p>
                  {nextStop ? (
                    <p className="truncate text-sm text-gray-500">
                      Далее:{' '}
                      {nextStop.waypoint.waypointType
                        ? NEXT_STOP_ACTION[nextStop.waypoint.waypointType]
                        : 'Точка'}{' '}
                      · {formatRouteNumber(nextStop.route.id)}
                    </p>
                  ) : null}
                </div>
                <ChevronRight className="size-4 shrink-0 text-gray-400" />
              </Link>
            ) : null}

            <h2 className="text-base font-bold text-gray-900">
              Доступные заказы
              {available.length > 0 ? ` · ${available.length}` : ''}
            </h2>

            {status === 'idle' || status === 'loading' ? (
              <PageState>Загрузка заказов...</PageState>
            ) : status === 'failed' ? (
              <PageState tone="error">
                {error ?? 'Не удалось загрузить заказы'}
              </PageState>
            ) : available.length === 0 ? (
              <EmptyState>Свободных заказов пока нет</EmptyState>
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
      </PageContainer>
    </div>
  );
}
