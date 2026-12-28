'use client';

import Link from 'next/link';

import { useAppSelector } from '@/lib/app/store/hooks';
import type { Route, Waypoint } from '@/lib/entity/route';
import {
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  formatWaypointTimeRange,
  getPickupWaypoint,
  getRouteCourierLabel,
  getRouteDeliveryWaypoints,
} from '@/lib/entity/route';
import {
  selectCouriers,
  useEnsureCouriers,
  type PublicUser,
} from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import {
  DataTable,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  EmptyState,
} from '@/lib/shared/ui';

type CustomerDeliveriesTableProps = {
  className?: string;
  routes: Route[];
};

function findCourierUser(
  couriers: PublicUser[],
  courierId: number | null,
): PublicUser | null {
  if (courierId == null) {
    return null;
  }

  return couriers.find((user) => user.courier?.id === courierId) ?? null;
}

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

function CourierCell({ route }: { route: Route }) {
  const couriers = useAppSelector(selectCouriers);
  const courierUser = findCourierUser(couriers?.items ?? [], route.courierId);
  const label = getRouteCourierLabel(route);

  if (!route.courierId) {
    return <span className="text-sm text-gray-400">Не назначен</span>;
  }

  if (courierUser) {
    return (
      <Link
        className="block truncate text-sm font-bold text-gray-900 hover:text-primary"
        href={ROUTES.courier(courierUser.id)}
      >
        {courierUser.courier?.title || label}
      </Link>
    );
  }

  return <p className="truncate text-sm font-bold text-gray-900">{label}</p>;
}

function CustomerDeliveryTableRow({ route }: { route: Route }) {
  const pickupWaypoint = getPickupWaypoint(route);
  const deliveryWaypoints = getRouteDeliveryWaypoints(route);

  return (
    <DataTableRow>
      <DataTableTd className="align-top font-bold text-gray-900">
        <Link className="hover:text-primary" href={ROUTES.delivery(route.id)}>
          {formatRouteNumber(route.id)}
        </Link>
      </DataTableTd>
      <DataTableTd className="max-w-[240px] align-top">
        {pickupWaypoint ? <WaypointCell waypoint={pickupWaypoint} /> : '—'}
      </DataTableTd>
      <DataTableTd className="max-w-[260px] align-top">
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
      <DataTableTd className="min-w-[140px] align-top">
        <CourierCell route={route} />
      </DataTableTd>
      <DataTableTd className="align-top font-bold whitespace-nowrap text-gray-900">
        {formatRoutePrice(route.paymentAmount)}
      </DataTableTd>
    </DataTableRow>
  );
}

export function CustomerDeliveriesTable({
  className,
  routes,
}: CustomerDeliveriesTableProps) {
  useEnsureCouriers();

  if (routes.length === 0) {
    return <EmptyState>Нет доставок</EmptyState>;
  }

  return (
    <DataTable className={className ?? 'h-full min-h-0 overflow-auto'}>
      <DataTableHead>
        <DataTableTh>Заказ</DataTableTh>
        <DataTableTh>Забор</DataTableTh>
        <DataTableTh>Доставки</DataTableTh>
        <DataTableTh>Курьер</DataTableTh>
        <DataTableTh>Сумма</DataTableTh>
      </DataTableHead>
      <tbody>
        {routes.map((route) => (
          <CustomerDeliveryTableRow key={route.id} route={route} />
        ))}
      </tbody>
    </DataTable>
  );
}
