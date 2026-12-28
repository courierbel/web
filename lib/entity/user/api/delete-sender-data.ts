import { apiClient } from '@/lib/shared/api';

export async function deleteSenderDataRequest(id: number): Promise<void> {
  await apiClient.delete(`/customer/me/sender-data/${id}`);
}
