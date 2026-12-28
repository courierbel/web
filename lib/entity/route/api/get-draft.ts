import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function getDraftRequest(routeId: number): Promise<Route> {
  const { data } = await apiClient.get<Route>(`/routes/draft/${routeId}`);
  return data;
}
