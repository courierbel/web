import { Badge } from '@/lib/shared/ui/badge';

import type { RouteKanbanColumn } from '../lib/route-kanban-status';
import {
  ROUTE_STATUS_BADGE_TONE,
  ROUTE_STATUS_LABELS,
} from '../lib/route-status-labels';

type RouteStatusBadgeProps = {
  status: RouteKanbanColumn;
  className?: string;
  label?: string;
};

export function RouteStatusBadge({ status, className, label }: RouteStatusBadgeProps) {
  return (
    <Badge tone={ROUTE_STATUS_BADGE_TONE[status]} className={className}>
      {label ?? ROUTE_STATUS_LABELS[status]}
    </Badge>
  );
}
