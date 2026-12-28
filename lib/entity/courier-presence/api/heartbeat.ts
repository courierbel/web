import { apiClient } from '@/lib/shared/api';

import type { HeartbeatResponse } from '../model/types';

export async function sendHeartbeatRequest(): Promise<HeartbeatResponse> {
  const { data } = await apiClient.post<HeartbeatResponse>(
    '/courier-presence/me/heartbeat',
  );
  return data;
}
