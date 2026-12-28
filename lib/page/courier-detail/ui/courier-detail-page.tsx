'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchAdminCourierInProgressRoutesRequest,
  formatShortDateTime,
  type Route,
} from '@/lib/entity/route';
import {
  clearCurrentCourier,
  fetchCourierByUserId,
  selectCourierDetailError,
  selectCourierDetailStatus,
  selectCurrentCourier,
} from '@/lib/entity/user';
import {
  getCourierCompensationLabel,
  getCourierShiftBadgeTone,
  getCourierShiftLabel,
  getCourierVehicleLabel,
} from '@/lib/entity/user/lib/courier-labels';
import { ChangeCourierCompensationType } from '@/lib/features/change-courier-compensation-type';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Badge } from '@/lib/shared/ui/badge';
import { InfoRow, SectionCard, SectionTitle } from '@/lib/shared/ui/card';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { MissingValue } from '@/lib/shared/ui/MissingValue';
import { PageState } from '@/lib/shared/ui/state';
import { CourierDeliveriesTable } from '@/lib/widgets/courier-deliveries-table';

export function CourierDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentCourier);
  const status = useAppSelector(selectCourierDetailStatus);
  const error = useAppSelector(selectCourierDetailError);
  const userId = Number(params.id);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [routesStatus, setRoutesStatus] = useState<
    'idle' | 'loading' | 'succeeded' | 'failed'
  >('idle');
  const [routesError, setRoutesError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isFinite(userId)) {
      return;
    }

    dispatch(fetchCourierByUserId(userId));

    return () => {
      dispatch(clearCurrentCourier());
    };
  }, [dispatch, userId]);

  const courierId = user?.courier?.id;

  useEffect(() => {
    if (status !== 'succeeded' || courierId == null) {
      return;
    }

    let cancelled = false;
    setRoutesStatus('loading');
    setRoutesError(null);

    void fetchAdminCourierInProgressRoutesRequest(courierId)
      .then((nextRoutes) => {
        if (!cancelled) {
          setRoutes(nextRoutes);
          setRoutesStatus('succeeded');
        }
      })
      .catch((fetchError: unknown) => {
        if (!cancelled) {
          setRoutes([]);
          setRoutesStatus('failed');
          setRoutesError(
            fetchError instanceof Error
              ? fetchError.message
              : 'Не удалось загрузить доставки',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [courierId, status]);

  if (!Number.isFinite(userId)) {
    return (
      <PageState
        className="md:px-6"
        onRetry={() => router.replace(ROUTES.couriers)}
        retryLabel="К списку курьеров"
        tone="error"
      >
        Некорректный id курьера
      </PageState>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return <PageState className="md:px-6">Загрузка…</PageState>;
  }

  if (status === 'failed' || !user?.courier) {
    return (
      <PageState
        className="md:px-6"
        onRetry={() => router.replace(ROUTES.couriers)}
        retryLabel="К списку курьеров"
        tone="error"
      >
        {error ?? 'Курьер не найден'}
      </PageState>
    );
  }

  const { courier } = user;
  const presence = courier.courierPresence;
  const lastShift = courier.lastShift;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <DetailPageHeader
        backHref={ROUTES.couriers}
        badge={
          presence ? (
            <Badge tone={getCourierShiftBadgeTone(presence.shiftStatus)}>
              {getCourierShiftLabel(presence.shiftStatus)}
            </Badge>
          ) : null
        }
        title={courier.title || `Курьер #${courier.id}`}
      />

      <PageContainer>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-4">
            <SectionCard title="Смена и транспорт">
              {presence ? (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <InfoRow
                    label="Статус"
                    missingNote="нет статуса"
                    value={getCourierShiftLabel(presence.shiftStatus)}
                  />
                  <InfoRow
                    label="Транспорт"
                    missingNote="нет транспорта"
                    value={getCourierVehicleLabel(presence.vehicleType)}
                  />
                  <InfoRow
                    label="Последний сигнал"
                    missingNote="нет данных"
                    value={formatShortDateTime(presence.lastSeenAt)}
                  />
                </dl>
              ) : (
                <p className="text-sm text-gray-500">
                  <MissingValue missingNote="нет данных presence" />
                </p>
              )}

              <div className="mt-4 border-t border-gray-100 pt-4">
                <SectionTitle as="h3" className="mb-2 flex items-center gap-1.5" variant="sub">
                  <Clock className="size-3.5" />
                  Последняя смена
                </SectionTitle>
                {lastShift ? (
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <InfoRow
                      label="Начало"
                      missingNote="нет даты"
                      value={formatShortDateTime(lastShift.startAt)}
                    />
                    <InfoRow
                      label="Конец"
                      missingNote="смена открыта"
                      value={
                        lastShift.endAt ? formatShortDateTime(lastShift.endAt) : 'Открыта'
                      }
                    />
                  </dl>
                ) : (
                  <p className="text-sm text-gray-500">
                    <MissingValue missingNote="смен ещё не было" />
                  </p>
                )}
              </div>
            </SectionCard>

            <SectionCard
              title={
                <>
                  Доставки в работе
                  {routesStatus === 'succeeded' && routes.length > 0
                    ? ` · ${routes.length}`
                    : null}
                </>
              }
            >
              {routesStatus === 'loading' ? (
                <p className="text-sm text-gray-500">Загрузка…</p>
              ) : null}
              {routesStatus === 'failed' ? (
                <p className="text-sm text-error">{routesError}</p>
              ) : null}
              {routesStatus === 'succeeded' ? (
                <CourierDeliveriesTable routes={routes} />
              ) : null}
            </SectionCard>
          </div>

          <aside className="min-w-0 space-y-4">
            <SectionCard title="Профиль">
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <InfoRow label="User ID" missingNote="нет id" value={`#${user.id}`} />
                <InfoRow label="Courier ID" missingNote="нет id" value={`#${courier.id}`} />
                <InfoRow
                  label="Телефон"
                  missingNote="нет телефона"
                  value={formatPhone(user.phone)}
                />
                <InfoRow label="Имя" missingNote="нет имени" value={courier.title} />
                <InfoRow
                  label="Тип расчёта"
                  missingNote="нет типа расчёта"
                  value={getCourierCompensationLabel(courier.compensationType)}
                />
                <InfoRow
                  label="Создан"
                  missingNote="нет даты"
                  value={formatShortDateTime(user.createdAt)}
                />
                <InfoRow
                  label="Обновлён"
                  missingNote="нет даты"
                  value={formatShortDateTime(user.updatedAt)}
                />
              </dl>
              <div className="mt-4 border-t border-gray-100 pt-4">
                <ChangeCourierCompensationType
                  compensationType={courier.compensationType}
                  userId={user.id}
                />
              </div>
            </SectionCard>
          </aside>
        </div>
      </PageContainer>
    </div>
  );
}
