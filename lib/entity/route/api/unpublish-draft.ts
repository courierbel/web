import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function unpublishDraftRequest(routeId: number): Promise<Route> {
  const { data } = await apiClient.post<Route>(`/routes/draft/${routeId}/unpublish`);
  return data;
}
