import type { Route, Waypoint } from '../model/types';

export type RouteKanbanColumn =
  | 'waiting'
  | 'accepted'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export const ROUTE_KANBAN_COLUMNS: {
  id: RouteKanbanColumn;
  title: string;
}[] = [
  { id: 'waiting', title: 'Ожидает курьера' },
  { id: 'accepted', title: 'Принята' },
  { id: 'in_transit', title: 'В пути' },
  { id: 'delivered', title: 'Доставлено' },
  { id: 'cancelled', title: 'Отменено' },
];

export function getPickupWaypoint(route: Route): Waypoint | undefined {
  return route.waypoints.find((waypoint) => waypoint.waypointType === 'PICKUP');
}

export function getRouteKanbanColumn(route: Route): RouteKanbanColumn {
  if (route.cancelledAt) {
    return 'cancelled';
  }

  if (!route.courierId) {
    return 'waiting';
  }

  const pickupWaypoint = getPickupWaypoint(route);

  if (!pickupWaypoint?.actualArrivalTime) {
    return 'accepted';
  }

  const allWaypointsVisited = route.waypoints.every(
    (waypoint) => waypoint.actualArrivalTime,
  );

  if (allWaypointsVisited) {
    return 'delivered';
  }

  return 'in_transit';
}

export function canCustomerEditRoute(route: Route): boolean {
  return getRouteKanbanColumn(route) === 'waiting';
}

export function canAdminEditRoute(route: Route): boolean {
  const status = getRouteKanbanColumn(route);
  return status === 'waiting' || status === 'accepted' || status === 'in_transit';
}

export function groupRoutesByKanbanColumn(routes: Route[]): Record<RouteKanbanColumn, Route[]> {
  const grouped = Object.fromEntries(
    ROUTE_KANBAN_COLUMNS.map(({ id }) => [id, [] as Route[]]),
  ) as Record<RouteKanbanColumn, Route[]>;

  for (const route of routes) {
    grouped[getRouteKanbanColumn(route)].push(route);
  }

  return grouped;
}
