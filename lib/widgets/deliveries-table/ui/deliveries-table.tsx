'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

import type { Route } from '@/lib/entity/route';
import {
  formatRoutePrice,
  formatShortDateTime,
  getRouteCourierLabel,
  getRouteDeliveryWaypoints,
} from '@/lib/entity/route';
import {
  getPickupWaypoint,
  getRouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';
import {
  ROUTE_STATUS_BADGE_CLASS,
  ROUTE_STATUS_LABELS,
} from '@/lib/entity/route/lib/route-status-labels';
import { buildDeliveryDetailHref } from '@/lib/widgets/deliveries-toolbar';

type DeliveriesTableProps = {
  className?: string;
  routes: Route[];
};

function getPrimaryDeliveryAddress(route: Route): string {
  const deliveryWaypoint = getRouteDeliveryWaypoints(route)[0];

  return deliveryWaypoint?.address ?? '—';
}

function DeliveryTableRow({ route }: { route: Route }) {
  const searchParams = useSearchParams();
  const href = useMemo(
    () => buildDeliveryDetailHref(route.id, searchParams),
    [route.id, searchParams],
  );
  const status = getRouteKanbanColumn(route);
  const pickupWaypoint = getPickupWaypoint(route);

  return (
    <tr className="border-b border-gray-100 transition hover:bg-gray-50/80">
      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
        <Link className="hover:text-blue-600" href={href}>
          #{route.id}
        </Link>
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${ROUTE_STATUS_BADGE_CLASS[status]}`}
        >
          {ROUTE_STATUS_LABELS[status]}
        </span>
      </td>
      <td className="max-w-[220px] truncate px-4 py-3 text-sm text-gray-700">
        {pickupWaypoint?.address ?? '—'}
      </td>
      <td className="max-w-[220px] truncate px-4 py-3 text-sm text-gray-700">
        {getPrimaryDeliveryAddress(route)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">{getRouteCourierLabel(route)}</td>
      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
        {formatRoutePrice(route.paymentAmount)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">
        {formatShortDateTime(route.createdAt) ?? '—'}
      </td>
    </tr>
  );
}

export function DeliveriesTable({
  className = 'h-full min-h-0 overflow-auto rounded-xl border border-gray-200 bg-white shadow-sm',
  routes,
}: DeliveriesTableProps) {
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
              Статус
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Забор
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Доставка
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Курьер
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Сумма
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Создан
            </th>
          </tr>
        </thead>
        <tbody>
          {routes.map((route) => (
            <DeliveryTableRow key={route.id} route={route} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
