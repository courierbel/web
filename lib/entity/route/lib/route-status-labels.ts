import type { RouteKanbanColumn } from './route-kanban-status';

export const ROUTE_STATUS_LABELS: Record<RouteKanbanColumn, string> = {
  waiting: 'Ожидает',
  accepted: 'Принята',
  in_transit: 'В пути',
  delivered: 'Доставлено',
  cancelled: 'Отменено',
};

export const ROUTE_STATUS_BADGE_CLASS: Record<RouteKanbanColumn, string> = {
  waiting: 'bg-amber-50 text-amber-700',
  accepted: 'bg-violet-50 text-violet-700',
  in_transit: 'bg-blue-50 text-blue-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-gray-100 text-gray-600',
};
