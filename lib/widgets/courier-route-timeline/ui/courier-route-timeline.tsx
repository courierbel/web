'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';

import {
  countPackages,
  formatArrivalWindowShort,
  formatWaypointAddressDetails,
  getGlobalRemainingStops,
  getRoutePickupItems,
  getWaypointItems,
  type DeliveryItem,
  type Route,
  type TimelineStop,
  type Waypoint,
  type WaypointType,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { cn } from '@/lib/shared/lib/cn';
import { EmptyState } from '@/lib/shared/ui/state';
import { CourierCurrentStepCard } from '@/lib/widgets/courier-current-step';
import { WaypointComment } from '@/lib/widgets/waypoint-comment';

type CourierRouteTimelineProps = {
  routes: Route[];
};

const TYPE_LABEL: Record<WaypointType, string> = {
  PICKUP: 'Забрать',
  DELIVERY: 'Привезти',
  RETURN: 'Вернуть',
};

function waypointTypeLabel(type: WaypointType | null): string {
  return type ? TYPE_LABEL[type] : 'Точка';
}

function itemsSummary(items: DeliveryItem[]): string {
  if (items.length === 0) {
    return 'Состав не указан';
  }
  return items
    .map((item) => {
      const qty = item.quantity > 1 ? ` ×${item.quantity}` : '';
      return `${item.title.trim()}${qty}`;
    })
    .filter(Boolean)
    .join(', ');
}

function resolveItems(stop: TimelineStop): { headline: string; detail: string } {
  const { route, waypoint } = stop;

  if (waypoint.waypointType === 'PICKUP') {
    const items = getRoutePickupItems(route);
    const packages = countPackages(items);
    return {
      headline:
        packages > 0
          ? `Забрать ${packages} посыл${packages === 1 ? 'ку' : packages < 5 ? 'ки' : 'ок'}`
          : 'Требуется забрать',
      detail: itemsSummary(items),
    };
  }

  const items = getWaypointItems(waypoint);
  const packages = countPackages(items);
  return {
    headline:
      waypoint.waypointType === 'RETURN'
        ? 'Вернуть'
        : packages > 0
          ? `Привезти ${packages} посыл${packages === 1 ? 'ку' : packages < 5 ? 'ки' : 'ок'}`
          : 'Привезти',
    detail: itemsSummary(items),
  };
}

function stopKey(stop: TimelineStop): string {
  return `${stop.route.id}-${stop.waypoint.id}`;
}

function arrivalTime(waypoint: Waypoint): string | null {
  return formatArrivalWindowShort(waypoint.arrivalStart, waypoint.arrivalEnd);
}

function CallButton({ phone }: { phone: string | null | undefined }) {
  const href = phone ? `tel:${phone}` : undefined;
  const disabled = href == null;
  const className = cn(
    'inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-900 transition',
    disabled ? 'pointer-events-none opacity-40' : 'hover:bg-gray-200 active:opacity-75',
  );
  const icon = <Phone className="size-4" />;

  if (disabled) {
    return (
      <button type="button" aria-label="Позвонить" disabled className={className}>
        {icon}
      </button>
    );
  }

  return (
    <a href={href} aria-label="Позвонить" className={className}>
      {icon}
    </a>
  );
}

export function CourierRouteTimeline({ routes }: CourierRouteTimelineProps) {
  const { next, upcoming } = getGlobalRemainingStops(routes);

  if (!next) {
    return <EmptyState>Нет точек в работе</EmptyState>;
  }

  return (
    <div className="flex flex-col gap-4">
      <CourierCurrentStepCard
        route={next.route}
        routeHref={ROUTES.delivery(next.route.id)}
        waypoint={next.waypoint}
      />

      {upcoming.length > 0 ? (
        <div className="flex flex-col gap-2">
          {upcoming.map((stop, index) => {
            const stopNumber = index + 2;
            const isLast = index === upcoming.length - 1;
            const items = resolveItems(stop);
            const time = arrivalTime(stop.waypoint);
            const building = formatWaypointAddressDetails(stop.waypoint);

            return (
              <div key={stopKey(stop)} className="flex items-stretch gap-2">
                <div className="relative flex w-7 shrink-0 justify-center">
                  {!isLast ? (
                    <span className="absolute top-7 bottom-[-8px] w-0.5 bg-gray-200" />
                  ) : null}
                  <span className="relative z-10 flex size-7 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-xs leading-[14px] font-extrabold text-gray-500">
                    {stopNumber}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-card border border-gray-200 bg-background p-4">
                  <Link
                    href={ROUTES.delivery(stop.route.id)}
                    className="flex min-w-0 flex-col gap-2 transition active:opacity-95"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-2xs leading-[14px] font-extrabold tracking-[0.5px] text-gray-500 uppercase">
                        {waypointTypeLabel(stop.waypoint.waypointType)} · маршрут #{stop.route.id}
                      </p>
                      {time ? (
                        <p className="shrink-0 text-[13px] leading-[18px] font-semibold text-gray-500">
                          ~{time}
                        </p>
                      ) : null}
                    </div>

                    <p className="line-clamp-2 text-base leading-5 font-bold text-gray-900">
                      {stop.waypoint.address || 'Адрес не указан'}
                    </p>
                    <p className="line-clamp-2 text-sm leading-5 text-gray-500">
                      {items.headline}
                      {items.detail !== 'Состав не указан' ? ` · ${items.detail}` : ''}
                    </p>
                    <WaypointComment comment={stop.waypoint.comment} />
                  </Link>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-[13px] leading-[18px] text-gray-500">
                      {building || ' '}
                    </p>
                    <CallButton phone={stop.waypoint.phone} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
