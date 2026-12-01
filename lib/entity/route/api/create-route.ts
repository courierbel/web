import { apiClient } from '@/lib/shared/api';

import type { CreateRouteRequest, Route } from '../model/types';

export async function createRouteRequest(body: CreateRouteRequest): Promise<Route> {
  const { data } = await apiClient.post<Route>('/routes', body);
  return data;
}
