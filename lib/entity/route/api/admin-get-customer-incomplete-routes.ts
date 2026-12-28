import { apiClient } from '@/lib/shared/api';

import { buildSearchRoutesParams } from '../lib/build-search-routes-params';
import type { Route, SearchRoutesQuery } from '../model/types';

export async function fetchAdminCustomerIncompleteRoutesRequest(
  customerId: number,
  query: SearchRoutesQuery = {},
): Promise<Route[]> {
  const { data } = await apiClient.get<Route[]>(
    `/routes/all/customers/${customerId}/incomplete`,
    {
      params: buildSearchRoutesParams(query),
    },
  );

  return data;
}
