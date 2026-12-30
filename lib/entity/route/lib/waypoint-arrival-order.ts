import type { Waypoint } from '../model/types';

const HOUR_MS = 60 * 60 * 1000;

type WaypointArrival = Pick<Waypoint, 'arrivalStart' | 'arrivalEnd'>;

export function parseWaypointArrival(iso: string | null | undefined): Date | null {
  if (!iso) {
    return null;
  }

  const date = new Date(iso);
  return Number.isFinite(date.getTime()) ? date : null;
}

export function isExactWaypointArrival(waypoint: WaypointArrival | null | undefined): boolean {
  const start = parseWaypointArrival(waypoint?.arrivalStart);
  const end = parseWaypointArrival(waypoint?.arrivalEnd);
  if (!start || !end) {
    return false;
  }
  return start.getTime() === end.getTime();
}

export function getWaypointStart(
  waypoint: Pick<Waypoint, 'arrivalStart'> | null | undefined
): Date | null {
  return parseWaypointArrival(waypoint?.arrivalStart);
}

/**
 * Earliest allowed start of the next waypoint.
 * Interval: not before previous completion (`arrivalEnd`).
 * Exact time: at least one hour after the previous exact time.
 */
export function getMinStartAfterWaypoint(
  previous: WaypointArrival | null | undefined
): Date | null {
  const start = parseWaypointArrival(previous?.arrivalStart);
  if (!start) {
    return null;
  }

  const end = parseWaypointArrival(previous?.arrivalEnd) ?? start;
  if (start.getTime() === end.getTime()) {
    return new Date(start.getTime() + HOUR_MS);
  }

  return end;
}

/** Latest exact start so the next waypoint can begin at least one hour later. */
export function getMaxExactStartBeforeNext(nextStart: Date | null): Date | null {
  if (!nextStart) {
    return null;
  }
  return new Date(nextStart.getTime() - HOUR_MS);
}

/** Базовая цена окна доставки в копейках — как на бэкенде. */
export function getDeliveryWindowPriceKopecks(windowMinutes: number): number {
  if (windowMinutes < 60) {
    return 3000;
  }
  if (windowMinutes < 120) {
    return 2500;
  }
  if (windowMinutes < 180) {
    return 2000;
  }
  return 1500;
}

export function getDeliveryWindowMinutes(startMinutes: number, endMinutes: number): number {
  return Math.max(0, endMinutes - startMinutes);
}
