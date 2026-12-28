import { apiClient } from '@/lib/shared/api';

import type { CustomerSenderData, CustomerSenderDataInput } from '../model/types';

export async function createSenderDataRequest(
  body: CustomerSenderDataInput,
): Promise<CustomerSenderData> {
  const { data } = await apiClient.post<CustomerSenderData>(
    '/customer/me/sender-data',
    omitNullFields(body),
  );
  return data;
}

function omitNullFields(body: CustomerSenderDataInput): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(body)) {
    if (value !== null && value !== undefined) {
      result[key] = value;
    }
  }

  return result;
}
