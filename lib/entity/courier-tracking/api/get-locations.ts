import { apiClient } from '@/lib/shared/api';

import type { CourierLocationPoint, FetchLocationsParams } from '../model/types';

export async function fetchCourierLocationsRequest(
  params: FetchLocationsParams = {},
): Promise<CourierLocationPoint[]> {
  const { data } = await apiClient.get<CourierLocationPoint[]>(
    '/courier-tracking/locations',
    {
      params: params.courierIds?.length
        ? { courierIds: params.courierIds.join(',') }
        : undefined,
    },
  );

  return data;
}
