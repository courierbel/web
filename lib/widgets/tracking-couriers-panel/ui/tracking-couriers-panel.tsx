'use client';

import { useMemo } from 'react';

import type { PublicUser } from '@/lib/entity/user';
import { formatPhone } from '@/lib/shared/lib/format-phone';

import {
  groupCouriersByTrackingStatus,
  type TrackingCourierGroupId,
} from '../lib/group-couriers-by-status';

type TrackingCouriersPanelProps = {
  className?: string;
  couriers: PublicUser[];
  trackedCourierIds?: ReadonlySet<number>;
};

const GROUP_DOT_CLASS: Record<TrackingCourierGroupId, string> = {
  free: 'bg-emerald-500',
  inTransit: 'bg-blue-500',
  onBreak: 'bg-amber-500',
};

function getCourierName(user: PublicUser): string {
  return user.courier?.title || user.phone || `Курьер #${user.id}`;
}

export function TrackingCouriersPanel({
  className,
  couriers,
  trackedCourierIds,
}: TrackingCouriersPanelProps) {
  const groups = useMemo(() => groupCouriersByTrackingStatus(couriers), [couriers]);

  return (
    <aside
      className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white ${className ?? ''}`}
    >
      <div className="shrink-0 border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Курьеры</h2>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {groups.map((group) => (
          <section key={group.id}>
            <div className="mb-2 flex items-center gap-2 px-1">
              <span
                aria-hidden
                className={`size-2 rounded-full ${GROUP_DOT_CLASS[group.id]}`}
              />
              <h3 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                {group.title}
              </h3>
              <span className="text-xs text-gray-400">{group.couriers.length}</span>
            </div>

            {group.couriers.length > 0 ? (
              <ul className="space-y-1.5">
                {group.couriers.map((user) => {
                  const courierId = user.courier?.id;
                  const inProgressCount = user.courier?.inProgressRouteIds.length ?? 0;
                  const showLocationStatus =
                    group.id === 'free' || group.id === 'inTransit';
                  const isTracked =
                    courierId != null && (trackedCourierIds?.has(courierId) ?? false);

                  return (
                    <li
                      key={user.id}
                      className={`rounded-lg border px-3 py-2.5 ${
                        showLocationStatus && !isTracked
                          ? 'border-rose-200 bg-rose-50'
                          : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {getCourierName(user)}
                        </p>
                        {showLocationStatus ? (
                          <span
                            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              isTracked
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-500 text-white'
                            }`}
                          >
                            {isTracked ? 'GPS' : 'нет GPS'}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {formatPhone(user.phone)}
                      </p>
                      {group.id === 'inTransit' && inProgressCount > 0 ? (
                        <p className="mt-1 text-xs text-blue-600">
                          доставок: {inProgressCount}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-1 text-xs text-gray-400">Нет курьеров</p>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}
