import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import {
  formatRouteNumber,
  getGlobalRemainingStops,
  type Route,
  type WaypointType,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

import { formatOrdersCount } from '../lib/courier-home-format';
import { CourierInProgressBannerSkeleton } from './courier-home-skeletons';

const NEXT_STOP_ACTION: Record<WaypointType, string> = {
  PICKUP: 'Забрать',
  DELIVERY: 'Привезти',
  RETURN: 'Вернуть',
};

type CourierInProgressBannerProps = {
  routes: Route[];
  loading?: boolean;
};

export function CourierInProgressBanner({
  routes,
  loading = false,
}: CourierInProgressBannerProps) {
  if (loading) {
    return <CourierInProgressBannerSkeleton />;
  }

  if (routes.length === 0) {
    return null;
  }

  const nextStop = getGlobalRemainingStops(routes).next;

  return (
    <Link
      className="flex items-center gap-3 rounded-card-lg bg-background px-4 py-3.5 shadow-card transition hover:shadow-raised"
      href={ROUTES.dashboard}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-gray-900">
          Доставки в работе · {formatOrdersCount(routes.length)}
        </p>
        {nextStop ? (
          <p className="truncate text-sm text-gray-500">
            Далее:{' '}
            {nextStop.waypoint.waypointType
              ? NEXT_STOP_ACTION[nextStop.waypoint.waypointType]
              : 'Точка'}{' '}
            · {formatRouteNumber(nextStop.route.id)}
          </p>
        ) : null}
      </div>
      <ChevronRight className="size-4 shrink-0 text-gray-400" />
    </Link>
  );
}
