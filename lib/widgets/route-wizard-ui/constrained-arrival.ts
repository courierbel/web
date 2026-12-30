import {
  getMaxExactStartBeforeNext,
  getMinStartAfterWaypoint,
  getWaypointStart,
} from '@/lib/entity/route/lib/waypoint-arrival-order';
import type { Waypoint } from '@/lib/entity/route/model/types';
import {
  buildArrivalEndMinutes,
  buildArrivalStartMinutes,
  buildDateOptions,
  buildFlexibleArrivalEndMinutes,
  filterSlotMinutes,
  resolveInitialDateKey,
  resolveMinutesFromSlots,
  type SelectOption,
} from '@/lib/shared/lib/arrival-window';

export type ConstrainedArrivalBounds = {
  minStartAt?: Date | null;
  maxStartAt?: Date | null;
  maxEndAt?: Date | null;
};

export function getPickupArrivalBounds(
  nextDelivery: Waypoint | null | undefined
): ConstrainedArrivalBounds {
  return {
    maxEndAt: getWaypointStart(nextDelivery),
  };
}

export function getDeliveryArrivalBounds(params: {
  previous: Waypoint | null | undefined;
  next: Waypoint | null | undefined;
  exact: boolean;
}): ConstrainedArrivalBounds {
  const nextStart = getWaypointStart(params.next);

  if (params.exact) {
    const maxExactStart = getMaxExactStartBeforeNext(nextStart);
    return {
      minStartAt: getMinStartAfterWaypoint(params.previous),
      maxStartAt: maxExactStart,
      maxEndAt: maxExactStart,
    };
  }

  return {
    minStartAt: getMinStartAfterWaypoint(params.previous),
    maxEndAt: nextStart,
  };
}

function listPickupEndMinutes(
  dateKey: string,
  startMinutes: number,
  bounds: ConstrainedArrivalBounds
): number[] {
  return filterSlotMinutes(dateKey, buildArrivalEndMinutes(startMinutes), null, bounds.maxEndAt);
}

function listFlexibleEndMinutes(
  dateKey: string,
  startMinutes: number,
  bounds: ConstrainedArrivalBounds
): number[] {
  return filterSlotMinutes(
    dateKey,
    buildFlexibleArrivalEndMinutes(startMinutes),
    null,
    bounds.maxEndAt
  );
}

export function listPickupStartMinutes(
  dateKey: string,
  bounds: ConstrainedArrivalBounds,
  now = new Date()
): number[] {
  return filterSlotMinutes(
    dateKey,
    buildArrivalStartMinutes(dateKey, now),
    bounds.minStartAt,
    bounds.maxStartAt
  ).filter((startMinutes) => listPickupEndMinutes(dateKey, startMinutes, bounds).length > 0);
}

export function listDeliveryStartMinutes(
  dateKey: string,
  bounds: ConstrainedArrivalBounds,
  exact: boolean,
  now = new Date()
): number[] {
  const starts = filterSlotMinutes(
    dateKey,
    buildArrivalStartMinutes(dateKey, now),
    bounds.minStartAt,
    bounds.maxStartAt
  );

  if (exact) {
    return starts;
  }

  return starts.filter(
    (startMinutes) => listFlexibleEndMinutes(dateKey, startMinutes, bounds).length > 0
  );
}

export function listConstrainedPickupEnds(
  dateKey: string,
  startMinutes: number | null,
  bounds: ConstrainedArrivalBounds
): number[] {
  if (startMinutes == null) {
    return [];
  }
  return listPickupEndMinutes(dateKey, startMinutes, bounds);
}

export function listConstrainedDeliveryEnds(
  dateKey: string,
  startMinutes: number | null,
  bounds: ConstrainedArrivalBounds
): number[] {
  if (startMinutes == null) {
    return [];
  }
  return listFlexibleEndMinutes(dateKey, startMinutes, bounds);
}

export function buildConstrainedDateOptions(
  hasSlots: (dateKey: string, now: Date) => boolean,
  now = new Date()
): SelectOption[] {
  return buildDateOptions(now, undefined, hasSlots);
}

export function resolveConstrainedDateKey(
  preferredDateKey: string | null,
  hasSlots: (dateKey: string, now: Date) => boolean,
  now = new Date()
): string {
  const options = buildConstrainedDateOptions(hasSlots, now);
  if (preferredDateKey && options.some((option) => option.value === preferredDateKey)) {
    return preferredDateKey;
  }
  return options[0]?.value ?? resolveInitialDateKey(now, hasSlots);
}

export { resolveMinutesFromSlots };
