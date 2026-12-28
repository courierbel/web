import type { Route } from '../model/types';

export type CourierRouteLists = {
  available: Route[];
  inProgress: Route[];
  completed: Route[];
};

export function isRouteCompleted(route: Route): boolean {
  return (
    route.waypoints.length > 0 &&
    route.waypoints.every((waypoint) => waypoint.actualArrivalTime != null)
  );
}

export function upsertById(list: Route[], route: Route): Route[] {
  const index = list.findIndex((item) => item.id === route.id);
  if (index === -1) {
    return [route, ...list];
  }

  const next = list.slice();
  next[index] = route;
  return next;
}

export function removeById(list: Route[], routeId: number): Route[] {
  return list.filter((item) => item.id !== routeId);
}

export function applyClaimedRoute(state: CourierRouteLists, route: Route): void {
  state.available = removeById(state.available, route.id);
  state.completed = removeById(state.completed, route.id);
  state.inProgress = upsertById(state.inProgress, route);
}

export function applyArrivedRoute(state: CourierRouteLists, route: Route): void {
  state.available = removeById(state.available, route.id);

  if (isRouteCompleted(route)) {
    state.inProgress = removeById(state.inProgress, route.id);
    state.completed = upsertById(state.completed, route);
    return;
  }

  state.completed = removeById(state.completed, route.id);
  state.inProgress = upsertById(state.inProgress, route);
}

export function upsertFetchedRoute(state: CourierRouteLists, route: Route): void {
  state.available = removeById(state.available, route.id);
  state.inProgress = removeById(state.inProgress, route.id);
  state.completed = removeById(state.completed, route.id);

  if (route.courierId == null) {
    state.available = upsertById(state.available, route);
    return;
  }

  if (isRouteCompleted(route)) {
    state.completed = upsertById(state.completed, route);
    return;
  }

  state.inProgress = upsertById(state.inProgress, route);
}
