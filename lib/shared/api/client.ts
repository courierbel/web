import axios from 'axios';

import { API_URL } from '@/lib/shared/config';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
