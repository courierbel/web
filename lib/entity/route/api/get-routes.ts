import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function fetchRoutesRequest(): Promise<Route[]> {
  const { data } = await apiClient.get<Route[]>('/routes');
  return data;
}
