import { apiClient } from '@/lib/shared/api';

import type { CustomerLegalData, CustomerLegalDataInput } from '../model/types';

export async function updateLegalDataRequest(
  body: CustomerLegalDataInput,
): Promise<CustomerLegalData> {
  const { data } = await apiClient.patch<CustomerLegalData>(
    '/customer/me/legal-data',
    body,
  );
  return data;
}
