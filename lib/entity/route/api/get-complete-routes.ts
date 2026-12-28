import { apiClient } from '@/lib/shared/api';

import { buildSearchRoutesParams } from '../lib/build-search-routes-params';
import type { ListCompleteRoutesParams, PaginatedRoutes } from '../model/types';

function toCompleteRoutesParams(query: ListCompleteRoutesParams = {}) {
  const params = buildSearchRoutesParams(query);

  if (query.customerId != null) {
    params.customerId = query.customerId;
  }

  if (query.courierId != null) {
    params.courierId = query.courierId;
  }

  return params;
}

export async function fetchCompleteRoutesRequest(
  query: ListCompleteRoutesParams = {},
): Promise<PaginatedRoutes> {
  const { data } = await apiClient.get<PaginatedRoutes>('/routes/complete', {
    params: toCompleteRoutesParams(query),
  });

  return data;
}

export async function fetchAllCompleteRoutesRequest(
  query: ListCompleteRoutesParams = {},
): Promise<PaginatedRoutes> {
  const { data } = await apiClient.get<PaginatedRoutes>('/routes/all/complete', {
    params: toCompleteRoutesParams(query),
  });

  return data;
}
