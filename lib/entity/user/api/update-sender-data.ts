import { apiClient } from '@/lib/shared/api';

import type { CustomerSenderData, CustomerSenderDataInput } from '../model/types';

export async function updateSenderDataRequest(
  id: number,
  body: CustomerSenderDataInput,
): Promise<CustomerSenderData> {
  const { data } = await apiClient.patch<CustomerSenderData>(
    `/customer/me/sender-data/${id}`,
    body,
  );
  return data;
}
