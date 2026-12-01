import { apiClient } from '@/lib/shared/api';

import type { PublicDeliveryTrack } from '../model/types';

export async function fetchPublicDeliveryTrackRequest(
  token: string,
): Promise<PublicDeliveryTrack> {
  const { data } = await apiClient.get<PublicDeliveryTrack>(
    `/routes/public/${encodeURIComponent(token)}`,
  );

  return data;
}
