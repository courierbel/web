import type { PublicUser } from '@/lib/entity/user';
import {
  getCourierShiftBadgeTone,
  getCourierShiftLabel,
  getCourierVehicleBadgeTone,
  getCourierVehicleLabel,
} from '@/lib/entity/user/lib/courier-labels';
import type { BadgeTone } from '@/lib/shared/ui/badge';

export type CourierBadge = {
  label: string;
  tone: BadgeTone;
};

export function getCourierBadges(user: PublicUser | null): CourierBadge[] {
  if (!user?.courier?.courierPresence) {
    return [];
  }

  const { shiftStatus, vehicleType } = user.courier.courierPresence;

  return [
    {
      label: getCourierShiftLabel(shiftStatus),
      tone: getCourierShiftBadgeTone(shiftStatus),
    },
    {
      label: getCourierVehicleLabel(vehicleType),
      tone: getCourierVehicleBadgeTone(vehicleType),
    },
  ];
}

export function getCourierDetailsLabel(user: PublicUser | null): string | null {
  const badges = getCourierBadges(user);

  if (badges.length === 0) {
    return null;
  }

  return badges.map((badge) => badge.label).join(' · ');
}
