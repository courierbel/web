import type { CourierShiftStatus, CourierViehicleType } from '@/lib/entity/user';

export type CourierPresenceView = {
  id: number;
  courierId: number;
  shiftStatus: CourierShiftStatus;
  vehicleType: CourierViehicleType;
  lastSeenAt: string | null;
  isOnline: boolean;
};

export type CourierShiftView = {
  id: number;
  courierId: number;
  startAt: string;
  endAt: string | null;
};

export type CourierShiftHistoryItem = CourierShiftView & {
  routesCount: number;
  incomeKopecks: number;
};

export type ListMyShiftsQuery = {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
};

export type PaginatedCourierShifts = {
  currentShift: CourierShiftHistoryItem | null;
  items: CourierShiftHistoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type UpdateShiftStatusBody = {
  shiftStatus: CourierShiftStatus;
};

export type UpdateVehicleTypeBody = {
  vehicleType: CourierViehicleType;
};

export type HeartbeatResponse = {
  message: string;
};
