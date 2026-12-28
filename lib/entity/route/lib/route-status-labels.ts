import type { BadgeTone } from '@/lib/shared/ui/badge';

import type { RouteKanbanColumn } from './route-kanban-status';

export const ROUTE_STATUS_LABELS: Record<RouteKanbanColumn, string> = {
  waiting: 'Ожидает',
  accepted: 'Принята',
  in_transit: 'В пути',
  delivered: 'Доставлено',
  cancelled: 'Отменено',
};

export const ROUTE_STATUS_BADGE_TONE: Record<RouteKanbanColumn, BadgeTone> = {
  waiting: 'status-searching',
  accepted: 'courier-accepted',
  in_transit: 'status-in-progress',
  delivered: 'status-completed',
  cancelled: 'status-cancelled',
};

/** @deprecated Prefer RouteStatusBadge / ROUTE_STATUS_BADGE_TONE */
export const ROUTE_STATUS_BADGE_CLASS: Record<RouteKanbanColumn, string> = {
  waiting: 'bg-status-searching-tint text-status-searching',
  accepted: 'bg-courier-accepted-tint text-courier-accepted',
  in_transit: 'bg-status-in-progress-tint text-status-in-progress',
  delivered: 'bg-status-completed-tint text-status-completed',
  cancelled: 'bg-status-cancelled-tint text-status-cancelled',
};

export function formatRouteNumber(id: number | string): string {
  return `#${id}`;
}
