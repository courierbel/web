import { createSlice } from '@reduxjs/toolkit';

import { fetchAdminRoutes, fetchRoute, fetchRoutes } from './thunks';
import type { RouteState } from './types';

const initialState: RouteState = {
  routes: [],
  currentRoute: null,
  status: 'idle',
  listStatus: 'idle',
  error: null,
  detailError: null,
};

export const routeSlice = createSlice({
  name: 'route',
  initialState,
  reducers: {
    clearCurrentRoute(state) {
      state.currentRoute = null;
      state.status = 'idle';
      state.detailError = null;
    },
    clearRoutes(state) {
      state.routes = [];
      state.listStatus = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoutes.pending, (state) => {
        state.listStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchRoutes.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.routes = action.payload;
        state.error = null;
      })
      .addCase(fetchRoutes.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось загрузить маршруты';
      })
      .addCase(fetchAdminRoutes.pending, (state) => {
        state.listStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchAdminRoutes.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.routes = action.payload;
        state.error = null;
      })
      .addCase(fetchAdminRoutes.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось загрузить маршруты';
      })
      .addCase(fetchRoute.pending, (state) => {
        state.status = 'loading';
        state.detailError = null;
      })
      .addCase(fetchRoute.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentRoute = action.payload;
        state.detailError = null;
      })
      .addCase(fetchRoute.rejected, (state, action) => {
        state.status = 'failed';
        state.detailError = (action.payload as string) ?? 'Не удалось загрузить доставку';
      });
  },
});

export const { clearCurrentRoute, clearRoutes } = routeSlice.actions;

export const routeReducer = routeSlice.reducer;
