import { apiClient } from '@/lib/shared/api';

import type { PublicUser } from '../model/types';

export async function fetchCourierByUserIdRequest(userId: number): Promise<PublicUser> {
  const { data } = await apiClient.get<PublicUser>(`/users/couriers/${userId}`);
  return data;
}
