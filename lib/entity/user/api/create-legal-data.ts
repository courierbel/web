import { apiClient } from '@/lib/shared/api';

import type { CustomerLegalData, CustomerLegalDataInput } from '../model/types';

export async function createLegalDataRequest(
  body: CustomerLegalDataInput,
): Promise<CustomerLegalData> {
  const { data } = await apiClient.post<CustomerLegalData>(
    '/customer/me/legal-data',
    body,
  );
  return data;
}
