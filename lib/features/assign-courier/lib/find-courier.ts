import type { PublicUser } from '@/lib/entity/user';

export function findCourierById(
  couriers: PublicUser[],
  courierId: number | null,
): PublicUser | null {
  if (courierId == null) {
    return null;
  }

  return (
    couriers.find(
      (user) => user.courier?.id === courierId || user.id === courierId,
    ) ?? null
  );
}

export function getCourierDisplayName(user: PublicUser | null): string | null {
  if (!user) {
    return null;
  }

  return user.courier?.title || user.phone || null;
}
