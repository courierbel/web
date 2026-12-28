import { apiClient } from '@/lib/shared/api';

import type { DraftMutationResponse, UpdateDraftWaypointBody } from '../model/types';

export async function updateDraftWaypointRequest(
  routeId: number,
  waypointId: number,
  body: UpdateDraftWaypointBody,
): Promise<DraftMutationResponse> {
  const { data } = await apiClient.patch<DraftMutationResponse>(
    `/routes/draft/${routeId}/waypoints/${waypointId}`,
    body,
  );
  return data;
}
