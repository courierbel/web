import type { RootState } from '@/lib/app/store';

export const selectCurrentRoute = (state: RootState) => state.route.currentRoute;
export const selectRoutes = (state: RootState) => state.route.routes;
export const selectRouteById = (state: RootState, id: number) =>
  state.route.routes.find((route) => route.id === id) ?? null;
export const selectRouteStatus = (state: RootState) => state.route.status;
export const selectRouteListStatus = (state: RootState) => state.route.listStatus;
export const selectRouteError = (state: RootState) => state.route.error;
export const selectRouteDetailError = (state: RootState) => state.route.detailError;

export const selectCompleteHistory = (state: RootState) =>
  state.route.completeHistory.items;

export const selectCompleteHistoryPage = (state: RootState) =>
  state.route.completeHistory.page;

export const selectCompleteHistoryTotal = (state: RootState) =>
  state.route.completeHistory.total;

export const selectCompleteHistoryListStatus = (state: RootState) =>
  state.route.completeHistory.listStatus;

export const selectCompleteHistoryLoadMoreStatus = (state: RootState) =>
  state.route.completeHistory.loadMoreStatus;

export const selectCompleteHistoryError = (state: RootState) =>
  state.route.completeHistory.error;

export const selectCompleteHistoryLoadMoreError = (state: RootState) =>
  state.route.completeHistory.loadMoreError;

export const selectHasMoreCompleteHistory = (state: RootState) => {
  const { page, totalPages } = state.route.completeHistory;
  return totalPages > 0 && page < totalPages;
};

export const selectCourierAvailableRoutes = (state: RootState) =>
  state.route.courier.available;

export const selectCourierInProgressRoutes = (state: RootState) =>
  state.route.courier.inProgress;

export const selectCourierCompletedRoutes = (state: RootState) =>
  state.route.courier.completed;

export const selectCourierAvailableStatus = (state: RootState) =>
  state.route.courier.availableStatus;

export const selectCourierInProgressStatus = (state: RootState) =>
  state.route.courier.inProgressStatus;

export const selectCourierCompletedStatus = (state: RootState) =>
  state.route.courier.completedStatus;

export const selectCourierAvailableError = (state: RootState) =>
  state.route.courier.availableError;

export const selectCourierInProgressError = (state: RootState) =>
  state.route.courier.inProgressError;

export const selectCourierCompletedError = (state: RootState) =>
  state.route.courier.completedError;

export const selectCourierMutationStatus = (state: RootState) =>
  state.route.courier.mutationStatus;

export const selectCourierMutationError = (state: RootState) =>
  state.route.courier.mutationError;
