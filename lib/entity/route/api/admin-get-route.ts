import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function fetchAdminRouteRequest(id: number): Promise<Route> {
  const { data } = await apiClient.get<Route>(`/routes/all/${id}`);
  return data;
}
