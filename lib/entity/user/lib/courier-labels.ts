import type { CourierShiftStatus, CourierViehicleType } from '@/lib/entity/user';

const SHIFT_STATUS_LABELS: Record<CourierShiftStatus, string> = {
  OFFLINE: 'Офлайн',
  ONLINE: 'Онлайн',
  BREAK: 'Перерыв',
};

const VEHICLE_TYPE_LABELS: Record<CourierViehicleType, string> = {
  CAR: 'Авто',
  BIKE: 'Велосипед',
  FOOT: 'Пеший',
};

const SHIFT_STATUS_BADGE_CLASS: Record<CourierShiftStatus, string> = {
  ONLINE: 'bg-emerald-50 text-emerald-700',
  OFFLINE: 'bg-gray-100 text-gray-600',
  BREAK: 'bg-amber-50 text-amber-700',
};

export function getCourierShiftLabel(status: CourierShiftStatus): string {
  return SHIFT_STATUS_LABELS[status];
}

export function getCourierVehicleLabel(vehicleType: CourierViehicleType): string {
  return VEHICLE_TYPE_LABELS[vehicleType];
}

export function getCourierShiftBadgeClass(status: CourierShiftStatus): string {
  return SHIFT_STATUS_BADGE_CLASS[status];
}
