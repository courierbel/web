'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Truck } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierInProgressRoutesRequest,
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
  getCourierShiftBadgeClass,
  getCourierShiftLabel,
  getCourierVehicleLabel,
} from '@/lib/entity/user/lib/courier-labels';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { MissingValue, OptionalValue } from '@/lib/shared/ui/MissingValue';
import { CourierDeliveriesTable } from '@/lib/widgets/courier-deliveries-table';

function InfoField({
  label,
  missingNote,
  value,
}: {
  label: string;
  missingNote: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-900">
        <OptionalValue missingNote={missingNote} value={value} />
      </p>
    </div>
  );
}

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

    void fetchCourierInProgressRoutesRequest(courierId)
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
      <div className="px-4 py-6 sm:px-6">
        <p className="text-sm text-red-600">Некорректный id курьера</p>
        <button
          className="mt-3 text-sm text-blue-600 hover:underline"
          onClick={() => router.replace(ROUTES.couriers)}
          type="button"
        >
          К списку курьеров
        </button>
      </div>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return <p className="px-4 py-6 text-sm text-gray-500 sm:px-6">Загрузка...</p>;
  }

  if (status === 'failed' || !user?.courier) {
    return (
      <div className="px-4 py-6 sm:px-6">
        <p className="text-sm text-red-600">{error ?? 'Курьер не найден'}</p>
        <Link
          className="mt-3 inline-block text-sm text-blue-600 hover:underline"
          href={ROUTES.couriers}
        >
          К списку курьеров
        </Link>
      </div>
    );
  }

  const { courier } = user;
  const presence = courier.courierPresence;
  const lastShift = courier.lastShift;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700"
            href={ROUTES.couriers}
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="truncate text-lg font-bold text-gray-900">
              {courier.title || `Курьер #${courier.id}`}
            </h1>
            {presence ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getCourierShiftBadgeClass(presence.shiftStatus)}`}
              >
                <Truck className="size-3.5" />
                {getCourierShiftLabel(presence.shiftStatus)}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              Профиль
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoField label="User ID" missingNote="нет id" value={`#${user.id}`} />
              <InfoField label="Courier ID" missingNote="нет id" value={`#${courier.id}`} />
              <InfoField
                label="Телефон"
                missingNote="нет телефона"
                value={formatPhone(user.phone)}
              />
              <InfoField label="Имя" missingNote="нет имени" value={courier.title} />
              <InfoField
                label="Создан"
                missingNote="нет даты"
                value={formatShortDateTime(user.createdAt)}
              />
              <InfoField
                label="Обновлён"
                missingNote="нет даты"
                value={formatShortDateTime(user.updatedAt)}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              Смена и транспорт
            </h2>
            {presence ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoField
                  label="Статус"
                  missingNote="нет статуса"
                  value={getCourierShiftLabel(presence.shiftStatus)}
                />
                <InfoField
                  label="Транспорт"
                  missingNote="нет транспорта"
                  value={getCourierVehicleLabel(presence.vehicleType)}
                />
                <InfoField
                  label="Последний сигнал"
                  missingNote="нет данных"
                  value={formatShortDateTime(presence.lastSeenAt)}
                />
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                <MissingValue missingNote="нет данных presence" />
              </p>
            )}

            <div className="mt-4 border-t border-gray-100 pt-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-400 uppercase">
                <Clock className="size-3.5" />
                Последняя смена
              </p>
              {lastShift ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoField
                    label="Начало"
                    missingNote="нет даты"
                    value={formatShortDateTime(lastShift.startAt)}
                  />
                  <InfoField
                    label="Конец"
                    missingNote="смена открыта"
                    value={
                      lastShift.endAt ? formatShortDateTime(lastShift.endAt) : 'Открыта'
                    }
                  />
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  <MissingValue missingNote="смен ещё не было" />
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:col-span-2">
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              Доставки в работе
              {routesStatus === 'succeeded' && routes.length > 0
                ? ` · ${routes.length}`
                : null}
            </h2>
            {routesStatus === 'loading' ? (
              <p className="text-sm text-gray-500">Загрузка доставок...</p>
            ) : null}
            {routesStatus === 'failed' ? (
              <p className="text-sm text-red-600">{routesError}</p>
            ) : null}
            {routesStatus === 'succeeded' ? (
              <CourierDeliveriesTable routes={routes} />
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
