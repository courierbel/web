'use client';

import { useMemo } from 'react';
import { Building2, MapPin } from 'lucide-react';

import type { Route, Waypoint } from '@/lib/entity/route';
import { formatShortDateTime, getWaypointItems } from '@/lib/entity/route';

function getWaypointTypeLabel(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'Забор';
    case 'DELIVERY':
      return 'Доставка';
    case 'RETURN':
      return 'Возврат';
    default:
      return 'Точка';
  }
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

function WaypointTypeIcon({
  size,
  type,
}: {
  size: 'sm' | 'md';
  type: Waypoint['waypointType'];
}) {
  const isPickup = type === 'PICKUP' || type === 'RETURN';
  const isMd = size === 'md';

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full ${
        isMd ? 'size-6' : 'size-5'
      } ${isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-500'}`}
    >
      <span className="sr-only">{getWaypointTypeLabel(type)}</span>
      {isPickup ? (
        <Building2 className={isMd ? 'size-3' : 'size-2.5'} />
      ) : (
        <MapPin className={isMd ? 'size-3' : 'size-2.5'} />
      )}
    </span>
  );
}

type DeliveryHistoryWaypointsProps = {
  className?: string;
  route: Route;
  size?: 'sm' | 'md';
};

export function DeliveryHistoryWaypoints({
  className,
  route,
  size = 'sm',
}: DeliveryHistoryWaypointsProps) {
  const waypoints = useMemo(
    () => [...route.waypoints].sort((left, right) => left.id - right.id),
    [route.waypoints],
  );

  const isMd = size === 'md';

  if (waypoints.length === 0) {
    return (
      <span className={isMd ? 'text-lg text-gray-500' : 'text-sm text-gray-400'}>—</span>
    );
  }

  return (
    <ol className={className}>
      {waypoints.map((waypoint, index) => {
        const completedAt = waypoint.actualArrivalTime
          ? formatShortDateTime(waypoint.actualArrivalTime)
          : null;
        const itemsLabel = formatItemsLabel(waypoint);
        const isLast = index === waypoints.length - 1;

        return (
          <li key={waypoint.id} className="flex items-stretch gap-3">
            <div
              className={`flex shrink-0 flex-col items-center ${isMd ? 'w-6' : 'w-5'}`}
            >
              <WaypointTypeIcon size={size} type={waypoint.waypointType} />
              {!isLast ? <span className="mt-1 mb-1 w-px flex-1 bg-gray-200" /> : null}
            </div>

            <div className={`min-w-0 flex-1 ${isLast ? 'pb-0' : isMd ? 'pb-4' : 'pb-3'}`}>
              <div
                className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                  isMd ? 'min-h-6 text-lg' : 'min-h-5 text-sm'
                }`}
              >
                <span className="min-w-0 font-bold break-words text-gray-900">
                  {waypoint.address}
                </span>
                {completedAt ? (
                  <span
                    className={`ml-auto shrink-0 whitespace-nowrap ${
                      isMd ? 'text-base text-gray-600' : 'text-xs text-gray-400'
                    }`}
                  >
                    {completedAt}
                  </span>
                ) : null}
              </div>

              {itemsLabel ? (
                <p
                  className={`mt-1 break-words ${
                    isMd ? 'text-base font-medium text-gray-700' : 'text-sm text-gray-600'
                  }`}
                >
                  {itemsLabel}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
