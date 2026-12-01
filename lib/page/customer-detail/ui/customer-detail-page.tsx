'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Building2, MapPin } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCustomerIncompleteRoutesRequest,
  formatShortDateTime,
  type Route,
} from '@/lib/entity/route';
import {
  clearCurrentCustomer,
  fetchCustomerByUserId,
  selectCurrentCustomer,
  selectCustomerDetailError,
  selectCustomerDetailStatus,
} from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { MissingValue, OptionalValue } from '@/lib/shared/ui/MissingValue';
import { CustomerDeliveriesTable } from '@/lib/widgets/customer-deliveries-table';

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

export function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentCustomer);
  const status = useAppSelector(selectCustomerDetailStatus);
  const error = useAppSelector(selectCustomerDetailError);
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

    dispatch(fetchCustomerByUserId(userId));

    return () => {
      dispatch(clearCurrentCustomer());
    };
  }, [dispatch, userId]);

  const customerId = user?.customer?.id;

  useEffect(() => {
    if (status !== 'succeeded' || customerId == null) {
      return;
    }

    let cancelled = false;
    setRoutesStatus('loading');
    setRoutesError(null);

    void fetchCustomerIncompleteRoutesRequest(customerId)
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
  }, [customerId, status]);

  if (!Number.isFinite(userId)) {
    return (
      <div className="px-4 py-6 sm:px-6">
        <p className="text-sm text-red-600">Некорректный id клиента</p>
        <button
          className="mt-3 text-sm text-blue-600 hover:underline"
          onClick={() => router.replace(ROUTES.customers)}
          type="button"
        >
          К списку клиентов
        </button>
      </div>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return <p className="px-4 py-6 text-sm text-gray-500 sm:px-6">Загрузка...</p>;
  }

  if (status === 'failed' || !user?.customer) {
    return (
      <div className="px-4 py-6 sm:px-6">
        <p className="text-sm text-red-600">{error ?? 'Клиент не найден'}</p>
        <Link
          className="mt-3 inline-block text-sm text-blue-600 hover:underline"
          href={ROUTES.customers}
        >
          К списку клиентов
        </Link>
      </div>
    );
  }

  const { customer } = user;
  const sender = customer.senderData;
  const legal = customer.legalData;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700"
            href={ROUTES.customers}
          >
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="truncate text-lg font-bold text-gray-900">
            {customer.title || `Клиент #${customer.id}`}
          </h1>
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
              <InfoField label="Customer ID" missingNote="нет id" value={`#${customer.id}`} />
              <InfoField
                label="Телефон"
                missingNote="нет телефона"
                value={formatPhone(user.phone)}
              />
              <InfoField label="Название" missingNote="нет названия" value={customer.title} />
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
            <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              <MapPin className="size-3.5" />
              Данные отправителя
            </h2>
            {sender ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoField
                  label="Адрес"
                  missingNote="нет адреса"
                  value={sender.address}
                />
                <InfoField
                  label="Телефон"
                  missingNote="нет телефона"
                  value={sender.phone ? formatPhone(sender.phone) : null}
                />
                <InfoField label="Подъезд" missingNote="нет" value={sender.entrance} />
                <InfoField label="Этаж" missingNote="нет" value={sender.floor} />
                <InfoField label="Квартира" missingNote="нет" value={sender.flat} />
                <InfoField
                  label="Координаты"
                  missingNote="нет координат"
                  value={
                    sender.latitude != null && sender.longitude != null
                      ? `${sender.latitude}, ${sender.longitude}`
                      : null
                  }
                />
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                <MissingValue missingNote="нет данных отправителя" />
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:col-span-2">
            <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              <Building2 className="size-3.5" />
              Юридические данные
            </h2>
            {legal ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoField
                  label="Организация"
                  missingNote="нет"
                  value={legal.organizationName}
                />
                <InfoField label="УНП" missingNote="нет" value={legal.unp} />
                <InfoField label="Адрес" missingNote="нет" value={legal.address} />
                <InfoField
                  label="Телефон"
                  missingNote="нет"
                  value={legal.phone ? formatPhone(legal.phone) : null}
                />
                <InfoField label="Email" missingNote="нет" value={legal.email} />
                <InfoField label="Индекс" missingNote="нет" value={legal.postcode} />
                <InfoField
                  label="Ответственное лицо"
                  missingNote="нет"
                  value={legal.responsiblePerson}
                />
                <InfoField label="На основании" missingNote="нет" value={legal.basedOn} />
                <InfoField
                  label="Расчётный счёт"
                  missingNote="нет"
                  value={legal.currentAccount}
                />
                <InfoField label="Банк" missingNote="нет" value={legal.bankName} />
                <InfoField label="БИК" missingNote="нет" value={legal.bankBin} />
                <InfoField
                  label="Адрес банка"
                  missingNote="нет"
                  value={legal.bankAddress}
                />
                <InfoField
                  label="Индекс банка"
                  missingNote="нет"
                  value={legal.bankPostcode}
                />
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                <MissingValue missingNote="нет юридических данных" />
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:col-span-2">
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
              Незавершённые доставки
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
              <CustomerDeliveriesTable routes={routes} />
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
