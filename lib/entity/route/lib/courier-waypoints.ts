import type { CourierShiftStatus } from '@/lib/entity/user';

import type { DeliveryItem, Route, Waypoint, WaypointType } from '../model/types';

export type TimelineStop = {
  route: Route;
  waypoint: Waypoint;
};

function arrivalStartMs(waypoint: Waypoint): number {
  return waypoint.arrivalStart
    ? new Date(waypoint.arrivalStart).getTime()
    : Number.POSITIVE_INFINITY;
}

/** Ascending by `arrivalStart`; nulls last. Stable by route id + waypoint id. */
export function sortTimelineStops(stops: TimelineStop[]): TimelineStop[] {
  return stops.slice().sort((a, b) => {
    const aTime = arrivalStartMs(a.waypoint);
    const bTime = arrivalStartMs(b.waypoint);
    if (aTime !== bTime) {
      return aTime - bTime;
    }
    if (a.route.id !== b.route.id) {
      return a.route.id - b.route.id;
    }
    return a.waypoint.id - b.waypoint.id;
  });
}

export function sortWaypointsById(waypoints: Waypoint[]): Waypoint[] {
  return waypoints.slice().sort((left, right) => left.id - right.id);
}

export function sortWaypointsByArrivalStart(waypoints: Waypoint[]): Waypoint[] {
  return waypoints.slice().sort((a, b) => {
    const aTime = arrivalStartMs(a);
    const bTime = arrivalStartMs(b);
    if (aTime !== bTime) {
      return aTime - bTime;
    }
    return a.id - b.id;
  });
}

export function flattenRouteStops(routes: Route[]): TimelineStop[] {
  return sortTimelineStops(
    routes.flatMap((route) =>
      route.waypoints.map((waypoint) => ({
        route,
        waypoint,
      })),
    ),
  );
}

export function getGlobalRemainingStops(routes: Route[]): {
  next: TimelineStop | null;
  upcoming: TimelineStop[];
} {
  const sorted = flattenRouteStops(routes);
  const nextIndex = sorted.findIndex(
    (stop) => stop.waypoint.actualArrivalTime == null,
  );
  const remaining = nextIndex >= 0 ? sorted.slice(nextIndex) : sorted;
  const [next = null, ...upcoming] = remaining;
  return { next, upcoming };
}

export function getWaypointItems(waypoint: Waypoint): DeliveryItem[] {
  return waypoint.deliveries.flatMap((junction) => junction.delivery?.items ?? []);
}

export function getRoutePickupItems(route: Route): DeliveryItem[] {
  return route.waypoints
    .filter((waypoint) => waypoint.waypointType === 'DELIVERY')
    .flatMap(getWaypointItems);
}

export function countPackages(items: DeliveryItem[]): number {
  return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
}

export function isWaypointUrgent(
  waypoint: Waypoint,
  now = Date.now(),
  withinMs = 60 * 60 * 1000,
): boolean {
  if (!waypoint.arrivalEnd || waypoint.actualArrivalTime) {
    return false;
  }

  const endMs = new Date(waypoint.arrivalEnd).getTime();
  if (!Number.isFinite(endMs)) {
    return false;
  }

  return endMs - now <= withinMs && endMs >= now;
}

export function isRouteUrgent(route: Route, now = Date.now()): boolean {
  return route.waypoints.some((waypoint) => isWaypointUrgent(waypoint, now));
}

export function isWaypointOverdue(
  waypoint: Waypoint,
  now = Date.now(),
): boolean {
  if (!waypoint.arrivalEnd || waypoint.actualArrivalTime) {
    return false;
  }

  const endMs = new Date(waypoint.arrivalEnd).getTime();
  if (!Number.isFinite(endMs)) {
    return false;
  }

  return endMs < now;
}

export function isRouteOverdue(route: Route, now = Date.now()): boolean {
  const pending = route.waypoints.filter(
    (waypoint) => waypoint.actualArrivalTime == null,
  );
  if (pending.length === 0) {
    return false;
  }

  const lastPending = pending.reduce((latest, waypoint) =>
    waypoint.id > latest.id ? waypoint : latest,
  );

  return isWaypointOverdue(lastPending, now);
}

export function areAllPickupsDone(route: Route): boolean {
  const pickups = route.waypoints.filter(
    (waypoint) => waypoint.waypointType === 'PICKUP',
  );
  return pickups.every((waypoint) => waypoint.actualArrivalTime != null);
}

export function canMarkWaypoint(input: {
  route: Route;
  waypoint: Waypoint;
  myCourierId: number | null | undefined;
  shiftStatus: CourierShiftStatus | null | undefined;
}): { allowed: boolean; reason: string | null } {
  const { route, waypoint, myCourierId, shiftStatus } = input;
  const isMine = myCourierId != null && route.courierId === myCourierId;

  if (!isMine) {
    return { allowed: false, reason: 'Сначала возьмите заказ' };
  }

  if (shiftStatus !== 'ONLINE') {
    return { allowed: false, reason: 'Выйдите на линию' };
  }

  const type: WaypointType = waypoint.waypointType ?? 'DELIVERY';
  if (type !== 'PICKUP' && !areAllPickupsDone(route)) {
    return { allowed: false, reason: 'Сначала заберите посылку' };
  }

  if (waypoint.actualArrivalTime != null) {
    return { allowed: false, reason: null };
  }

  return { allowed: true, reason: null };
}

export function getCourierWaypointStepLabel(type: WaypointType | null): string {
  switch (type) {
    case 'PICKUP':
      return 'Забор';
    case 'RETURN':
      return 'Возврат';
    case 'DELIVERY':
    default:
      return 'Доставка';
  }
}

export function getCourierWaypointActionLabel(type: WaypointType | null): string {
  switch (type) {
    case 'PICKUP':
      return 'Забрал посылку';
    case 'RETURN':
      return 'Вернул посылку';
    case 'DELIVERY':
    default:
      return 'Вручил посылку';
  }
}

export function getCourierWaypointConfirmTitle(type: WaypointType | null): string {
  switch (type) {
    case 'PICKUP':
      return 'Подтвердить забор?';
    case 'RETURN':
      return 'Подтвердить возврат?';
    case 'DELIVERY':
    default:
      return 'Подтвердить вручение?';
  }
}
