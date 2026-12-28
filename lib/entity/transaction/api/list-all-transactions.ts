import { apiClient } from '@/lib/shared/api';

import type { ListTransactionsParams, PaginatedTransactions } from '../model/types';

function toQueryParams(params: ListTransactionsParams = {}) {
  return {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    ...(params.type ? { type: params.type } : {}),
    ...(params.searchStr ? { searchStr: params.searchStr } : {}),
    ...(params.userId != null ? { userId: params.userId } : {}),
    ...(params.createdFrom
      ? {
          createdFrom:
            params.createdFrom instanceof Date
              ? params.createdFrom.toISOString()
              : params.createdFrom,
        }
      : {}),
    ...(params.createdTo
      ? {
          createdTo:
            params.createdTo instanceof Date
              ? params.createdTo.toISOString()
              : params.createdTo,
        }
      : {}),
  };
}

export async function fetchAllTransactionsRequest(
  params: ListTransactionsParams = {},
): Promise<PaginatedTransactions> {
  const { data } = await apiClient.get<PaginatedTransactions>('/transactions', {
    params: toQueryParams(params),
  });

  return data;
}
