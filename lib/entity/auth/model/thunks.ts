import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';
import { fetchProfile } from '@/lib/entity/user';

import { loginRequest } from '../api';
import type { LoginRequest, LoginResponse } from './types';

export const login = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { state: RootState }
>(
  'auth/login',
  async (credentials: LoginRequest, { dispatch, rejectWithValue }) => {
    try {
      const response = await loginRequest(credentials);

      await dispatch(fetchProfile(response.tokens.access));

      return response;
    } catch (error) {
      return rejectWithValue('Не удалось войти');
    }
});
