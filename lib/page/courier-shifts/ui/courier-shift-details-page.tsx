'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

import {
  fetchCourierCompletedRoutesRequest,
  formatRoutePrice,
  sumCourierRewardKopecks,
  type Route,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { SectionCard } from '@/lib/shared/ui/card';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { EmptyState, PageState } from '@/lib/shared/ui/state';
import {
  CourierOrderCard,
  CourierOrderCardSkeletonList,
} from '@/lib/widgets/courier-order-card';

function formatDuration(startAt: string, endAt: string | null): string {
  const start = new Date(startAt).getTime();
  const end = endAt ? new Date(endAt).getTime() : Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return '—';
  }

  const totalMinutes = Math.floor((end - start) / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return `${minutes} мин`;
  }
  return `${hours} ч ${minutes} мин`;
}

export function CourierShiftDetailsPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const shiftId = params.id;
  const startAt = searchParams.get('startAt');
  const endAt = searchParams.get('endAt');

  const [routes, setRoutes] = useState<Route[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!startAt) {
      setStatus('failed');
      setError('Не указано время начала смены');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setError(null);

    void fetchCourierCompletedRoutesRequest({
      courierShiftStartFrom: startAt,
      ...(endAt ? { courierShiftStartTo: endAt } : {}),
    })
      .then((items) => {
        if (cancelled) {
          return;
        }
        setRoutes(items);
        setStatus('succeeded');
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        setStatus('failed');
        setError('Не удалось загрузить заказы смены');
      });

    return () => {
      cancelled = true;
    };
  }, [endAt, startAt]);

  const income = useMemo(
    () => sumCourierRewardKopecks(routes),
    [routes],
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <DetailPageHeader
        title={`Смена #${shiftId}`}
        backHref={ROUTES.shifts}
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <PageContainer className="flex flex-col gap-4 py-4">
          {status === 'idle' || status === 'loading' ? (
            <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-4">
              <SectionCard bodyClassName="p-4">
                <Skeleton className="h-4 w-28" />
                <div className="mt-3 flex flex-wrap gap-6">
                  <div>
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="mt-2 h-4 w-20" />
                  </div>
                  <div>
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="mt-2 h-4 w-8" />
                  </div>
                  <div>
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="mt-2 h-4 w-16" />
                  </div>
                </div>
              </SectionCard>
              <CourierOrderCardSkeletonList count={2} />
            </div>
          ) : status === 'failed' ? (
            <PageState tone="error">{error ?? 'Ошибка загрузки'}</PageState>
          ) : (
            <>
              <SectionCard bodyClassName="p-4">
                <h2 className="mb-3 text-sm font-bold text-gray-900">
                  Итого за смену
                </h2>
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Доход</p>
                    <p className="font-bold text-gray-900">
                      {formatRoutePrice(income)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Заказов</p>
                    <p className="font-bold text-gray-900">{routes.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Длительность</p>
                    <p className="font-bold text-gray-900">
                      {startAt ? formatDuration(startAt, endAt) : '—'}
                    </p>
                  </div>
                </div>
              </SectionCard>

              {routes.length === 0 ? (
                <EmptyState>В этой смене нет завершённых заказов</EmptyState>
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
            </>
          )}
        </PageContainer>
      </div>
    </div>
  );
}
