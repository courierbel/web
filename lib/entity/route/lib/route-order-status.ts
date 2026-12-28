import type { BadgeTone } from '@/lib/shared/ui/badge';

import type { Route } from '../model/types';

export type RouteOrderStatus =
  | 'awaiting_courier'
  | 'courier_assigned'
  | 'in_transit'
  | 'delivered';

export type RouteOrderStatusMeta = {
  label: string;
  tone: BadgeTone;
  /** Tailwind text color class */
  colorClass: string;
  /** Tailwind background color class */
  backgroundClass: string;
};

export const ROUTE_ORDER_STATUS_META: Record<RouteOrderStatus, RouteOrderStatusMeta> = {
  awaiting_courier: {
    label: 'Ожидает курьера',
    tone: 'status-searching',
    colorClass: 'text-status-searching',
    backgroundClass: 'bg-status-searching-tint',
  },
  courier_assigned: {
    label: 'Курьер назначен',
    tone: 'courier-accepted',
    colorClass: 'text-courier-accepted',
    backgroundClass: 'bg-courier-accepted-tint',
  },
  in_transit: {
    label: 'В пути',
    tone: 'status-in-progress',
    colorClass: 'text-status-in-progress',
    backgroundClass: 'bg-status-in-progress-tint',
  },
  delivered: {
    label: 'Доставлено',
    tone: 'status-completed',
    colorClass: 'text-status-completed',
    backgroundClass: 'bg-status-completed-tint',
  },
};

export function computeRouteOrderStatus(route: Route): RouteOrderStatus {
  const pickup = route.waypoints.find((waypoint) => waypoint.waypointType === 'PICKUP');
  const deliveries = route.waypoints.filter((waypoint) => waypoint.waypointType === 'DELIVERY');

  if (deliveries.length > 0 && deliveries.every((waypoint) => waypoint.actualArrivalTime)) {
    return 'delivered';
  }

  if (pickup?.actualArrivalTime) {
    return 'in_transit';
  }

  return route.courierId != null ? 'courier_assigned' : 'awaiting_courier';
}
