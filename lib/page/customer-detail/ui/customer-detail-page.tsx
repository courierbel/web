'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Building2, MapPin } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchAdminCustomerIncompleteRoutesRequest,
  formatShortDateTime,
  type Route,
} from '@/lib/entity/route';
import {
  clearCurrentCustomer,
  fetchCustomerByUserId,
  selectCurrentCustomer,
  selectCustomerDetailError,
  selectCustomerDetailStatus,
  setCurrentCustomerBalance,
} from '@/lib/entity/user';
import { ManageBalancePanel } from '@/lib/features/manage-balance';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { InfoRow, SectionCard } from '@/lib/shared/ui/card';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { MissingValue } from '@/lib/shared/ui/MissingValue';
import { PageState } from '@/lib/shared/ui/state';
import { CustomerDeliveriesTable } from '@/lib/widgets/customer-deliveries-table';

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

    void fetchAdminCustomerIncompleteRoutesRequest(customerId)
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
      <PageState
        className="md:px-6"
        onRetry={() => router.replace(ROUTES.customers)}
        retryLabel="К списку клиентов"
        tone="error"
      >
        Некорректный id клиента
      </PageState>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return <PageState className="md:px-6">Загрузка…</PageState>;
  }

  if (status === 'failed' || !user?.customer) {
    return (
      <PageState
        className="md:px-6"
        onRetry={() => router.replace(ROUTES.customers)}
        retryLabel="К списку клиентов"
        tone="error"
      >
        {error ?? 'Клиент не найден'}
      </PageState>
    );
  }

  const { customer } = user;
  const legal = customer.legalData;

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <DetailPageHeader
        backHref={ROUTES.customers}
        title={customer.title || `Клиент #${customer.id}`}
      />

      <PageContainer>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-4">
            <SectionCard
              title={
                <>
                  Незавершённые доставки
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
                <CustomerDeliveriesTable routes={routes} />
              ) : null}
            </SectionCard>

            <SectionCard icon={<Building2 className="size-4" />} title="Юридические данные">
              {legal ? (
                <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <InfoRow
                    label="Организация"
                    missingNote="нет"
                    value={legal.organizationName}
                  />
                  <InfoRow label="УНП" missingNote="нет" value={legal.unp} />
                  <InfoRow label="Адрес" missingNote="нет" value={legal.address} />
                  <InfoRow
                    label="Телефон"
                    missingNote="нет"
                    value={legal.phone ? formatPhone(legal.phone) : null}
                  />
                  <InfoRow label="Email" missingNote="нет" value={legal.email} />
                  <InfoRow label="Индекс" missingNote="нет" value={legal.postcode} />
                  <InfoRow
                    label="Ответственное лицо"
                    missingNote="нет"
                    value={legal.responsiblePerson}
                  />
                  <InfoRow label="На основании" missingNote="нет" value={legal.basedOn} />
                  <InfoRow
                    label="Расчётный счёт"
                    missingNote="нет"
                    value={legal.currentAccount}
                  />
                  <InfoRow label="Банк" missingNote="нет" value={legal.bankName} />
                  <InfoRow label="БИК" missingNote="нет" value={legal.bankBin} />
                  <InfoRow
                    label="Адрес банка"
                    missingNote="нет"
                    value={legal.bankAddress}
                  />
                  <InfoRow
                    label="Индекс банка"
                    missingNote="нет"
                    value={legal.bankPostcode}
                  />
                </dl>
              ) : (
                <p className="text-sm text-gray-500">
                  <MissingValue missingNote="нет юридических данных" />
                </p>
              )}
            </SectionCard>
          </div>

          <aside className="min-w-0 space-y-4">
            <ManageBalancePanel
              balance={user.balance}
              onBalanceUpdated={(transaction) => {
                dispatch(setCurrentCustomerBalance(transaction.balanceAfter));
              }}
              userId={user.id}
            />

            <SectionCard title="Профиль">
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <InfoRow label="User ID" missingNote="нет id" value={`#${user.id}`} />
                <InfoRow label="Customer ID" missingNote="нет id" value={`#${customer.id}`} />
                <InfoRow
                  label="Телефон"
                  missingNote="нет телефона"
                  value={formatPhone(user.phone)}
                />
                <InfoRow label="Название" missingNote="нет названия" value={customer.title} />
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
            </SectionCard>

            <SectionCard icon={<MapPin className="size-4" />} title="Данные отправителя">
              <p className="text-sm text-gray-500">
                <MissingValue missingNote="адреса отправителя доступны клиенту в /customer/me/sender-data" />
              </p>
            </SectionCard>
          </aside>
        </div>
      </PageContainer>
    </div>
  );
}
