import { apiClient } from '@/lib/shared/api';

import type { CourierPresenceView, UpdateShiftStatusBody } from '../model/types';

export async function updateMyShiftStatusRequest(
  body: UpdateShiftStatusBody,
): Promise<CourierPresenceView> {
  const { data } = await apiClient.patch<CourierPresenceView>(
    '/courier-presence/me/status',
    body,
  );
  return data;
}
