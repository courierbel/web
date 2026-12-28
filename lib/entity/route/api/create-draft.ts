import { apiClient } from '@/lib/shared/api';

import type { DraftIdResponse } from '../model/types';

export async function createDraftRequest(): Promise<DraftIdResponse> {
  const { data } = await apiClient.post<DraftIdResponse>('/routes/draft');
  return data;
}
