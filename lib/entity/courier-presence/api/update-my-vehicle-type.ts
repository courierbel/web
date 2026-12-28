import { apiClient } from '@/lib/shared/api';

import type { CourierPresenceView, UpdateVehicleTypeBody } from '../model/types';

export async function updateMyVehicleTypeRequest(
  body: UpdateVehicleTypeBody,
): Promise<CourierPresenceView> {
  const { data } = await apiClient.patch<CourierPresenceView>(
    '/courier-presence/me/vehicle-type',
    body,
  );
  return data;
}
