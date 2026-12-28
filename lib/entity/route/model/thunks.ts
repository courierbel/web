import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';

import {
  assignCourierRequest,
  claimRouteRequest,
  fetchAdminRouteRequest,
  fetchAdminRoutesRequest,
  fetchAllCompleteRoutesRequest,
  fetchCompleteRoutesRequest,
  fetchCourierAvailableRoutesRequest,
  fetchCourierCompletedRoutesRequest,
  fetchCourierInProgressRoutesRequest,
  fetchCourierRouteRequest,
  fetchIncompleteRoutesRequest,
  fetchRouteRequest,
  markWaypointArrivalRequest,
} from '../api';
import { getCourierRouteActionErrorMessage } from '../lib/courier-http-error';
import { getLocalDayBoundsIso } from '../lib/get-local-day-bounds';
import { mergeRoutesById } from '../lib/merge-routes-by-id';
import type {
  FetchCompleteHistoryArg,
  PaginatedRoutes,
  Route,
  SearchRoutesQuery,
} from './types';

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

export const fetchIncompleteRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchIncompleteRoutes',
  async (query, { rejectWithValue }) => {
    try {
      return await fetchIncompleteRoutesRequest(query);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить маршруты');
    }
  },
);

export const fetchCompleteRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchCompleteRoutes',
  async (query, { rejectWithValue }) => {
    try {
      const data = await fetchCompleteRoutesRequest(query);
      return data.items;
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить маршруты');
    }
  },
);

export const fetchCompleteHistory = createAsyncThunk<
  PaginatedRoutes & { mode: FetchCompleteHistoryArg['mode'] },
  FetchCompleteHistoryArg,
  { state: RootState }
>(
  'route/fetchCompleteHistory',
  async ({ mode, query, scope }, { rejectWithValue }) => {
    try {
      const data =
        scope === 'all'
          ? await fetchAllCompleteRoutesRequest(query)
          : await fetchCompleteRoutesRequest(query);

      return { ...data, mode };
    } catch (error) {
      console.error(error);
      return rejectWithValue(
        mode === 'append'
          ? 'Не удалось загрузить ещё доставки'
          : 'Не удалось загрузить историю доставок',
      );
    }
  },
);

export const fetchCustomerRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchCustomerRoutes',
  async (query, { rejectWithValue }) => {
    try {
      const listQuery = query ?? {};
      const dayBounds = getLocalDayBoundsIso();
      const completeQuery: SearchRoutesQuery = {
        ...listQuery,
        limit: listQuery.limit ?? 100,
        courierShiftStartFrom: dayBounds.from,
        courierShiftStartTo: dayBounds.to,
      };

      const [incompleteRoutes, completeRoutes] = await Promise.all([
        fetchIncompleteRoutesRequest(listQuery),
        fetchCompleteRoutesRequest(completeQuery),
      ]);

      return mergeRoutesById(incompleteRoutes, completeRoutes.items);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить маршруты');
    }
  },
);

export const fetchAdminRoute = createAsyncThunk<Route, number, { state: RootState }>(
  'route/fetchAdminRoute',
  async (routeId, { rejectWithValue }) => {
    try {
      return await fetchAdminRouteRequest(routeId);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить доставку');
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

export const assignCourier = createAsyncThunk<
  Route,
  { routeId: number; courierId: number },
  { state: RootState }
>('route/assignCourier', async ({ routeId, courierId }, { rejectWithValue }) => {
  try {
    return await assignCourierRequest(routeId, { courierId });
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось назначить курьера');
  }
});

export const fetchCourierAvailableRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchCourierAvailableRoutes',
  async (query, { rejectWithValue }) => {
    try {
      return await fetchCourierAvailableRoutesRequest(query);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить доступные заказы');
    }
  },
);

export const fetchCourierInProgressRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchCourierInProgressRoutes',
  async (query, { rejectWithValue }) => {
    try {
      return await fetchCourierInProgressRoutesRequest(query);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить заказы в работе');
    }
  },
);

export const fetchCourierCompletedRoutes = createAsyncThunk<
  Route[],
  SearchRoutesQuery | undefined,
  { state: RootState }
>(
  'route/fetchCourierCompletedRoutes',
  async (query, { rejectWithValue }) => {
    try {
      return await fetchCourierCompletedRoutesRequest(query);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить завершённые заказы');
    }
  },
);

export const fetchCourierRoute = createAsyncThunk<
  Route,
  number,
  { state: RootState }
>('route/fetchCourierRoute', async (routeId, { rejectWithValue }) => {
  try {
    return await fetchCourierRouteRequest(routeId);
  } catch (error) {
    console.error(error);
    return rejectWithValue(
      getCourierRouteActionErrorMessage(error, 'Не удалось загрузить доставку'),
    );
  }
});

export const claimRoute = createAsyncThunk<
  Route,
  number,
  { state: RootState }
>('route/claimRoute', async (routeId, { rejectWithValue }) => {
  try {
    return await claimRouteRequest(routeId);
  } catch (error) {
    console.error(error);
    return rejectWithValue(
      getCourierRouteActionErrorMessage(error, 'Не удалось взять заказ'),
    );
  }
});

export const markWaypointArrival = createAsyncThunk<
  Route,
  { routeId: number; waypointId: number },
  { state: RootState }
>(
  'route/markWaypointArrival',
  async ({ routeId, waypointId }, { rejectWithValue }) => {
    try {
      return await markWaypointArrivalRequest(routeId, waypointId);
    } catch (error) {
      console.error(error);
      return rejectWithValue(
        getCourierRouteActionErrorMessage(
          error,
          'Не удалось отметить прибытие',
        ),
      );
    }
  },
);
