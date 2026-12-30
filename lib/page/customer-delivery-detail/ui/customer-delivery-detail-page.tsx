'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Info, Map, MapPin, Receipt, Search, Truck, User } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { RouteMap } from '@/lib/widgets/route-map';
import { buildDashboardHrefWithFilters } from '@/lib/widgets/deliveries-toolbar';
import { PaymentLegBreakdown } from '@/lib/widgets/payment-leg-breakdown';
import { WaypointTimelineItem } from '@/lib/widgets/waypoint-timeline-item';
import {
  clearCurrentRoute,
  fetchRoute,
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  getRouteCourierLabel,
  canCustomerEditRoute,
  getRouteKanbanColumn,
  getRoutePaymentWindows,
  RouteStatusBadge,
  selectCurrentRoute,
  selectRouteDetailError,
  selectRouteStatus,
  sortWaypointsById,
  type Route,
} from '@/lib/entity/route';
import type { RouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import { startEditRoute } from '@/lib/features/start-route';
import { useIsDesktop } from '@/lib/shared/lib/hooks';
import { Button } from '@/lib/shared/ui/button';
import { InfoRow, SectionCard } from '@/lib/shared/ui/card';
import { DetailPageHeader, PageContainer } from '@/lib/shared/ui/layout';
import { MissingValue } from '@/lib/shared/ui/MissingValue';
import { PageState } from '@/lib/shared/ui/state';

import { CustomerDeliveryDetailMobile } from './customer-delivery-detail-mobile';

const CUSTOMER_STATUS_LABELS: Record<RouteKanbanColumn, string> = {
  waiting: 'Поиск курьера',
  accepted: 'Курьер назначен',
  in_transit: 'В пути',
  delivered: 'Доставлено',
  cancelled: 'Отменено',
};

function CourierCard({ route }: { route: Route }) {
  const courierLabel = getRouteCourierLabel(route);

  if (!route.courierId) {
    return (
      <div className="rounded-card border border-dashed border-warning bg-warning-tint px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-warning/20 text-warning-strong">
            <Search className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900">Ищем курьера</p>
            <p className="mt-0.5 text-xs text-gray-500">
              Как только найдём подходящего — статус обновится
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-background px-4 py-3.5 shadow-card">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-midnight text-sm font-bold text-white">
        <User className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-gray-900">{courierLabel}</p>
        <p className="mt-0.5 text-xs text-gray-500">Ваш курьер</p>
      </div>
      <Truck className="size-4 shrink-0 text-gray-300" />
    </div>
  );
}

function CustomerDeliveryDetailDesktop({
  dashboardHref,
  route,
}: {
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
  const canEdit = canCustomerEditRoute(route);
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
        badge={<RouteStatusBadge label={CUSTOMER_STATUS_LABELS[status]} status={status} />}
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

            <CourierCard route={route} />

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
                  label="Статус"
                  missingNote="нет статуса"
                  value={CUSTOMER_STATUS_LABELS[status]}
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
            </SectionCard>
          </aside>
        </div>
      </PageContainer>
    </div>
  );
}

function CustomerDeliveryDetailContent({ route }: { route: Route }) {
  const searchParams = useSearchParams();
  const isDesktop = useIsDesktop();
  const dashboardHref = useMemo(
    () => buildDashboardHrefWithFilters(searchParams),
    [searchParams],
  );

  // Mount only one tree so the map / effects are not duplicated.
  return (
    <div className="h-full">
      {isDesktop ? (
        <CustomerDeliveryDetailDesktop dashboardHref={dashboardHref} route={route} />
      ) : (
        <CustomerDeliveryDetailMobile dashboardHref={dashboardHref} route={route} />
      )}
    </div>
  );
}

export function CustomerDeliveryDetailPage() {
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

    dispatch(fetchRoute(routeId));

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

  return <CustomerDeliveryDetailContent route={route} />;
}
