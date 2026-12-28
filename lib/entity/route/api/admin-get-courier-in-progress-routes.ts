import { apiClient } from '@/lib/shared/api';

import { buildSearchRoutesParams } from '../lib/build-search-routes-params';
import type { Route, SearchRoutesQuery } from '../model/types';

export async function fetchAdminCourierInProgressRoutesRequest(
  courierId: number,
  query: SearchRoutesQuery = {},
): Promise<Route[]> {
  const { data } = await apiClient.get<Route[]>(
    `/routes/all/couriers/${courierId}/in-progress`,
    {
      params: buildSearchRoutesParams(query),
    },
  );

  return data;
}
