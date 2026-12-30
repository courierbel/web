'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Info, Map, MapPin, Receipt } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { AssignCourierPanel } from '@/lib/features/assign-courier';
import { RouteMap } from '@/lib/widgets/route-map';
import { buildDashboardHrefWithFilters } from '@/lib/widgets/deliveries-toolbar';
import { DeliveryDetailMobile } from '@/lib/widgets/delivery-detail-mobile';
import { PaymentLegBreakdown } from '@/lib/widgets/payment-leg-breakdown';
import { WaypointTimelineItem } from '@/lib/widgets/waypoint-timeline-item';
import {
  canAdminEditRoute,
  clearCurrentRoute,
  fetchAdminRoute,
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  getCourierRewardKopecks,
  getRouteKanbanColumn,
  getRoutePaymentWindows,
  RouteStatusBadge,
  selectCurrentRoute,
  selectRouteDetailError,
  selectRouteStatus,
  sortWaypointsById,
} from '@/lib/entity/route';
import { startEditRoute } from '@/lib/features/start-route';
import { Button } from '@/lib/shared/ui/button';
import type { Route } from '@/lib/entity/route';
import {
  fetchCustomers,
  findCustomerById,
  formatCustomerLabel,
  selectCustomers,
} from '@/lib/entity/user';
import { useIsDesktop } from '@/lib/shared/lib/hooks';
import { Card, SectionCard, InfoRow, SectionTitle } from '@/lib/shared/ui/card';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { MissingValue } from '@/lib/shared/ui/MissingValue';
import { PageState } from '@/lib/shared/ui/state';

function AdminCustomerCard({ customerLabel }: { customerLabel: string | null }) {
  return (
    <Card size="lg">
      <SectionTitle as="p" variant="eyebrow">
        Клиент
      </SectionTitle>
      <p className="mt-2 text-lg font-bold text-gray-900">
        {customerLabel ?? <MissingValue missingNote="нет данных о клиенте" />}
      </p>
    </Card>
  );
}

function AdminCourierReward({ route }: { route: Route }) {
  if (route.courierId == null || route.courierRewardAmount == null) {
    return null;
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
      <SectionTitle as="p" variant="eyebrow">
        Вознаграждение курьера
      </SectionTitle>
      <span className="text-lg font-bold text-gray-900">
        {formatRoutePrice(getCourierRewardKopecks(route))}
      </span>
    </div>
  );
}

function DeliveryDetailDesktop({
  customerLabel,
  dashboardHref,
  route,
}: {
  customerLabel: string | null;
  dashboardHref: string;
  route: Route;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const status = getRouteKanbanColumn(route);
  const paymentWindows = getRoutePaymentWindows(route);
  const routeDistance = route.paymentComponents?.distance;
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const canEdit = canAdminEditRoute(route);
  const waypoints = useMemo(
    () => sortWaypointsById(route.waypoints),
    [route.waypoints],
  );

  const onEdit = async () => {
    setEditError(null);
    setIsEditing(true);
    try {
      await startEditRoute(route, dispatch, (path) => router.push(path), {
        isDesktop: true,
        allowAssignedCourier: true,
      });
    } catch (error) {
      setEditError(
        error instanceof Error
          ? error.message
          : 'Не удалось открыть заказ на редактирование',
      );
    } finally {
      setIsEditing(false);
    }
  };

  // NOTE: there is no admin "delete route" API yet, so the delete action
  // (Button danger + ConfirmModal) is intentionally not rendered.

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <DetailPageHeader
        actions={
          canEdit ? (
            <Button
              disabled={isEditing}
              onClick={() => void onEdit()}
              size="sm"
              variant="secondary"
            >
              {isEditing ? 'Открываем…' : 'Изменить'}
            </Button>
          ) : null
        }
        backHref={dashboardHref}
        badge={<RouteStatusBadge status={status} />}
        title={`Доставка ${formatRouteNumber(route.id)}`}
      />
      {editError ? (
        <p className="shrink-0 bg-background px-4 pb-2 text-xs text-error md:px-6">{editError}</p>
      ) : null}

      <PageContainer>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-4">
            <SectionCard bodyClassName="p-0" icon={<Map className="size-4" />} title="Схема маршрута">
              <RouteMap
                className="h-map-md w-full lg:h-map-lg"
                courierId={route.courierId}
                routeToZones={route.routeToZones}
                waypoints={route.waypoints}
              />
            </SectionCard>

            <AssignCourierPanel courierId={route.courierId} routeId={route.id} />

            <SectionCard icon={<MapPin className="size-4" />} title="Маршрут">
              {waypoints.length > 0 ? (
                waypoints.map((waypoint, index) => (
                  <WaypointTimelineItem
                    key={waypoint.id}
                    isLast={index === waypoints.length - 1}
                    waypoint={waypoint}
                  />
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  <MissingValue missingNote="нет точек маршрута" />
                </p>
              )}
            </SectionCard>
          </div>

          <aside className="min-w-0 space-y-4">
            <SectionCard icon={<Info className="size-4" />} title="Информация о заказе">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
                <InfoRow
                  bold
                  label="Номер заказа"
                  missingNote="нет номера заказа"
                  value={formatRouteNumber(route.id)}
                />
                <InfoRow
                  bold
                  label="Клиент"
                  missingNote="нет данных о клиенте"
                  value={customerLabel}
                />
                <InfoRow
                  bold
                  label="Создан"
                  missingNote="нет даты создания"
                  value={formatShortDateTime(route.createdAt)}
                />
                <InfoRow
                  bold
                  label="Обновлён"
                  missingNote="нет даты обновления"
                  value={formatShortDateTime(route.updatedAt)}
                />
              </dl>
            </SectionCard>

            <SectionCard
              icon={<Receipt className="size-4" />}
              iconTone="success"
              title="Оплата"
            >
              <div className="space-y-4">
                {paymentWindows.length === 0 && !routeDistance ? (
                  <p className="text-sm text-gray-500">Детализация пока недоступна</p>
                ) : (
                  <>
                    {paymentWindows.map((window, index) => (
                      <PaymentLegBreakdown
                        key={window.deliveryWaypointId}
                        showTotal={false}
                        title={`Доставка · посылка ${index + 1}`}
                        window={window}
                      />
                    ))}
                    {routeDistance ? (
                      <PaymentLegBreakdown
                        distance={routeDistance}
                        showDistance
                        showTotal={false}
                        title="Дистанция маршрута"
                        window={null}
                      />
                    ) : null}
                  </>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-card bg-primary-tint px-4 py-3">
                <span className="text-sm font-bold text-gray-900">Итого к оплате</span>
                <span className="text-lg font-bold text-primary">
                  {formatRoutePrice(route.paymentAmount)}
                </span>
              </div>
              {route.courierId != null && route.courierRewardAmount != null ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-card bg-gray-50 px-4 py-3">
                  <span className="text-sm font-bold text-gray-900">
                    Вознаграждение курьера
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {formatRoutePrice(getCourierRewardKopecks(route))}
                  </span>
                </div>
              ) : null}
            </SectionCard>
          </aside>
        </div>
      </PageContainer>
    </div>
  );
}

function DeliveryDetailContent({ route }: { route: Route }) {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const isDesktop = useIsDesktop();
  const dashboardHref = useMemo(
    () => buildDashboardHrefWithFilters(searchParams),
    [searchParams],
  );
  const customers = useAppSelector(selectCustomers);
  const customer = findCustomerById(customers?.items ?? [], route.customerId);
  const customerLabel = formatCustomerLabel(route.customerId, customer);

  useEffect(() => {
    dispatch(fetchCustomers({ page: 1, limit: 100 }));
  }, [dispatch]);

  // Mount only one tree so the map / effects are not duplicated.
  return (
    <div className="h-full">
      {isDesktop ? (
        <DeliveryDetailDesktop
          customerLabel={customerLabel}
          dashboardHref={dashboardHref}
          route={route}
        />
      ) : (
        <DeliveryDetailMobile
          costFooter={<AdminCourierReward route={route} />}
          courierSection={<AssignCourierPanel courierId={route.courierId} routeId={route.id} />}
          dashboardHref={dashboardHref}
          leadingCards={<AdminCustomerCard customerLabel={customerLabel} />}
          editPolicy="admin"
          route={route}
          showEditAction
        />
      )}
    </div>
  );
}

export function DeliveryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const route = useAppSelector(selectCurrentRoute);
  const status = useAppSelector(selectRouteStatus);
  const error = useAppSelector(selectRouteDetailError);
  const routeId = Number(params.id);
  const dashboardHref = useMemo(
    () => buildDashboardHrefWithFilters(searchParams),
    [searchParams],
  );

  useEffect(() => {
    if (!Number.isFinite(routeId)) {
      return;
    }

    dispatch(fetchAdminRoute(routeId));

    return () => {
      dispatch(clearCurrentRoute());
    };
  }, [dispatch, routeId]);

  if (!Number.isFinite(routeId)) {
    return (
      <PageState className="md:px-6" tone="error">
        Некорректный ID доставки
      </PageState>
    );
  }

  if (status === 'loading' && !route) {
    return <PageState className="md:px-6">Загрузка...</PageState>;
  }

  if (status === 'failed') {
    return (
      <PageState
        className="md:px-6"
        onRetry={() => router.push(dashboardHref)}
        retryLabel="Вернуться к списку"
        tone="error"
      >
        {error}
      </PageState>
    );
  }

  if (!route || route.id !== routeId) {
    return <PageState className="md:px-6">Загрузка...</PageState>;
  }

  return <DeliveryDetailContent route={route} />;
}
