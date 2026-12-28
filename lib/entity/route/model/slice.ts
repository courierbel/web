import { createSlice } from '@reduxjs/toolkit';

import {
  applyArrivedRoute,
  applyClaimedRoute,
  upsertFetchedRoute,
} from '../lib/courier-list-updaters';
import {
  assignCourier,
  claimRoute,
  fetchAdminRoute,
  fetchAdminRoutes,
  fetchCompleteHistory,
  fetchCompleteRoutes,
  fetchCourierAvailableRoutes,
  fetchCourierCompletedRoutes,
  fetchCourierInProgressRoutes,
  fetchCourierRoute,
  fetchCustomerRoutes,
  fetchIncompleteRoutes,
  fetchRoute,
  markWaypointArrival,
} from './thunks';
import type { CompleteHistoryState, CourierRoutesState, RouteState } from './types';

const initialCompleteHistoryState: CompleteHistoryState = {
  items: [],
  page: 0,
  limit: 20,
  total: 0,
  totalPages: 0,
  listStatus: 'idle',
  loadMoreStatus: 'idle',
  error: null,
  loadMoreError: null,
};

const initialCourierState: CourierRoutesState = {
  available: [],
  inProgress: [],
  completed: [],
  availableStatus: 'idle',
  inProgressStatus: 'idle',
  completedStatus: 'idle',
  availableError: null,
  inProgressError: null,
  completedError: null,
  mutationStatus: 'idle',
  mutationError: null,
};

const initialState: RouteState = {
  routes: [],
  currentRoute: null,
  status: 'idle',
  listStatus: 'idle',
  error: null,
  detailError: null,
  completeHistory: initialCompleteHistoryState,
  courier: initialCourierState,
};

function setListPending(state: RouteState) {
  state.listStatus = 'loading';
  state.error = null;
}

function setListFulfilled(state: RouteState, routes: RouteState['routes']) {
  state.listStatus = 'succeeded';
  state.routes = routes;
  state.error = null;
}

function setListRejected(state: RouteState, error: unknown) {
  state.listStatus = 'failed';
  state.error = (error as string) ?? 'Не удалось загрузить маршруты';
}

function mergeById(
  existing: CompleteHistoryState['items'],
  incoming: CompleteHistoryState['items'],
) {
  const seen = new Set(existing.map((item) => item.id));
  const appended = incoming.filter((item) => !seen.has(item.id));
  return [...existing, ...appended];
}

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
    clearCompleteHistory(state) {
      state.completeHistory = initialCompleteHistoryState;
    },
    clearCourierRoutes(state) {
      state.courier = initialCourierState;
    },
    clearCourierMutationError(state) {
      state.courier.mutationError = null;
      state.courier.mutationStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminRoutes.pending, setListPending)
      .addCase(fetchAdminRoutes.fulfilled, (state, action) => {
        setListFulfilled(state, action.payload);
      })
      .addCase(fetchAdminRoutes.rejected, (state, action) => {
        setListRejected(state, action.payload);
      })
      .addCase(fetchIncompleteRoutes.pending, setListPending)
      .addCase(fetchIncompleteRoutes.fulfilled, (state, action) => {
        setListFulfilled(state, action.payload);
      })
      .addCase(fetchIncompleteRoutes.rejected, (state, action) => {
        setListRejected(state, action.payload);
      })
      .addCase(fetchCompleteRoutes.pending, setListPending)
      .addCase(fetchCompleteRoutes.fulfilled, (state, action) => {
        setListFulfilled(state, action.payload);
      })
      .addCase(fetchCompleteRoutes.rejected, (state, action) => {
        setListRejected(state, action.payload);
      })
      .addCase(fetchCustomerRoutes.pending, setListPending)
      .addCase(fetchCustomerRoutes.fulfilled, (state, action) => {
        setListFulfilled(state, action.payload);
      })
      .addCase(fetchCustomerRoutes.rejected, (state, action) => {
        setListRejected(state, action.payload);
      })
      .addCase(fetchCompleteHistory.pending, (state, action) => {
        const mode = action.meta.arg.mode;

        if (mode === 'append') {
          state.completeHistory.loadMoreStatus = 'loading';
          state.completeHistory.loadMoreError = null;
          return;
        }

        state.completeHistory.listStatus = 'loading';
        state.completeHistory.error = null;
        state.completeHistory.loadMoreStatus = 'idle';
        state.completeHistory.loadMoreError = null;
      })
      .addCase(fetchCompleteHistory.fulfilled, (state, action) => {
        const { mode, items, page, limit, total, totalPages } = action.payload;
        const history = state.completeHistory;

        history.page = page;
        history.limit = limit;
        history.total = total;
        history.totalPages = totalPages;

        if (mode === 'append') {
          history.items = mergeById(history.items, items);
          history.loadMoreStatus = 'succeeded';
          history.loadMoreError = null;
          return;
        }

        history.items = items;
        history.listStatus = 'succeeded';
        history.error = null;
        history.loadMoreStatus = 'idle';
        history.loadMoreError = null;
      })
      .addCase(fetchCompleteHistory.rejected, (state, action) => {
        const mode = action.meta.arg.mode;
        const message =
          (action.payload as string) ??
          (mode === 'append'
            ? 'Не удалось загрузить ещё доставки'
            : 'Не удалось загрузить историю доставок');

        if (mode === 'append') {
          state.completeHistory.loadMoreStatus = 'failed';
          state.completeHistory.loadMoreError = message;
          return;
        }

        state.completeHistory.listStatus = 'failed';
        state.completeHistory.error = message;
      })
      .addCase(fetchAdminRoute.pending, (state) => {
        state.status = 'loading';
        state.detailError = null;
      })
      .addCase(fetchAdminRoute.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentRoute = action.payload as any; // TODO: fix type
        state.detailError = null;
      })
      .addCase(fetchAdminRoute.rejected, (state, action) => {
        state.status = 'failed';
        state.detailError = (action.payload as string) ?? 'Не удалось загрузить доставку';
      })
      .addCase(fetchRoute.pending, (state) => {
        state.status = 'loading';
        state.detailError = null;
      })
      .addCase(fetchRoute.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentRoute = action.payload as any; // TODO: fix type
        state.detailError = null;
      })
      .addCase(fetchRoute.rejected, (state, action) => {
        state.status = 'failed';
        state.detailError = (action.payload as string) ?? 'Не удалось загрузить доставку';
      })
      .addCase(assignCourier.fulfilled, (state, action) => {
        const route = action.payload as any; // TODO: fix type
        state.currentRoute = route;
        state.routes = state.routes.map((item) =>
          item.id === route.id ? route : item,
        );
      })
      .addCase(fetchCourierAvailableRoutes.pending, (state) => {
        state.courier.availableStatus = 'loading';
        state.courier.availableError = null;
      })
      .addCase(fetchCourierAvailableRoutes.fulfilled, (state, action) => {
        state.courier.availableStatus = 'succeeded';
        state.courier.available = action.payload;
        state.courier.availableError = null;
      })
      .addCase(fetchCourierAvailableRoutes.rejected, (state, action) => {
        state.courier.availableStatus = 'failed';
        state.courier.availableError =
          (action.payload as string) ?? 'Не удалось загрузить доступные заказы';
      })
      .addCase(fetchCourierInProgressRoutes.pending, (state) => {
        state.courier.inProgressStatus = 'loading';
        state.courier.inProgressError = null;
      })
      .addCase(fetchCourierInProgressRoutes.fulfilled, (state, action) => {
        state.courier.inProgressStatus = 'succeeded';
        state.courier.inProgress = action.payload;
        state.courier.inProgressError = null;
      })
      .addCase(fetchCourierInProgressRoutes.rejected, (state, action) => {
        state.courier.inProgressStatus = 'failed';
        state.courier.inProgressError =
          (action.payload as string) ?? 'Не удалось загрузить заказы в работе';
      })
      .addCase(fetchCourierCompletedRoutes.pending, (state) => {
        state.courier.completedStatus = 'loading';
        state.courier.completedError = null;
      })
      .addCase(fetchCourierCompletedRoutes.fulfilled, (state, action) => {
        state.courier.completedStatus = 'succeeded';
        state.courier.completed = action.payload;
        state.courier.completedError = null;
      })
      .addCase(fetchCourierCompletedRoutes.rejected, (state, action) => {
        state.courier.completedStatus = 'failed';
        state.courier.completedError =
          (action.payload as string) ?? 'Не удалось загрузить завершённые заказы';
      })
      .addCase(fetchCourierRoute.pending, (state) => {
        state.status = 'loading';
        state.detailError = null;
      })
      .addCase(fetchCourierRoute.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentRoute = action.payload;
        state.detailError = null;
        upsertFetchedRoute(state.courier, action.payload);
      })
      .addCase(fetchCourierRoute.rejected, (state, action) => {
        state.status = 'failed';
        state.detailError =
          (action.payload as string) ?? 'Не удалось загрузить доставку';
      })
      .addCase(claimRoute.pending, (state) => {
        state.courier.mutationStatus = 'loading';
        state.courier.mutationError = null;
      })
      .addCase(claimRoute.fulfilled, (state, action) => {
        state.courier.mutationStatus = 'succeeded';
        state.courier.mutationError = null;
        state.currentRoute = action.payload;
        applyClaimedRoute(state.courier, action.payload);
      })
      .addCase(claimRoute.rejected, (state, action) => {
        state.courier.mutationStatus = 'failed';
        state.courier.mutationError =
          (action.payload as string) ?? 'Не удалось взять заказ';
      })
      .addCase(markWaypointArrival.pending, (state) => {
        state.courier.mutationStatus = 'loading';
        state.courier.mutationError = null;
      })
      .addCase(markWaypointArrival.fulfilled, (state, action) => {
        state.courier.mutationStatus = 'succeeded';
        state.courier.mutationError = null;
        state.currentRoute = action.payload;
        applyArrivedRoute(state.courier, action.payload);
      })
      .addCase(markWaypointArrival.rejected, (state, action) => {
        state.courier.mutationStatus = 'failed';
        state.courier.mutationError =
          (action.payload as string) ?? 'Не удалось отметить прибытие';
      });
  },
});

export const {
  clearCurrentRoute,
  clearRoutes,
  clearCompleteHistory,
  clearCourierRoutes,
  clearCourierMutationError,
} = routeSlice.actions;

export const routeReducer = routeSlice.reducer;
