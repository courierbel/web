'use client';

import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { Building2, Check, MapPin } from 'lucide-react';

import type { Route, Waypoint } from '@/lib/entity/route';
import {
  formatRouteNumber,
  formatRoutePrice,
  formatWaypointTimeRange,
  getCourierRewardKopecks,
  getRouteOutsideKm,
  getWaypointItems,
  isRouteOverdue,
  isRouteUrgent,
  RouteStatusBadge,
  sortWaypointsById,
} from '@/lib/entity/route';
import {
  getRouteKanbanColumn,
  type RouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';
import { ROUTES } from '@/lib/shared/config/routes';
import { Badge } from '@/lib/shared/ui/badge';

type CourierOrderCardProps = {
  route: Route;
  action?: ReactNode;
  href?: string;
  variant?: 'full' | 'compact';
  showPrice?: boolean;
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
  showConnector,
  variant,
  waypoint,
}: {
  isCurrent: boolean;
  showConnector: boolean;
  variant: CardVariant;
  waypoint: Waypoint;
}) {
  const visited = Boolean(waypoint.actualArrivalTime);
  const isPickup = waypoint.waypointType === 'PICKUP';
  const windowLabel = formatWaypointTimeRange(waypoint);
  const actualClock = formatClockTime(waypoint.actualArrivalTime);
  const timeLabel = actualClock ?? windowLabel;
  const dimmed = visited && variant !== 'completed';
  const highlightTime = !visited && isCurrent && variant === 'active';
  const itemsLabel = formatItemsLabel(waypoint);

  let iconNode: ReactNode;

  if (visited) {
    iconNode = (
      <span className="flex size-6 items-center justify-center rounded-full bg-success text-white">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    );
  } else if (variant === 'searching') {
    iconNode = (
      <span
        className={`flex size-6 items-center justify-center rounded-full ${
          isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-500'
        }`}
      >
        {isPickup ? <Building2 className="size-3" /> : <MapPin className="size-3" />}
      </span>
    );
  } else if (isCurrent) {
    iconNode = (
      <span className="flex size-6 items-center justify-center rounded-full border-2 border-primary bg-background text-primary">
        <MapPin className="size-3" />
      </span>
    );
  } else {
    iconNode = (
      <span className="flex size-6 items-center justify-center rounded-full border-2 border-gray-200 bg-background text-gray-400">
        {isPickup ? <Building2 className="size-3" /> : <MapPin className="size-3" />}
      </span>
    );
  }

  return (
    <div className={`flex items-start gap-3 ${dimmed ? 'opacity-60' : ''}`}>
      <div className="flex w-7 shrink-0 flex-col items-center">
        {iconNode}
        {showConnector ? (
          <span className="mt-1 mb-1 min-h-[22px] w-px flex-1 bg-gray-200" />
        ) : null}
      </div>

      <div className="min-w-0 flex-1 pb-4">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`min-w-0 flex-1 text-sm leading-5 font-bold ${
              visited ? 'text-gray-500 line-through' : 'text-gray-900'
            }`}
          >
            {waypoint.address || 'Адрес не указан'}
          </p>

          {timeLabel ? (
            <span
              className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold ${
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
          <p className="mt-1 text-sm leading-5 font-medium text-gray-600">{itemsLabel}</p>
        ) : null}
      </div>
    </div>
  );
}

function KanbanWaypointRow({
  showConnector,
  waypoint,
}: {
  showConnector: boolean;
  waypoint: Waypoint;
}) {
  const isPickup =
    waypoint.waypointType === 'PICKUP' || waypoint.waypointType === 'RETURN';
  const timeLabel = formatWaypointTimeRange(waypoint);
  const itemsLabel = formatItemsLabel(waypoint);

  return (
    <div className="flex items-start gap-3">
      <div className="flex w-7 shrink-0 flex-col items-center">
        <span
          className={`flex size-6 items-center justify-center rounded-full ${
            isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {isPickup ? <Building2 className="size-3" /> : <MapPin className="size-3" />}
        </span>
        {showConnector ? (
          <span className="mt-1 mb-1 min-h-[22px] w-px flex-1 bg-gray-200" />
        ) : null}
      </div>

      <div className="min-w-0 flex-1 pb-4">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 flex-1 text-sm leading-5 font-bold text-gray-900">
            {waypoint.address || 'Адрес не указан'}
          </p>
          {timeLabel ? (
            <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-xs font-bold text-gray-700">
              {timeLabel}
            </span>
          ) : null}
        </div>
        {itemsLabel ? (
          <p className="mt-1 break-words text-sm leading-5 font-medium text-gray-600">
            {itemsLabel}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function CompactCourierOrderCard({
  action,
  href,
  route,
  showPrice,
}: {
  action?: ReactNode;
  href: string;
  route: Route;
  showPrice?: boolean;
}) {
  const sortedWaypoints = sortWaypointsById(route.waypoints);
  const urgent = isRouteUrgent(route);
  const overdue = isRouteOverdue(route);
  const outsideKm = getRouteOutsideKm(route);

  return (
    <article className="overflow-hidden rounded-card-lg border border-gray-200 bg-background transition">
      <Link className="block" href={href}>
        <div className="flex flex-col gap-3.5 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">
                Маршрут
              </p>
              <h3 className="text-lg leading-6 font-bold text-gray-900">
                {formatRouteNumber(route.id)}
              </h3>
            </div>
            {showPrice ? (
              <p className="shrink-0 text-xl leading-7 font-extrabold text-gray-900">
                {formatRoutePrice(getCourierRewardKopecks(route))}
              </p>
            ) : (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                {overdue ? <Badge tone="error">Просрочено</Badge> : null}
                {urgent && !overdue ? <Badge tone="warning">Срочно</Badge> : null}
                {outsideKm != null ? (
                  <Badge tone="neutral">За МКАД {outsideKm} км</Badge>
                ) : null}
              </div>
            )}
          </div>

          <div>
            {sortedWaypoints.map((waypoint, index) => (
              <KanbanWaypointRow
                key={waypoint.id}
                showConnector={index < sortedWaypoints.length - 1}
                waypoint={waypoint}
              />
            ))}
          </div>
        </div>
      </Link>

      {action ? <div className="border-t border-gray-200">{action}</div> : null}
    </article>
  );
}

export function CourierOrderCard({
  route,
  action,
  href = ROUTES.delivery(route.id),
  variant: cardVariant = 'full',
  showPrice = false,
}: CourierOrderCardProps) {
  const column = getRouteKanbanColumn(route);
  const variant = resolveVariant(column);
  const urgent = isRouteUrgent(route);
  const outsideKm = getRouteOutsideKm(route);

  const sortedWaypoints = useMemo(
    () => [...route.waypoints].sort((left, right) => left.id - right.id),
    [route.waypoints],
  );
  const firstPendingIndex = sortedWaypoints.findIndex(
    (waypoint) => !waypoint.actualArrivalTime,
  );

  if (cardVariant === 'compact') {
    return (
      <CompactCourierOrderCard
        action={action}
        href={href}
        route={route}
        showPrice={showPrice}
      />
    );
  }

  return (
    <article
      className={`overflow-hidden rounded-card-lg border border-gray-200 bg-background transition ${
        variant === 'completed' ? 'opacity-90' : ''
      }`}
    >
      <Link className="block" href={href}>
        <div className="flex flex-col gap-3.5 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">
                Маршрут
              </p>
              <h3 className="text-lg leading-6 font-bold text-gray-900">
                {formatRouteNumber(route.id)}
              </h3>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              {column !== 'waiting' ? (
                <RouteStatusBadge className="px-2.5 py-1.5" status={column} />
              ) : null}
              {urgent ? <Badge tone="warning">Срочно</Badge> : null}
              {outsideKm != null ? (
                <Badge tone="neutral">За МКАД {outsideKm} км</Badge>
              ) : null}
            </div>
          </div>

          <div>
            {sortedWaypoints.map((waypoint, index) => (
              <WaypointRow
                key={waypoint.id}
                isCurrent={variant === 'active' && index === firstPendingIndex}
                showConnector={index < sortedWaypoints.length - 1}
                variant={variant}
                waypoint={waypoint}
              />
            ))}
          </div>

          {!action ? (
            <div className="text-right">
              <p className="text-base leading-5 font-bold text-gray-900">
                {formatRoutePrice(getCourierRewardKopecks(route))}
              </p>
              <p className="text-2xs font-bold tracking-wide text-gray-400 uppercase">
                Вознаграждение
              </p>
            </div>
          ) : null}
        </div>
      </Link>

      {action ? (
        <div className="border-t border-gray-200 p-3">{action}</div>
      ) : null}
    </article>
  );
}
