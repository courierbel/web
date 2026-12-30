'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import { Check, MapPin, Package, Phone, Search, Truck, User } from 'lucide-react';

import { useAppDispatch } from '@/lib/app/store/hooks';
import {
  canAdminEditRoute,
  canCustomerEditRoute,
  formatRouteNumber,
  formatRoutePrice,
  formatWaypointTimeRange,
  getRouteCourierLabel,
  getRouteKanbanColumn,
  getRouteWindowPriceKopecks,
  type Route,
  type Waypoint,
} from '@/lib/entity/route';
import type { RouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import { startEditRoute } from '@/lib/features/start-route';
import { cn } from '@/lib/shared/lib/cn';
import { Badge } from '@/lib/shared/ui/badge';
import { Button } from '@/lib/shared/ui/button';
import { Card, PriceRow, SectionTitle } from '@/lib/shared/ui/card';
import { DetailPageHeader } from '@/lib/shared/ui/layout';
import { Modal } from '@/lib/shared/ui/modal';
import { RouteMap } from '@/lib/widgets/route-map';
import { WaypointComment } from '@/lib/widgets/waypoint-comment';

const MOBILE_STATUS_LABELS: Record<RouteKanbanColumn, string> = {
  waiting: 'Поиск курьера',
  accepted: 'Назначен',
  in_transit: 'В пути',
  delivered: 'Доставлено',
  cancelled: 'Отменено',
};

export type DeliveryDetailMobileProps = {
  costFooter?: ReactNode;
  courierSection?: ReactNode;
  dashboardHref: string;
  leadingCards?: ReactNode;
  route: Route;
  showEditAction?: boolean;
  editPolicy?: 'customer' | 'admin';
};

function formatClockTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatRouteInterval(waypoints: Waypoint[]): string | null {
  const starts = waypoints
    .map((waypoint) => waypoint.arrivalStart)
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime());
  const ends = waypoints
    .map((waypoint) => waypoint.arrivalEnd ?? waypoint.arrivalStart)
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime());

  if (starts.length === 0) {
    return null;
  }

  const start = new Date(Math.min(...starts));
  const end = new Date(Math.max(...ends));
  const formatTime = (date: Date) =>
    date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return `${formatTime(start)} – ${formatTime(end)}`;
}

function countParcels(route: Route): number {
  return route.waypoints
    .filter((waypoint) => waypoint.waypointType === 'DELIVERY')
    .reduce((total, waypoint) => {
      const items = waypoint.deliveries.reduce((deliveryTotal, entry) => {
        return (
          deliveryTotal +
          entry.delivery.items.reduce((itemTotal, item) => itemTotal + (item.quantity || 1), 0)
        );
      }, 0);

      return total + (items > 0 ? items : 1);
    }, 0);
}

function countWaypointParcels(waypoint: Waypoint): number {
  const items = waypoint.deliveries.reduce((deliveryTotal, entry) => {
    return (
      deliveryTotal +
      entry.delivery.items.reduce((itemTotal, item) => itemTotal + (item.quantity || 1), 0)
    );
  }, 0);

  return items > 0 ? items : waypoint.waypointType === 'DELIVERY' ? 1 : 0;
}

function parcelsUpperLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} посылка`;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} посылки`;
  }

  return `${count} посылок`;
}

function getWaypointTitle(waypoint: Waypoint, deliveryIndex: number): string {
  if (waypoint.waypointType === 'PICKUP') {
    return 'Забор посылок';
  }

  if (waypoint.waypointType === 'RETURN') {
    return 'Возврат';
  }

  return `Остановка ${deliveryIndex}`;
}

function StatusIcon({ status }: { status: RouteKanbanColumn }) {
  const className = 'size-3.5';

  switch (status) {
    case 'waiting':
      return <Search className={className} />;
    case 'accepted':
      return <User className={className} />;
    case 'in_transit':
      return <Truck className={className} />;
    case 'delivered':
      return <Check className={className} />;
    case 'cancelled':
      return <Package className={className} />;
  }
}

function StatusSummaryCard({
  completedStops,
  currentStop,
  intervalLabel,
  parcels,
  paymentAmount,
  progressPercent,
  status,
  totalStops,
}: {
  completedStops: number;
  currentStop: number;
  intervalLabel: string | null;
  parcels: number;
  paymentAmount: number;
  progressPercent: number;
  status: RouteKanbanColumn;
  totalStops: number;
}) {
  return (
    <section className="rounded-card-lg border-2 border-primary bg-background p-5 shadow-card">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-2xs font-bold tracking-label text-white uppercase">
        <StatusIcon status={status} />
        {MOBILE_STATUS_LABELS[status]}
      </span>

      <SectionTitle as="p" className="mt-5" variant="eyebrow">
        Интервал времени
      </SectionTitle>
      <p className="mt-1 text-3xl leading-none font-bold text-gray-900">
        {intervalLabel ?? '—'}
      </p>

      <div className="mt-5 flex items-end justify-between gap-3">
        <SectionTitle as="p" variant="eyebrow">
          Остановка {Math.min(currentStop, Math.max(totalStops, 1))} из {Math.max(totalStops, 1)}
        </SectionTitle>
        <p className="text-2xs font-bold tracking-label text-primary uppercase">
          {progressPercent}% выполнено
        </p>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
        <div>
          <SectionTitle as="p" variant="eyebrow">
            Посылки
          </SectionTitle>
          <p className="mt-1 text-lg font-bold text-gray-900">{parcels} шт.</p>
        </div>
        <div className="text-right">
          <SectionTitle as="p" variant="eyebrow">
            Стоимость
          </SectionTitle>
          <p className="mt-1 text-lg font-bold text-primary">
            {formatRoutePrice(paymentAmount)}
          </p>
        </div>
      </div>

      <p className="sr-only">
        Завершено остановок: {completedStops} из {totalStops}
      </p>
    </section>
  );
}

export function DeliveryDetailCourierCard({ route }: { route: Route }) {
  if (!route.courierId) {
    return (
      <Card size="lg">
        <SectionTitle as="p" variant="eyebrow">
          Курьер
        </SectionTitle>
        <div className="mt-4 flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-card bg-warning-tint text-warning-strong">
            <Search className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-bold text-gray-900">Ищем курьера</p>
            <p className="mt-0.5 text-sm text-gray-500">Статус обновится после назначения</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card size="lg">
      <SectionTitle as="p" variant="eyebrow">
        Курьер
      </SectionTitle>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-card bg-gray-100 text-gray-500">
          <User className="size-5" />
        </span>
        <p className="min-w-0 flex-1 truncate text-lg font-bold text-gray-900">
          {getRouteCourierLabel(route)}
        </p>
      </div>
    </Card>
  );
}

function ProgressTimeline({
  route,
  status,
}: {
  route: Route;
  status: RouteKanbanColumn;
}) {
  const sortedWaypoints = useMemo(
    () => [...route.waypoints].sort((left, right) => left.id - right.id),
    [route.waypoints],
  );
  const firstPendingIndex = sortedWaypoints.findIndex((waypoint) => !waypoint.actualArrivalTime);

  return (
    <Card size="lg">
      <SectionTitle as="p" variant="eyebrow">
        Ход доставки
      </SectionTitle>

      <div className="mt-5">
        {sortedWaypoints.map((waypoint, index) => {
          const deliveryOrdinal =
            waypoint.waypointType === 'DELIVERY' || waypoint.waypointType === 'RETURN'
              ? sortedWaypoints
                  .slice(0, index + 1)
                  .filter(
                    (item) =>
                      item.waypointType === 'DELIVERY' || item.waypointType === 'RETURN',
                  ).length
              : 0;
          const title = getWaypointTitle(waypoint, deliveryOrdinal);
          const visited = Boolean(waypoint.actualArrivalTime);
          const isCurrent =
            !visited &&
            (firstPendingIndex === index || (firstPendingIndex === -1 && index === sortedWaypoints.length - 1));
          const muted = !visited && !isCurrent;
          const timeRange = formatWaypointTimeRange(waypoint)?.replace('–', ' – ') ?? null;
          const actualTime = formatClockTime(waypoint.actualArrivalTime);
          const parcels = countWaypointParcels(waypoint);
          const showContact =
            isCurrent &&
            status !== 'waiting' &&
            status !== 'cancelled' &&
            Boolean(waypoint.phone);

          return (
            <div key={waypoint.id} className="relative flex gap-3 pb-6 last:pb-0">
              {index < sortedWaypoints.length - 1 ? (
                <span
                  className={cn(
                    'absolute top-8 bottom-0 left-4 w-0.5 -translate-x-1/2',
                    visited ? 'bg-success' : 'bg-gray-200',
                  )}
                />
              ) : null}

              <div className="relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center">
                {visited ? (
                  <span className="flex size-7 items-center justify-center rounded-full bg-success text-white">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : isCurrent ? (
                  <span className="relative flex size-8 items-center justify-center">
                    <span className="absolute size-8 rounded-full border-2 border-primary/30" />
                    <span className="absolute size-5 rounded-full border-2 border-primary" />
                    <span className="size-2 rounded-full bg-primary" />
                  </span>
                ) : (
                  <span className="flex size-7 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                    <MapPin className="size-3.5" />
                  </span>
                )}
              </div>

              <div className={cn('min-w-0 flex-1', muted && 'opacity-55')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'text-base font-bold',
                        visited ? 'text-gray-400 line-through' : 'text-gray-900',
                      )}
                    >
                      {title}
                    </p>
                    <p
                      className={cn(
                        'mt-0.5 text-sm break-words',
                        visited ? 'text-gray-400' : 'text-gray-600',
                      )}
                    >
                      {waypoint.address || 'Адрес не указан'}
                    </p>

                    {timeRange ? (
                      <span className="mt-2 inline-flex rounded-control bg-gray-100 px-2 py-1 text-2xs font-bold text-gray-600">
                        {timeRange}
                      </span>
                    ) : null}

                    <WaypointComment
                      className="mt-2 rounded-card border border-warning/40 bg-warning-tint px-3 py-2 text-sm leading-5 font-bold break-words text-gray-900"
                      comment={waypoint.comment}
                    />

                    {actualTime ? (
                      <p className="mt-1.5 text-2xs font-bold tracking-label text-success uppercase">
                        Фактически {actualTime}
                      </p>
                    ) : null}

                    {parcels > 0 && !visited ? (
                      <p className="mt-1.5 text-2xs font-bold tracking-label text-gray-500 uppercase">
                        {parcelsUpperLabel(parcels)}
                      </p>
                    ) : null}
                  </div>
                </div>

                {showContact ? (
                  <Button
                    className="mt-3 w-full"
                    href={`tel:${waypoint.phone}`}
                    variant="secondary"
                  >
                    <Phone className="size-4 text-primary" />
                    Связаться
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function PackagesCard({
  route,
  status,
}: {
  route: Route;
  status: RouteKanbanColumn;
}) {
  const deliveryWaypoints = useMemo(() => {
    return [...route.waypoints]
      .sort((left, right) => left.id - right.id)
      .filter((waypoint) => waypoint.waypointType === 'DELIVERY');
  }, [route.waypoints]);

  if (deliveryWaypoints.length === 0) {
    return null;
  }

  return (
    <Card size="lg">
      <SectionTitle as="p" variant="eyebrow">
        Посылки
      </SectionTitle>

      <div className="mt-4 space-y-5">
        {deliveryWaypoints.map((waypoint, index) => {
          const items = waypoint.deliveries.flatMap((entry) => entry.delivery.items);

          return (
            <div key={waypoint.id}>
              <p className="text-sm font-bold text-gray-900">Остановка {index + 1}</p>
              <p className="mt-0.5 text-sm break-words text-gray-500">{waypoint.address}</p>

              <ul className="mt-3 space-y-3">
                {items.length > 0 ? (
                  items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-card bg-gray-100 text-gray-500">
                        <Package className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-bold text-gray-900">{item.title}</p>
                        <p className="text-sm text-gray-500">{formatRoutePrice(item.price)}</p>
                      </div>
                      <Badge className="shrink-0 text-2xs tracking-label uppercase" tone="primary">
                        {MOBILE_STATUS_LABELS[status]}
                      </Badge>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-gray-400">Нет позиций</li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function CostCard({
  footer,
  route,
}: {
  footer?: ReactNode;
  route: Route;
}) {
  const windowPrice = getRouteWindowPriceKopecks(route);
  const basePrice = windowPrice ?? route.paymentAmount;
  const distance = route.paymentComponents?.distance;

  return (
    <Card size="lg">
      <SectionTitle as="p" variant="eyebrow">
        Стоимость
      </SectionTitle>

      <div className="mt-4 space-y-3">
        <PriceRow label="Базовая доставка" value={formatRoutePrice(basePrice)} />

        {distance && distance.outsideExitFee > 0 ? (
          <PriceRow label="Выезд за зону" value={formatRoutePrice(distance.outsideExitFee)} />
        ) : null}
        {distance && distance.outsideKmPrice > 0 ? (
          <PriceRow
            label={`За городом${distance.outsideKm > 0 ? ` (${distance.outsideKm} км)` : ''}`}
            value={formatRoutePrice(distance.outsideKmPrice)}
          />
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <SectionTitle as="p" variant="eyebrow">
          Итого к оплате
        </SectionTitle>
        <span className="text-2xl font-bold text-primary">
          {formatRoutePrice(route.paymentAmount)}
        </span>
      </div>

      {footer}
    </Card>
  );
}

function FullscreenMapModal({
  onClose,
  open,
  route,
}: {
  onClose: () => void;
  open: boolean;
  route: Route;
}) {
  return (
    <Modal
      bodyClassName="flex min-h-0 flex-1 flex-col overflow-hidden !p-0"
      className="h-dvh max-h-dvh border-0"
      mobile="fullscreen"
      onClose={onClose}
      open={open}
      size="lg"
      title={`Карта · ${formatRouteNumber(route.id)}`}
    >
      <RouteMap
        className="h-full min-h-0 w-full flex-1"
        courierId={route.courierId}
        routeToZones={route.routeToZones}
        waypoints={route.waypoints}
      />
    </Modal>
  );
}

export function DeliveryDetailMobile({
  costFooter,
  courierSection,
  dashboardHref,
  leadingCards,
  route,
  showEditAction = true,
  editPolicy = 'customer',
}: DeliveryDetailMobileProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const status = getRouteKanbanColumn(route);
  const canEdit =
    showEditAction &&
    (editPolicy === 'admin' ? canAdminEditRoute(route) : canCustomerEditRoute(route));
  const sortedWaypoints = useMemo(
    () => [...route.waypoints].sort((left, right) => left.id - right.id),
    [route.waypoints],
  );
  const totalStops = sortedWaypoints.length;
  const completedStops = sortedWaypoints.filter((waypoint) => waypoint.actualArrivalTime).length;
  const progressPercent =
    totalStops === 0 ? 0 : Math.round((completedStops / totalStops) * 100);
  const currentStop =
    completedStops >= totalStops && totalStops > 0 ? totalStops : completedStops + 1;
  const intervalLabel = formatRouteInterval(sortedWaypoints);
  const parcels = countParcels(route);

  const onEdit = async () => {
    setEditError(null);
    setIsEditing(true);
    try {
      await startEditRoute(route, dispatch, (path) => router.push(path), {
        allowAssignedCourier: editPolicy === 'admin',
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
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-page">
      <DetailPageHeader backHref={dashboardHref} title={`Доставка ${formatRouteNumber(route.id)}`} />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <div className="mx-auto flex max-w-lg flex-col gap-4 pt-3">
          <StatusSummaryCard
            completedStops={completedStops}
            currentStop={currentStop}
            intervalLabel={intervalLabel}
            parcels={parcels}
            paymentAmount={route.paymentAmount}
            progressPercent={progressPercent}
            status={status}
            totalStops={totalStops}
          />

          {leadingCards}
          {courierSection ?? <DeliveryDetailCourierCard route={route} />}
          <ProgressTimeline route={route} status={status} />
          <PackagesCard route={route} status={status} />
          <CostCard footer={costFooter} route={route} />

          <div className="flex flex-col gap-3 pt-1">
            {canEdit ? (
              <Button
                disabled={isEditing}
                onClick={() => void onEdit()}
                size="lg"
                variant="secondary"
              >
                {isEditing ? 'Открываем…' : 'Изменить'}
              </Button>
            ) : null}

            {editError ? <p className="text-center text-sm text-error">{editError}</p> : null}

            <Button onClick={() => setIsMapOpen(true)} size="lg">
              Открыть карту
            </Button>
          </div>
        </div>
      </div>

      <FullscreenMapModal
        onClose={() => setIsMapOpen(false)}
        open={isMapOpen}
        route={route}
      />
    </div>
  );
}
