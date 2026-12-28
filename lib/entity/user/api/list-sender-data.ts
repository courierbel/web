import { apiClient } from '@/lib/shared/api';

import type { CustomerSenderData } from '../model/types';

export async function listSenderDataRequest(): Promise<CustomerSenderData[]> {
  const { data } = await apiClient.get<CustomerSenderData[]>('/customer/me/sender-data');
  return data;
}
