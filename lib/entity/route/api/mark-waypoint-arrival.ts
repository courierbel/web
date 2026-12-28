import { apiClient } from '@/lib/shared/api';

import type { Route } from '../model/types';

export async function markWaypointArrivalRequest(
  routeId: number,
  waypointId: number,
): Promise<Route> {
  const { data } = await apiClient.post<Route>(
    `/routes/${routeId}/waypoints/${waypointId}/arrival`,
  );
  return data;
}
