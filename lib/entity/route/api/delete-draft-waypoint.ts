import { apiClient } from '@/lib/shared/api';

import type { DraftMutationResponse } from '../model/types';

export async function deleteDraftWaypointRequest(
  routeId: number,
  waypointId: number,
): Promise<DraftMutationResponse> {
  const { data } = await apiClient.delete<DraftMutationResponse>(
    `/routes/draft/${routeId}/waypoints/${waypointId}`,
  );
  return data;
}
