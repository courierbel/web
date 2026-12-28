import { apiClient } from '@/lib/shared/api';

import type { DraftMutationResponse, UpdateDraftWaypointItemsBody } from '../model/types';

export async function updateDraftWaypointItemsRequest(
  routeId: number,
  waypointId: number,
  body: UpdateDraftWaypointItemsBody,
): Promise<DraftMutationResponse> {
  const { data } = await apiClient.patch<DraftMutationResponse>(
    `/routes/draft/${routeId}/waypoints/${waypointId}/items`,
    body,
  );
  return data;
}
