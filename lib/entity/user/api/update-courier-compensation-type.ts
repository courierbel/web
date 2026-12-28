import { apiClient } from '@/lib/shared/api';

import type { CourierCompensationType, PublicUser } from '../model/types';

export async function updateCourierCompensationTypeRequest(
  userId: number,
  compensationType: CourierCompensationType,
): Promise<PublicUser> {
  const { data } = await apiClient.patch<PublicUser>(
    `/users/couriers/${userId}/compensation-type`,
    { compensationType },
  );
  return data;
}
