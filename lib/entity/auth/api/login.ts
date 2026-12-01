import { apiClient } from '@/lib/shared/api';

import type { LoginRequest, LoginResponse } from '../model/types';

export async function loginRequest(body: LoginRequest): Promise<LoginResponse> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', body);
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
