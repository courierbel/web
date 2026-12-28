import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export type AssignCourierBody = {
  courierId: number;
};

export async function assignCourierRequest(
  routeId: number,
  body: AssignCourierBody,
): Promise<Route> {
  const { data } = await apiClient.patch<Route>(`/routes/${routeId}/courier`, body);
  return data;
}
