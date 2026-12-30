'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Building2,
  Check,
  MapPin,
  RefreshCw,
  User,
} from 'lucide-react';

import type { Route, Waypoint } from '@/lib/entity/route';
import {
  formatEstimatedTime,
  formatRouteNumber,
  formatRoutePrice,
  formatWaypointTimeRange,
  getRouteCourierLabel,
  getRouteOutsideKm,
  getWaypointItems,
} from '@/lib/entity/route';
import type { RouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import { buildDeliveryDetailHref } from '@/lib/widgets/deliveries-toolbar';

type DeliveryCardProps = {
  column: RouteKanbanColumn;
  route: Route;
  size?: 'default' | 'large';
};

type CardVariant = 'searching' | 'active' | 'completed' | 'cancelled';

function resolveVariant(column: RouteKanbanColumn): CardVariant {
  if (column === 'waiting') {
    return 'searching';
  }

  if (column === 'delivered') {
    return 'completed';
  }

  if (column === 'cancelled') {
    return 'cancelled';
  }

  return 'active';
}

function formatClockTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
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

function parcelsLabel(count: number): string {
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

function formatDistanceKm(route: Route): string | null {
  const km = getRouteOutsideKm(route);

  if (km == null) {
    return null;
  }

  return `${(Math.round(km * 10) / 10).toLocaleString('ru-RU')} км`;
}

function formatItemsLabel(waypoint: Waypoint): string | null {
  if (waypoint.waypointType === 'PICKUP') {
    return null;
  }

  const items = getWaypointItems(waypoint);
  if (items.length === 0) {
    return null;
  }

  return items
    .map((item) => (item.quantity > 1 ? `${item.title} × ${item.quantity}` : item.title))
    .join(', ');
}

function WaypointRow({
  isCurrent,
  isLarge,
  showConnector,
  variant,
  waypoint,
}: {
  isCurrent: boolean;
  isLarge: boolean;
  showConnector: boolean;
  variant: CardVariant;
  waypoint: Waypoint;
}) {
  const visited = Boolean(waypoint.actualArrivalTime);
  const isPickup =
    waypoint.waypointType === 'PICKUP' || waypoint.waypointType === 'RETURN';
  const windowLabel = formatWaypointTimeRange(waypoint);
  const actualClock = formatClockTime(waypoint.actualArrivalTime);
  const timeLabel = actualClock ?? windowLabel;
  const dimmed = visited && variant !== 'completed';
  const highlightTime = !visited && isCurrent && variant === 'active';
  const itemsLabel = formatItemsLabel(waypoint);
  const iconSize = isLarge ? 'size-6' : 'size-5';
  const glyphSize = isLarge ? 'size-3' : 'size-2.5';

  const iconNode = visited ? (
    <span
      className={`flex ${iconSize} items-center justify-center rounded-full bg-success text-white`}
    >
      <Check className={isLarge ? 'size-3.5' : 'size-3'} strokeWidth={3} />
    </span>
  ) : (
    <span
      className={`flex ${iconSize} items-center justify-center rounded-full ${
        isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-500'
      }`}
    >
      {isPickup ? <Building2 className={glyphSize} /> : <MapPin className={glyphSize} />}
    </span>
  );

  return (
    <div className={`flex items-start gap-3 ${dimmed ? 'opacity-60' : ''}`}>
      <div className={`flex shrink-0 flex-col items-center ${isLarge ? 'w-7' : 'w-6'}`}>
        {iconNode}
        {showConnector ? (
          <span
            className={`mt-1 mb-1 w-px flex-1 bg-gray-200 ${isLarge ? 'min-h-[22px]' : 'min-h-[18px]'}`}
          />
        ) : null}
      </div>

      <div className={`min-w-0 flex-1 ${isLarge ? 'pb-4' : 'pb-3.5'}`}>
        <div className="flex items-start justify-between gap-2">
          <p
            className={`min-w-0 flex-1 font-bold ${
              isLarge ? 'text-sm leading-5' : 'text-xs leading-4'
            } ${visited ? 'text-gray-500 line-through' : 'text-gray-900'}`}
          >
            {waypoint.address || 'Адрес не указан'}
          </p>

          {timeLabel ? (
            <span
              className={`shrink-0 rounded-md font-bold ${
                isLarge ? 'px-2 py-1 text-xs' : 'px-1.5 py-0.5 text-2xs'
              } ${
                actualClock
                  ? 'bg-success-tint text-success'
                  : highlightTime
                    ? 'bg-primary-tint text-primary'
                    : 'bg-gray-100 text-gray-700'
              }`}
            >
              {timeLabel}
            </span>
          ) : null}
        </div>

        {itemsLabel ? (
          <p
            className={`mt-1 break-words ${
              isLarge ? 'text-sm leading-5 font-medium' : 'text-xs leading-4'
            } ${visited ? 'text-gray-400' : isLarge ? 'text-gray-600' : 'text-gray-500'}`}
          >
            {itemsLabel}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function DeliveryCard({ column, route, size = 'default' }: DeliveryCardProps) {
  const isLarge = size === 'large';
  const variant = resolveVariant(column);
  const searchParams = useSearchParams();
  const href = useMemo(
    () => buildDeliveryDetailHref(route.id, searchParams),
    [route.id, searchParams],
  );

  const sortedWaypoints = useMemo(
    () => [...route.waypoints].sort((left, right) => left.id - right.id),
    [route.waypoints],
  );
  const firstPendingIndex = sortedWaypoints.findIndex((waypoint) => !waypoint.actualArrivalTime);
  const courierLabel = getRouteCourierLabel(route);
  const parcels = countParcels(route);
  const distanceLabel = formatDistanceKm(route);
  const estimatedLabel = formatEstimatedTime(route.estimatedTime);

  return (
    <article
      className={`overflow-hidden rounded-card-lg border border-gray-200 bg-background transition ${
        variant === 'completed' ? 'opacity-90' : ''
      }`}
    >
      <Link className="block" href={href}>
        <div className={`flex flex-col ${isLarge ? 'gap-3.5 p-4' : 'gap-3 p-4'}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p
                className={`font-bold tracking-widest text-gray-400 uppercase ${
                  isLarge ? 'text-xs' : 'text-2xs'
                }`}
              >
                Маршрут
              </p>
              <h3
                className={`font-bold text-gray-900 ${
                  isLarge ? 'text-lg leading-6' : 'text-base leading-5'
                }`}
              >
                {formatRouteNumber(route.id)}
              </h3>
            </div>

            <p
              className={`shrink-0 font-bold text-gray-900 ${
                isLarge ? 'text-base leading-6' : 'text-sm leading-5'
              }`}
            >
              {formatRoutePrice(route.paymentAmount || 0)}
            </p>
          </div>

          <div>
            {sortedWaypoints.map((waypoint, index) => (
              <WaypointRow
                key={waypoint.id}
                isCurrent={variant === 'active' && index === firstPendingIndex}
                isLarge={isLarge}
                showConnector={index < sortedWaypoints.length - 1}
                variant={variant}
                waypoint={waypoint}
              />
            ))}
          </div>

          {variant === 'searching' ? (
            <div
              className={`flex items-center gap-2.5 rounded-card bg-primary-tint ${isLarge ? 'p-3.5' : 'p-3'}`}
            >
              <RefreshCw
                className={`shrink-0 animate-spin text-primary ${isLarge ? 'size-4' : 'size-3.5'}`}
              />
              <p
                className={`font-bold leading-4 text-primary ${isLarge ? 'text-sm' : 'text-xs'}`}
              >
                Назначаем курьера.
              </p>
            </div>
          ) : null}

          {variant === 'active' ? (
            <div className="flex items-center gap-2.5">
              <div
                className={`flex shrink-0 items-center justify-center rounded-control bg-gray-100 text-gray-500 ${
                  isLarge ? 'size-9' : 'size-8'
                }`}
              >
                <User className={isLarge ? 'size-4' : 'size-3.5'} />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate font-bold text-gray-900 ${
                    isLarge ? 'text-sm leading-5' : 'text-xs leading-4'
                  }`}
                >
                  {courierLabel}
                </p>
                <p
                  className={`font-bold tracking-wide text-gray-400 uppercase ${
                    isLarge ? 'text-2xs' : 'text-2xs'
                  }`}
                >
                  Курьер
                </p>
              </div>
              <p
                className={`shrink-0 font-bold tracking-wide text-gray-400 uppercase ${
                  isLarge ? 'text-2xs' : 'text-2xs'
                }`}
              >
                {parcelsLabel(parcels)}
              </p>
            </div>
          ) : null}

          {variant === 'completed' ? (
            <div
              className={`flex gap-2.5 rounded-card bg-gray-50 ${isLarge ? 'p-3.5' : 'p-3'}`}
            >
              <div className="min-w-0 flex-1">
                <p
                  className={`font-bold text-gray-900 ${
                    isLarge ? 'text-sm leading-5' : 'text-xs leading-4'
                  }`}
                >
                  {distanceLabel ?? '—'}
                </p>
                <p className="font-bold tracking-wide text-gray-400 uppercase text-2xs">
                  Дистанция
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`font-bold text-gray-900 ${
                    isLarge ? 'text-sm leading-5' : 'text-xs leading-4'
                  }`}
                >
                  {estimatedLabel ?? '—'}
                </p>
                <p className="font-bold tracking-wide text-gray-400 uppercase text-2xs">
                  Время
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
