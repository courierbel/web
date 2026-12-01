import { apiClient } from '@/lib/shared/api';
import axios from 'axios';

import type { CourierLocationPoint } from '../model/types';

export async function fetchCourierLocationRequest(
  courierId: number,
): Promise<CourierLocationPoint | null> {
  try {
    const { data } = await apiClient.get<CourierLocationPoint>(
      `/courier-tracking/couriers/${courierId}`,
    );
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}
