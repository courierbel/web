import { apiClient } from '@/lib/shared/api';

export type InProgressRoutesCount = {
  count: number;
};

export async function fetchAdminInProgressRoutesCountRequest(): Promise<number> {
  const { data } = await apiClient.get<InProgressRoutesCount>(
    '/routes/in-progress/count',
  );

  return data.count;
}
