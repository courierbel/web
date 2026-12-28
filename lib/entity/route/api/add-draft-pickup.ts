import { apiClient } from '@/lib/shared/api';

import type { CreateDraftPickupBody, DraftMutationResponse } from '../model/types';

export async function addDraftPickupRequest(
  routeId: number,
  body: CreateDraftPickupBody,
): Promise<DraftMutationResponse> {
  const { data } = await apiClient.post<DraftMutationResponse>(
    `/routes/draft/${routeId}/pickup`,
    body,
  );
  return data;
}
