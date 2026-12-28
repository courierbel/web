import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function fetchCourierRouteRequest(routeId: number): Promise<Route> {
  const { data } = await apiClient.get<Route>(`/routes/courier/${routeId}`);
  return data;
}
