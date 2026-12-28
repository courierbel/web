import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function publishDraftRequest(routeId: number): Promise<Route> {
  const { data } = await apiClient.post<Route>(`/routes/draft/${routeId}/publish`);
  return data;
}
