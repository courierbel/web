'use client';

import Link from 'next/link';
import { Navigation, Package, Phone, ShoppingBag } from 'lucide-react';

import type { Route, Waypoint } from '@/lib/entity/route';
import {
  countPackages,
  formatRouteNumber,
  formatWaypointAddressDetails,
  formatWaypointPhone,
  formatWaypointTimeRange,
  getRoutePickupItems,
  getWaypointItems,
  isWaypointOverdue,
} from '@/lib/entity/route';
import { MarkWaypointArrivalButton } from '@/lib/features/mark-waypoint-arrival';
import { WaypointComment } from '@/lib/widgets/waypoint-comment';

const ACTION_CLASS =
  'inline-flex h-cta min-w-0 flex-1 items-center justify-center gap-2 rounded-card border border-gray-200 bg-background px-3 text-base font-bold text-gray-900';

function formatItemsLabel(items: ReturnType<typeof getWaypointItems>): string | null {
  if (items.length === 0) {
    return null;
  }

  return items
    .map((item) => (item.quantity > 1 ? `${item.title} × ${item.quantity}` : item.title))
    .join(', ');
}

function packagesWord(count: number): string {
  if (count === 1) {
    return 'посылку';
  }
  if (count < 5) {
    return 'посылки';
  }
  return 'посылок';
}

function getItemsHeadline(
  type: Waypoint['waypointType'],
  packages: number,
): string {
  if (type === 'PICKUP') {
    return packages > 0
      ? `Забрать ${packages} ${packagesWord(packages)}`
      : 'Требуется забрать';
  }
  if (type === 'RETURN') {
    return 'Вернуть';
  }
  return packages > 0
    ? `Привезти ${packages} ${packagesWord(packages)}`
    : 'Привезти';
}

function getCurrentStepTitle(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'Забрать';
    case 'RETURN':
      return 'Вернуть';
    case 'DELIVERY':
    default:
      return 'Привезти';
  }
}

function getWaypointMapsHref(waypoint: Waypoint): string | null {
  if (!Number.isFinite(waypoint.latitude) || !Number.isFinite(waypoint.longitude)) {
    return null;
  }

  return `https://yandex.ru/maps/?rtext=~${waypoint.latitude},${waypoint.longitude}&rtt=auto`;
}

function waypointItems(route: Route, waypoint: Waypoint) {
  return waypoint.waypointType === 'PICKUP'
    ? getRoutePickupItems(route)
    : getWaypointItems(waypoint);
}

function ItemsSummary({
  itemsLabel,
  type,
  packages,
}: {
  itemsLabel: string;
  type: Waypoint['waypointType'];
  packages: number;
}) {
  const isPickup = type === 'PICKUP' || type === 'RETURN';

  return (
    <div className="mt-3 flex items-start gap-2 rounded-md bg-gray-100 p-4">
      {isPickup ? (
        <Package className="size-[22px] shrink-0 text-primary" />
      ) : (
        <ShoppingBag className="size-[22px] shrink-0 text-primary" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-base leading-6 font-bold text-gray-900">
          {getItemsHeadline(type, packages)}
        </p>
        <p className="mt-1 text-base leading-6 text-gray-600">{itemsLabel}</p>
      </div>
    </div>
  );
}

function TimeWindow({
  overdue,
  window,
}: {
  overdue: boolean;
  window: string;
}) {
  return (
    <p
      className={`mt-3 inline-flex rounded-md px-2.5 py-1.5 text-base font-bold ${
        overdue ? 'bg-error-tint text-error' : 'bg-gray-100 text-gray-800'
      }`}
    >
      {window}
    </p>
  );
}

function MapsAction({ waypoint }: { waypoint: Waypoint }) {
  const mapsHref = getWaypointMapsHref(waypoint);

  if (!mapsHref) {
    return (
      <span className={`${ACTION_CLASS} pointer-events-none opacity-40`}>
        <Navigation className="size-5 shrink-0" />
        Маршрут
      </span>
    );
  }

  return (
    <a
      href={mapsHref}
      target="_blank"
      rel="noreferrer"
      className={ACTION_CLASS}
    >
      <Navigation className="size-5 shrink-0" />
      Маршрут
    </a>
  );
}

function CurrentStepActions({ waypoint }: { waypoint: Waypoint }) {
  const phoneHref = waypoint.phone ? `tel:${waypoint.phone}` : null;

  return (
    <div className="grid grid-cols-2 gap-2">
      {phoneHref ? (
        <a href={phoneHref} className={ACTION_CLASS}>
          <Phone className="size-5 shrink-0" />
          Позвонить
        </a>
      ) : (
        <span className={`${ACTION_CLASS} pointer-events-none opacity-40`}>
          <Phone className="size-5 shrink-0" />
          Позвонить
        </span>
      )}
      <MapsAction waypoint={waypoint} />
    </div>
  );
}

export function CourierCurrentStepCard({
  route,
  routeHref,
  waypoint,
}: {
  route: Route;
  routeHref?: string;
  waypoint: Waypoint;
}) {
  const details = formatWaypointAddressDetails(waypoint);
  const window = formatWaypointTimeRange(waypoint);
  const items = waypointItems(route, waypoint);
  const itemsLabel = formatItemsLabel(items);
  const packages = countPackages(items);
  const phoneLabel = formatWaypointPhone(waypoint.phone);
  const overdue = isWaypointOverdue(waypoint);

  return (
    <section className="rounded-card-lg border border-gray-200 bg-background p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold tracking-wide text-gray-500 uppercase">
          Текущий шаг
        </p>
        {routeHref ? (
          <Link
            href={routeHref}
            className="shrink-0 text-sm font-bold text-primary"
          >
            Маршрут {formatRouteNumber(route.id)}
          </Link>
        ) : null}
      </div>
      <h2 className="mt-1 text-2xl leading-8 font-extrabold text-gray-900">
        {getCurrentStepTitle(waypoint.waypointType)}
      </h2>
      <p className="mt-3 text-xl leading-7 font-bold text-gray-900">
        {waypoint.address || 'Адрес не указан'}
      </p>
      {details ? (
        <p className="mt-1 text-base leading-6 text-gray-700">{details}</p>
      ) : null}
      {window ? <TimeWindow overdue={overdue} window={window} /> : null}
      {itemsLabel ? (
        <ItemsSummary
          itemsLabel={itemsLabel}
          packages={packages}
          type={waypoint.waypointType}
        />
      ) : null}
      <WaypointComment
        className="mt-3 rounded-card bg-gray-50 px-3 py-2.5 text-base leading-6 break-words text-gray-700"
        comment={waypoint.comment}
      />
      {phoneLabel ? (
        <p className="mt-3 text-base font-medium text-gray-700">{phoneLabel}</p>
      ) : null}

      <div className="mt-4">
        <CurrentStepActions waypoint={waypoint} />
      </div>
      <div className="mt-3">
        <MarkWaypointArrivalButton route={route} waypoint={waypoint} />
      </div>
    </section>
  );
}
