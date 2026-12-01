'use client';

import Link from 'next/link';

import type { PublicUser } from '@/lib/entity/user';
import {
  getCourierShiftBadgeClass,
  getCourierShiftLabel,
  getCourierVehicleLabel,
} from '@/lib/entity/user/lib/courier-labels';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';

type CouriersTableProps = {
  couriers: PublicUser[];
  emptyMessage?: string;
};

function CourierTableRow({ user }: { user: PublicUser }) {
  const title = user.courier?.title ?? `Курьер #${user.id}`;
  const presence = user.courier?.courierPresence;
  const inProgressCount = user.courier?.inProgressRouteIds.length ?? 0;
  const href = ROUTES.courier(user.id);

  return (
    <tr className="border-b border-gray-100 transition hover:bg-gray-50/80">
      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
        <Link className="hover:text-blue-600" href={href}>
          #{user.id}
        </Link>
      </td>
      <td className="max-w-[220px] truncate px-4 py-3 text-sm text-gray-900">
        <Link className="hover:text-blue-600" href={href}>
          {title}
        </Link>
      </td>
      <td className="px-4 py-3 text-sm whitespace-nowrap text-gray-600">
        {formatPhone(user.phone)}
      </td>
      <td className="px-4 py-3">
        {presence ? (
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getCourierShiftBadgeClass(presence.shiftStatus)}`}
          >
            {getCourierShiftLabel(presence.shiftStatus)}
          </span>
        ) : (
          <span className="text-sm text-gray-400">—</span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">
        {presence ? getCourierVehicleLabel(presence.vehicleType) : '—'}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">
        {inProgressCount > 0 ? inProgressCount : '—'}
      </td>
    </tr>
  );
}

export function CouriersTable({
  couriers,
  emptyMessage = 'Курьеров нет',
}: CouriersTableProps) {
  if (couriers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/80 px-4 py-10 text-center text-sm text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 overflow-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full text-left">
        <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              ID
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Имя
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Телефон
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Статус
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Транспорт
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              В работе
            </th>
          </tr>
        </thead>
        <tbody>
          {couriers.map((user) => (
            <CourierTableRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
