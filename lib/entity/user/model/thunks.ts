import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';

import {
  fetchCourierByUserIdRequest,
  fetchCouriersRequest,
  fetchCustomerByUserIdRequest,
  fetchCustomersRequest,
  fetchMeRequest,
} from '../api';
import type { ListUsersParams, PaginatedUsers, PublicUser, UserProfile } from './types';

export const fetchProfile = createAsyncThunk<UserProfile, string | undefined, { state: RootState }>(
  'user/fetchProfile',
  async (accessToken, { getState, rejectWithValue }) => {
    const token = accessToken ?? getState().auth.accessToken;

    if (!token) {
      return rejectWithValue('Не авторизован');
    }

    try {
      const response = await fetchMeRequest(token);
      return response;
    } catch {
      return rejectWithValue('Не удалось загрузить профиль');
    }
  },
);

export const fetchCouriers = createAsyncThunk<
  PaginatedUsers,
  ListUsersParams | undefined,
  { state: RootState }
>('user/fetchCouriers', async (params, { rejectWithValue }) => {
  try {
    return await fetchCouriersRequest(params);
  } catch {
    return rejectWithValue('Не удалось загрузить курьеров');
  }
});

export const fetchCustomers = createAsyncThunk<
  PaginatedUsers,
  ListUsersParams | undefined,
  { state: RootState }
>('user/fetchCustomers', async (params, { rejectWithValue }) => {
  try {
    return await fetchCustomersRequest(params);
  } catch {
    return rejectWithValue('Не удалось загрузить клиентов');
  }
});

export const fetchCourierByUserId = createAsyncThunk<
  PublicUser,
  number,
  { state: RootState }
>('user/fetchCourierByUserId', async (userId, { rejectWithValue }) => {
  try {
    return await fetchCourierByUserIdRequest(userId);
  } catch {
    return rejectWithValue('Не удалось загрузить курьера');
  }
});

export const fetchCustomerByUserId = createAsyncThunk<
  PublicUser,
  number,
  { state: RootState }
>('user/fetchCustomerByUserId', async (userId, { rejectWithValue }) => {
  try {
    return await fetchCustomerByUserIdRequest(userId);
  } catch {
    return rejectWithValue('Не удалось загрузить клиента');
  }
});
