'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

import type { Route } from '@/lib/entity/route';
import {
  formatRouteNumber,
  formatRoutePrice,
  formatShortDateTime,
  getRouteCourierLabel,
  getRouteDeliveryWaypoints,
  RouteStatusBadge,
} from '@/lib/entity/route';
import {
  getPickupWaypoint,
  getRouteKanbanColumn,
} from '@/lib/entity/route/lib/route-kanban-status';
import {
  DataTable,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  EmptyState,
} from '@/lib/shared/ui';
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
    <DataTableRow>
      <DataTableTd className="font-bold text-gray-900">
        <Link className="hover:text-primary" href={href}>
          {formatRouteNumber(route.id)}
        </Link>
      </DataTableTd>
      <DataTableTd>
        <RouteStatusBadge status={status} />
      </DataTableTd>
      <DataTableTd truncate>{pickupWaypoint?.address ?? '—'}</DataTableTd>
      <DataTableTd truncate>{getPrimaryDeliveryAddress(route)}</DataTableTd>
      <DataTableTd className="text-gray-600">{getRouteCourierLabel(route)}</DataTableTd>
      <DataTableTd className="font-bold text-gray-900">
        {formatRoutePrice(route.paymentAmount)}
      </DataTableTd>
      <DataTableTd className="text-gray-500">
        {formatShortDateTime(route.createdAt) ?? '—'}
      </DataTableTd>
    </DataTableRow>
  );
}

export function DeliveriesTable({ className, routes }: DeliveriesTableProps) {
  if (routes.length === 0) {
    return <EmptyState>Нет доставок</EmptyState>;
  }

  return (
    <DataTable className={className}>
      <DataTableHead>
        <DataTableTh>Заказ</DataTableTh>
        <DataTableTh>Статус</DataTableTh>
        <DataTableTh>Забор</DataTableTh>
        <DataTableTh>Доставка</DataTableTh>
        <DataTableTh>Курьер</DataTableTh>
        <DataTableTh>Сумма</DataTableTh>
        <DataTableTh>Создан</DataTableTh>
      </DataTableHead>
      <tbody>
        {routes.map((route) => (
          <DeliveryTableRow key={route.id} route={route} />
        ))}
      </tbody>
    </DataTable>
  );
}
