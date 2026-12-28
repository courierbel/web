'use client';

import Link from 'next/link';

import type { Route, Waypoint } from '@/lib/entity/route';
import {
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  getCourierRewardKopecks,
  formatWaypointTimeRange,
  getPickupWaypoint,
  getRouteDeliveryWaypoints,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import {
  DataTable,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  EmptyState,
} from '@/lib/shared/ui';

type CourierDeliveriesTableProps = {
  className?: string;
  routes: Route[];
};

function formatActualArrival(waypoint: Waypoint): string | null {
  if (!waypoint.actualArrivalTime) {
    return null;
  }

  return formatShortDateTime(waypoint.actualArrivalTime);
}

function isWaypointVisited(waypoint: Waypoint): boolean {
  return Boolean(waypoint.actualArrivalTime);
}

function WaypointTiming({ waypoint }: { waypoint: Waypoint }) {
  const timeWindow = formatWaypointTimeRange(waypoint);
  const actualArrival = formatActualArrival(waypoint);
  const visited = isWaypointVisited(waypoint);

  if (!timeWindow && !actualArrival) {
    return null;
  }

  return (
    <div className={`mt-1 space-y-0.5 text-xs ${visited ? 'text-success' : 'text-gray-500'}`}>
      {timeWindow ? <p>Окно: {timeWindow}</p> : null}
      {actualArrival ? <p>Прибытие: {actualArrival}</p> : null}
    </div>
  );
}

function WaypointCell({ waypoint }: { waypoint: Waypoint }) {
  const visited = isWaypointVisited(waypoint);

  return (
    <div className={visited ? 'text-success' : undefined}>
      <p className={`flex items-start gap-1.5 ${visited ? 'font-bold' : ''}`}>
        {visited ? (
          <span aria-hidden className="mt-0.5 shrink-0 text-success" title="Прибыл">
            ✓
          </span>
        ) : null}
        <span className="truncate">{waypoint.address}</span>
      </p>
      <WaypointTiming waypoint={waypoint} />
    </div>
  );
}

function CourierDeliveryTableRow({ route }: { route: Route }) {
  const pickupWaypoint = getPickupWaypoint(route);
  const deliveryWaypoints = getRouteDeliveryWaypoints(route);

  return (
    <DataTableRow>
      <DataTableTd className="align-top font-bold text-gray-900">
        <Link className="hover:text-primary" href={ROUTES.delivery(route.id)}>
          {formatRouteNumber(route.id)}
        </Link>
      </DataTableTd>
      <DataTableTd className="max-w-[260px] align-top">
        {pickupWaypoint ? <WaypointCell waypoint={pickupWaypoint} /> : '—'}
      </DataTableTd>
      <DataTableTd className="max-w-[280px] align-top">
        {deliveryWaypoints.length > 0 ? (
          <ul className="space-y-3">
            {deliveryWaypoints.map((waypoint) => (
              <li key={waypoint.id}>
                <WaypointCell waypoint={waypoint} />
              </li>
            ))}
          </ul>
        ) : (
          '—'
        )}
      </DataTableTd>
      <DataTableTd className="align-top font-bold whitespace-nowrap text-gray-900">
        {formatRoutePrice(getCourierRewardKopecks(route))}
      </DataTableTd>
    </DataTableRow>
  );
}

export function CourierDeliveriesTable({
  className,
  routes,
}: CourierDeliveriesTableProps) {
  if (routes.length === 0) {
    return <EmptyState>Нет доставок</EmptyState>;
  }

  return (
    <DataTable className={className ?? 'h-full min-h-0 overflow-auto'}>
      <DataTableHead>
        <DataTableTh>Заказ</DataTableTh>
        <DataTableTh>Забор</DataTableTh>
        <DataTableTh>Доставки</DataTableTh>
        <DataTableTh>Вознаграждение</DataTableTh>
      </DataTableHead>
      <tbody>
        {routes.map((route) => (
          <CourierDeliveryTableRow key={route.id} route={route} />
        ))}
      </tbody>
    </DataTable>
  );
}
