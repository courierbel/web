import type { PublicUser } from '@/lib/entity/user';

export type CourierFleetStats = {
  free: number;
  onBreak: number;
  inTransit: number;
};

export function getCourierFleetStats(couriers: PublicUser[]): CourierFleetStats {
  let free = 0;
  let onBreak = 0;
  let inTransit = 0;

  for (const user of couriers) {
    const courier = user.courier;

    if (!courier) {
      continue;
    }

    const shiftStatus = courier.courierPresence.shiftStatus;
    const hasInProgressRoutes = courier.inProgressRouteIds.length > 0;

    if (shiftStatus === 'BREAK') {
      onBreak += 1;
    }

    if (shiftStatus === 'ONLINE' && !hasInProgressRoutes) {
      free += 1;
    }

    if (shiftStatus === 'ONLINE' && hasInProgressRoutes) {
      inTransit += 1;
    }
  }

  return { free, onBreak, inTransit };
}
