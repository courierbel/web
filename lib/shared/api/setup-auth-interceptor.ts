import type { InternalAxiosRequestConfig } from 'axios';

import { apiClient } from './client';

type GetAccessToken = () => string | null;

export function setupAuthInterceptor(getAccessToken: GetAccessToken) {
  apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });
}
