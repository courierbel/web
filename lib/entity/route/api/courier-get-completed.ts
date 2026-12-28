import { apiClient } from '@/lib/shared/api';

import { buildSearchRoutesParams } from '../lib/build-search-routes-params';
import type { PaginatedRoutes, Route, SearchRoutesQuery } from '../model/types';

export async function fetchCourierCompletedRoutesRequest(
  query: SearchRoutesQuery = {},
): Promise<Route[]> {
  const { data } = await apiClient.get<PaginatedRoutes>('/routes/completed', {
    params: buildSearchRoutesParams({
      page: query.page ?? 1,
      limit: query.limit ?? 100,
      ...query,
    }),
  });
  return data.items;
}

export async function fetchCourierCompletedRoutesPaginatedRequest(
  query: SearchRoutesQuery = {},
): Promise<PaginatedRoutes> {
  const { data } = await apiClient.get<PaginatedRoutes>('/routes/completed', {
    params: buildSearchRoutesParams({
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...query,
    }),
  });
  return data;
}
