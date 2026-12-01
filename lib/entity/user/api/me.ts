import { apiClient } from '@/lib/shared/api';

import type { UserProfile } from '../model/types';

export async function fetchMeRequest(accessToken?: string): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/users/me', {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  return data;
}
