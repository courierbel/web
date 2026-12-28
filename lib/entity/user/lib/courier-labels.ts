import type {
  CourierCompensationType,
  CourierShiftStatus,
  CourierViehicleType,
} from '@/lib/entity/user';
import type { BadgeTone } from '@/lib/shared/ui/badge';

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

const COMPENSATION_TYPE_LABELS: Record<CourierCompensationType, string> = {
  PERCENT: 'Процент',
  SALARY: 'Оклад',
};

const SHIFT_STATUS_BADGE_TONE: Record<CourierShiftStatus, BadgeTone> = {
  ONLINE: 'success',
  OFFLINE: 'neutral',
  BREAK: 'warning',
};

const SHIFT_STATUS_BADGE_CLASS: Record<CourierShiftStatus, string> = {
  ONLINE: 'bg-success-tint text-success',
  OFFLINE: 'bg-gray-100 text-gray-600',
  BREAK: 'bg-warning-tint text-warning-strong',
};

const VEHICLE_BADGE_TONE: Record<CourierViehicleType, BadgeTone> = {
  CAR: 'primary',
  BIKE: 'courier-accepted',
  FOOT: 'neutral',
};

const VEHICLE_BADGE_CLASS: Record<CourierViehicleType, string> = {
  CAR: 'bg-primary-tint text-primary',
  BIKE: 'bg-courier-accepted-tint text-courier-accepted',
  FOOT: 'bg-gray-100 text-gray-600',
};

export function getCourierShiftLabel(status: CourierShiftStatus): string {
  return SHIFT_STATUS_LABELS[status];
}

export function getCourierVehicleLabel(vehicleType: CourierViehicleType): string {
  return VEHICLE_TYPE_LABELS[vehicleType];
}

export function getCourierCompensationLabel(
  compensationType: CourierCompensationType | null | undefined,
): string {
  return COMPENSATION_TYPE_LABELS[compensationType ?? 'PERCENT'];
}

export function getCourierShiftBadgeClass(status: CourierShiftStatus): string {
  return SHIFT_STATUS_BADGE_CLASS[status];
}

export function getCourierShiftBadgeTone(status: CourierShiftStatus): BadgeTone {
  return SHIFT_STATUS_BADGE_TONE[status];
}

export function getCourierVehicleBadgeTone(vehicleType: CourierViehicleType): BadgeTone {
  return VEHICLE_BADGE_TONE[vehicleType];
}

export function getCourierVehicleBadgeClass(vehicleType: CourierViehicleType): string {
  return VEHICLE_BADGE_CLASS[vehicleType];
}
