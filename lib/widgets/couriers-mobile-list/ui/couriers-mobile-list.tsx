'use client';

import Link from 'next/link';

import type { PublicUser } from '@/lib/entity/user';
import {
  getCourierCompensationLabel,
  getCourierShiftBadgeClass,
  getCourierShiftLabel,
  getCourierVehicleLabel,
} from '@/lib/entity/user/lib/courier-labels';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Card, EmptyState } from '@/lib/shared/ui';

type CouriersMobileListProps = {
  couriers: PublicUser[];
  emptyMessage?: string;
};

function CourierCard({ user }: { user: PublicUser }) {
  const title = user.courier?.title ?? `Курьер #${user.id}`;
  const presence = user.courier?.courierPresence;
  const inProgressCount = user.courier?.inProgressRouteIds.length ?? 0;
  const href = ROUTES.courier(user.id);

  return (
    <Link href={href}>
      <Card className="rounded-card p-4 transition hover:border-gray-300">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900">
              #{user.id} · {title}
            </p>
            <p className="mt-0.5 text-xs text-gray-500">{formatPhone(user.phone)}</p>
          </div>
          {presence ? (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${getCourierShiftBadgeClass(presence.shiftStatus)}`}
            >
              {getCourierShiftLabel(presence.shiftStatus)}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
          <span>
            Транспорт:{' '}
            <span className="font-bold text-gray-900">
              {presence ? getCourierVehicleLabel(presence.vehicleType) : '—'}
            </span>
          </span>
          <span>
            Расчёт:{' '}
            <span className="font-bold text-gray-900">
              {getCourierCompensationLabel(user.courier?.compensationType)}
            </span>
          </span>
          <span>
            В работе:{' '}
            <span className="font-bold text-gray-900">
              {inProgressCount > 0 ? inProgressCount : '—'}
            </span>
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function CouriersMobileList({
  couriers,
  emptyMessage = 'Курьеров нет',
}: CouriersMobileListProps) {
  if (couriers.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
      {couriers.map((user) => (
        <CourierCard key={user.id} user={user} />
      ))}
    </div>
  );
}
