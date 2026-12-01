import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';

import { fetchAdminRoutesRequest, fetchRouteRequest, fetchRoutesRequest } from '../api';
import type { Route, SearchRoutesQuery } from './types';

export const fetchRoutes = createAsyncThunk<Route[], void, { state: RootState }>(
  'route/fetchRoutes',
  async (_payload, { rejectWithValue  }) => {
    try {
      return await fetchRoutesRequest();
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить маршруты');
    }
  },
);

export const fetchAdminRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchAdminRoutes',
  async (query, { rejectWithValue }) => {
    try {
      return await fetchAdminRoutesRequest(query);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить маршруты');
    }
  },
);

export const fetchRoute = createAsyncThunk<Route, number, { state: RootState }>(
  'route/fetchRoute',
  async (routeId, { rejectWithValue }) => {
    try {
      return await fetchRouteRequest(routeId);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить доставку');
    }
  },
);