import type { CourierShiftStatus, CourierViehicleType, PublicUser } from '@/lib/entity/user';
import { getCourierShiftLabel } from '@/lib/entity/user/lib/courier-labels';

export type CourierBadge = {
  label: string;
  className: string;
};

const SHIFT_BADGE_CLASS: Record<CourierShiftStatus, string> = {
  ONLINE: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  OFFLINE: 'bg-gray-100 text-gray-600 ring-gray-200',
  BREAK: 'bg-amber-50 text-amber-700 ring-amber-100',
};

const VEHICLE_LABELS: Record<CourierViehicleType, string> = {
  CAR: 'Авто',
  BIKE: 'Велосипед',
  FOOT: 'Пеший',
};

const VEHICLE_BADGE_CLASS: Record<CourierViehicleType, string> = {
  CAR: 'bg-blue-50 text-blue-700 ring-blue-100',
  BIKE: 'bg-violet-50 text-violet-700 ring-violet-100',
  FOOT: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function getCourierBadges(user: PublicUser | null): CourierBadge[] {
  if (!user?.courier?.courierPresence) {
    return [];
  }

  const { shiftStatus, vehicleType } = user.courier.courierPresence;

  return [
    {
      label: getCourierShiftLabel(shiftStatus),
      className: SHIFT_BADGE_CLASS[shiftStatus],
    },
    {
      label: VEHICLE_LABELS[vehicleType],
      className: VEHICLE_BADGE_CLASS[vehicleType],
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
