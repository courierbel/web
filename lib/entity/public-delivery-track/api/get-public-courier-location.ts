import { apiClient } from '@/lib/shared/api';

import type { PublicCourierLocationResponse } from '../model/types';

export async function fetchPublicCourierLocationRequest(
  token: string,
): Promise<PublicCourierLocationResponse> {
  const { data } = await apiClient.get<PublicCourierLocationResponse>(
    `/routes/public/${encodeURIComponent(token)}/location`,
  );

  return data;
}
