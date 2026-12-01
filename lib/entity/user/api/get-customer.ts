import { apiClient } from '@/lib/shared/api';

import type { PublicUser } from '../model/types';

export async function fetchCustomerByUserIdRequest(userId: number): Promise<PublicUser> {
  const { data } = await apiClient.get<PublicUser>(`/users/customers/${userId}`);
  return data;
}
