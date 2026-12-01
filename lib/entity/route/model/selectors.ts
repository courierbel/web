import type { RootState } from '@/lib/app/store';

export const selectCurrentRoute = (state: RootState) => state.route.currentRoute;
export const selectRoutes = (state: RootState) => state.route.routes;
export const selectRouteById = (state: RootState, id: number) =>
  state.route.routes.find((route) => route.id === id) ?? null;
export const selectRouteStatus = (state: RootState) => state.route.status;
export const selectRouteListStatus = (state: RootState) => state.route.listStatus;
export const selectRouteError = (state: RootState) => state.route.error;
export const selectRouteDetailError = (state: RootState) => state.route.detailError;
