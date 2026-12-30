'use client';

import { Check, Clock, Copy } from 'lucide-react';

import {
  formatRoutePrice,
  formatWaypointAddressDetails,
  formatWaypointCompletionLabel,
  formatWaypointTimeRange,
  getWaypointTimelineDotClass,
  getWaypointTypeLabel,
  getWaypointTypeLabelClass,
  type Waypoint,
} from '@/lib/entity/route';
import { cn } from '@/lib/shared/lib/cn';
import { IconButton } from '@/lib/shared/ui/button';
import { WaypointComment } from '@/lib/widgets/waypoint-comment';

type WaypointTimelineItemProps = {
  isLast: boolean;
  waypoint: Waypoint;
};

export function WaypointTimelineItem({ isLast, waypoint }: WaypointTimelineItemProps) {
  const timeRange = formatWaypointTimeRange(waypoint);
  const addressDetails = formatWaypointAddressDetails(waypoint);
  const completionLabel = formatWaypointCompletionLabel(waypoint);
  const items = waypoint.deliveries.flatMap((entry) => entry.delivery.items);

  return (
    <div className="relative flex gap-4 pb-8 last:pb-0">
      <div className="relative flex w-4 shrink-0 justify-center self-stretch">
        {!isLast ? (
          <span className="absolute top-4 bottom-0 left-1/2 w-px -translate-x-1/2 bg-gray-200" />
        ) : null}
        <span
          className={cn(
            'relative z-10 mt-1.5 size-3.5 rounded-full',
            getWaypointTimelineDotClass(waypoint.waypointType),
          )}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={cn(
              'text-2xs font-bold tracking-label uppercase',
              getWaypointTypeLabelClass(waypoint.waypointType),
            )}
          >
            {getWaypointTypeLabel(waypoint.waypointType)}
          </p>
          <IconButton
            aria-label="Скопировать адрес"
            className="-mt-2 border-0 text-gray-400"
            onClick={() => {
              void navigator.clipboard.writeText(waypoint.address);
            }}
            size="sm"
          >
            <Copy className="size-4" />
          </IconButton>
        </div>

        <p className="mt-1 text-base font-bold break-words text-gray-900">
          {waypoint.address}
        </p>

        {addressDetails ? (
          <p className="mt-1 text-xs text-gray-500">{addressDetails}</p>
        ) : null}

        {timeRange ? (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            <Clock className="size-3.5 shrink-0 text-gray-400" />
            Окно: {timeRange}
          </span>
        ) : null}

        <WaypointComment
          className="mt-3 rounded-card border border-warning/40 bg-warning-tint px-3 py-2 text-sm leading-5 font-bold break-words text-gray-900"
          comment={waypoint.comment}
        />

        {completionLabel ? (
          <p className="mt-2 text-xs font-bold text-success">
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5" />
              {completionLabel}
            </span>
          </p>
        ) : null}

        {items.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-control bg-gray-50 px-3 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} шт. ·{' '}
                      {item.isPrepared ? 'подготовлено' : 'не подготовлено'}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-gray-900">
                    {formatRoutePrice(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
