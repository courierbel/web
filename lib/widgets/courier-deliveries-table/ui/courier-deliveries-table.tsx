'use client';

import Link from 'next/link';

import type { Route, Waypoint } from '@/lib/entity/route';
import {
  formatRoutePrice,
  formatShortDateTime,
  formatWaypointTimeRange,
  getPickupWaypoint,
  getRouteDeliveryWaypoints,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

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
    <div
      className={`mt-1 space-y-0.5 text-xs ${visited ? 'text-green-700' : 'text-gray-500'}`}
    >
      {timeWindow ? <p>Окно: {timeWindow}</p> : null}
      {actualArrival ? <p>Прибытие: {actualArrival}</p> : null}
    </div>
  );
}

function WaypointCell({ waypoint }: { waypoint: Waypoint }) {
  const visited = isWaypointVisited(waypoint);

  return (
    <div className={visited ? 'text-green-700' : undefined}>
      <p className={`flex items-start gap-1.5 ${visited ? 'font-medium' : ''}`}>
        {visited ? (
          <span aria-hidden className="mt-0.5 shrink-0 text-green-700" title="Прибыл">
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
    <tr className="border-b border-gray-100 transition hover:bg-gray-50/80">
      <td className="px-4 py-3 align-top text-sm font-semibold text-gray-900">
        <Link className="hover:text-blue-600" href={ROUTES.delivery(route.id)}>
          #{route.id}
        </Link>
      </td>
      <td className="max-w-[260px] px-4 py-3 align-top text-sm text-gray-700">
        {pickupWaypoint ? <WaypointCell waypoint={pickupWaypoint} /> : '—'}
      </td>
      <td className="max-w-[280px] px-4 py-3 align-top text-sm text-gray-700">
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
      </td>
      <td className="px-4 py-3 align-top text-sm font-semibold whitespace-nowrap text-gray-900">
        {formatRoutePrice(route.paymentAmount)}
      </td>
    </tr>
  );
}

export function CourierDeliveriesTable({
  className = 'overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm',
  routes,
}: CourierDeliveriesTableProps) {
  if (routes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/80 px-4 py-10 text-center text-sm text-gray-400">
        Нет доставок
      </div>
    );
  }

  return (
    <div className={className}>
      <table className="min-w-full text-left">
        <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Заказ
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Забор
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Доставки
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Сумма
            </th>
          </tr>
        </thead>
        <tbody>
          {routes.map((route) => (
            <CourierDeliveryTableRow key={route.id} route={route} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
