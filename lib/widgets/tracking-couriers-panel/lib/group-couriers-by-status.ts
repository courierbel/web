import type { PublicUser } from '@/lib/entity/user';

export type TrackingCourierGroupId = 'free' | 'inTransit' | 'onBreak';

export type TrackingCourierGroup = {
  id: TrackingCourierGroupId;
  title: string;
  couriers: PublicUser[];
};

export function groupCouriersByTrackingStatus(
  couriers: PublicUser[],
): TrackingCourierGroup[] {
  const free: PublicUser[] = [];
  const inTransit: PublicUser[] = [];
  const onBreak: PublicUser[] = [];

  for (const user of couriers) {
    const courier = user.courier;

    if (!courier) {
      continue;
    }

    const shiftStatus = courier.courierPresence.shiftStatus;
    const hasInProgressRoutes = courier.inProgressRouteIds.length > 0;

    if (shiftStatus === 'BREAK') {
      onBreak.push(user);
      continue;
    }

    if (shiftStatus === 'ONLINE' && !hasInProgressRoutes) {
      free.push(user);
      continue;
    }

    if (shiftStatus === 'ONLINE' && hasInProgressRoutes) {
      inTransit.push(user);
    }
  }

  return [
    { id: 'free', title: 'Свободны', couriers: free },
    { id: 'inTransit', title: 'В пути', couriers: inTransit },
    { id: 'onBreak', title: 'На перерыве', couriers: onBreak },
  ];
}
