import { apiClient } from '@/lib/shared/api';

import type { CreateDraftDeliveryBody, DraftMutationResponse } from '../model/types';

export async function addDraftDeliveryRequest(
  routeId: number,
  body: CreateDraftDeliveryBody,
): Promise<DraftMutationResponse> {
  const { data } = await apiClient.post<DraftMutationResponse>(
    `/routes/draft/${routeId}/delivery`,
    body,
  );
  return data;
}
