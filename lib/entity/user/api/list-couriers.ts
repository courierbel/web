import { apiClient } from '@/lib/shared/api';

import type { ListUsersParams, PaginatedUsers } from '../model/types';

export async function fetchCouriersRequest(
  params: ListUsersParams = {},
): Promise<PaginatedUsers> {
  const { data } = await apiClient.get<PaginatedUsers>('/users/couriers', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    },
  });

  return data;
}
