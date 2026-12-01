'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Building2, Check, Clock, GripVertical, Hourglass, Truck, User, X } from 'lucide-react';

import type { Route } from '@/lib/entity/route';
import {
  formatRoutePrice,
  formatWaypointTimeRange,
  getRouteCourierLabel,
  getRouteCustomerLabel,
  getWaypointItemTitles,
} from '@/lib/entity/route/lib/format-route';
import type { RouteKanbanColumn } from '@/lib/entity/route/lib/route-kanban-status';
import type { Waypoint } from '@/lib/entity/route';
import { buildDeliveryDetailHref } from '@/lib/widgets/deliveries-toolbar';

type DeliveryCardProps = {
  column: RouteKanbanColumn;
  route: Route;
};

const COLUMN_BADGE: Record<
  RouteKanbanColumn,
  { label: string; className: string; icon: typeof Hourglass }
> = {
  waiting: {
    label: 'Ожидает',
    className: 'bg-amber-50 text-amber-700',
    icon: Hourglass,
  },
  accepted: {
    label: 'Принята',
    className: 'bg-violet-50 text-violet-700',
    icon: Clock,
  },
  in_transit: {
    label: 'В пути',
    className: 'bg-blue-50 text-blue-700',
    icon: Truck,
  },
  delivered: {
    label: 'Готово',
    className: 'bg-emerald-50 text-emerald-700',
    icon: Check,
  },
  cancelled: {
    label: 'Отменено',
    className: 'bg-gray-100 text-gray-600',
    icon: X,
  },
};

function WaypointRow({
  isLast,
  waypoint,
}: {
  isLast: boolean;
  waypoint: Waypoint;
}) {
  const itemsLabel = getWaypointItemTitles(waypoint);
  const timeRange = formatWaypointTimeRange(waypoint);
  const isPickup = waypoint.waypointType === 'PICKUP';

  return (
    <div className="relative flex gap-3 pb-3 last:pb-0">
      <div className="relative flex w-2.5 shrink-0 justify-center self-stretch">
        {!isLast ? (
          <span className="absolute top-[14px] bottom-0 left-1/2 w-px -translate-x-1/2 bg-gray-200" />
        ) : null}
        <span
          className={`relative z-10 mt-1 size-2.5 shrink-0 rounded-full ${
            isPickup ? 'bg-blue-500' : 'bg-violet-500'
          }`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-900">{waypoint.address}</p>
        {timeRange ? (
          <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
            <Clock className="size-3" />
            {timeRange}
          </span>
        ) : null}
        {itemsLabel && !isPickup ? <p className="mt-1.5 text-xs text-gray-400">{itemsLabel}</p> : null}
      </div>
    </div>
  );
}

export function DeliveryCard({ column, route }: DeliveryCardProps) {
  const badge = COLUMN_BADGE[column];
  const BadgeIcon = badge.icon;
  const customerLabel = getRouteCustomerLabel(route);
  const searchParams = useSearchParams();
  const href = useMemo(
    () => buildDeliveryDetailHref(route.id, searchParams),
    [route.id, searchParams],
  );

  return (
    <Link href={href}>
      <article className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900">Доставка #{route.id}</h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${badge.className}`}
            >
              <BadgeIcon className="size-3" />
              {badge.label}
            </span>
          </div>
        </div>
        <GripVertical className="size-4 shrink-0 text-gray-300" />
      </div>

      {customerLabel ? (
        <div className="mb-3 flex items-center gap-1.5">
          <Building2 className="size-3.5 shrink-0 text-blue-500" />
          <span className="truncate text-xs font-medium text-gray-600">{customerLabel}</span>
        </div>
      ) : null}

      <div>
        {route.waypoints.map((waypoint, index) => (
          <WaypointRow
            key={waypoint.id}
            isLast={index === route.waypoints.length - 1}
            waypoint={waypoint}
          />
        ))}
      </div>

      <div className="mt-1 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
            <User className="size-3.5" />
          </div>
          <span className="truncate text-xs text-gray-600">{getRouteCourierLabel(route)}</span>
        </div>
        <span className="shrink-0 text-sm font-semibold text-gray-900">
          {formatRoutePrice(route.paymentAmount)}
        </span>
      </div>
    </article>
    </Link>
  );
}

