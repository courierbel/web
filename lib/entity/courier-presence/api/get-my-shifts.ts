import { apiClient } from '@/lib/shared/api';

import type {
  CourierShiftView,
  ListMyShiftsQuery,
  PaginatedCourierShifts,
} from '../model/types';

export async function getMyShiftsRequest(): Promise<CourierShiftView[]> {
  const { data } = await apiClient.get<CourierShiftView[]>(
    '/courier-presence/me/shifts',
  );
  return data;
}

export async function getMyShiftsPaginatedRequest(
  query: ListMyShiftsQuery = {},
): Promise<PaginatedCourierShifts> {
  const { data } = await apiClient.get<PaginatedCourierShifts>(
    '/courier-presence/me/shifts',
    {
      params: {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
        ...(query.from ? { from: query.from } : {}),
        ...(query.to ? { to: query.to } : {}),
      },
    },
  );
  return data;
}
