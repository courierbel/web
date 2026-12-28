import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function claimRouteRequest(routeId: number): Promise<Route> {
  const { data } = await apiClient.post<Route>(`/routes/${routeId}/claim`);
  return data;
}
