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
import {
  DataTable,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  EmptyState,
} from '@/lib/shared/ui';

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
    <DataTableRow>
      <DataTableTd className="font-bold text-gray-900">
        <Link className="hover:text-primary" href={href}>
          #{user.id}
        </Link>
      </DataTableTd>
      <DataTableTd truncate className="text-gray-900">
        <Link className="hover:text-primary" href={href}>
          {title}
        </Link>
      </DataTableTd>
      <DataTableTd className="whitespace-nowrap text-gray-600">
        {formatPhone(user.phone)}
      </DataTableTd>
      <DataTableTd>
        {presence ? (
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${getCourierShiftBadgeClass(presence.shiftStatus)}`}
          >
            {getCourierShiftLabel(presence.shiftStatus)}
          </span>
        ) : (
          <span className="text-sm text-gray-400">—</span>
        )}
      </DataTableTd>
      <DataTableTd className="text-gray-600">
        {presence ? getCourierVehicleLabel(presence.vehicleType) : '—'}
      </DataTableTd>
      <DataTableTd className="text-gray-600">
        {getCourierCompensationLabel(user.courier?.compensationType)}
      </DataTableTd>
      <DataTableTd className="text-gray-600">
        {inProgressCount > 0 ? inProgressCount : '—'}
      </DataTableTd>
    </DataTableRow>
  );
}

export function CouriersTable({
  couriers,
  emptyMessage = 'Курьеров нет',
}: CouriersTableProps) {
  if (couriers.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <DataTable>
      <DataTableHead>
        <DataTableTh>ID</DataTableTh>
        <DataTableTh>Имя</DataTableTh>
        <DataTableTh>Телефон</DataTableTh>
        <DataTableTh>Статус</DataTableTh>
        <DataTableTh>Транспорт</DataTableTh>
        <DataTableTh>Расчёт</DataTableTh>
        <DataTableTh>В работе</DataTableTh>
      </DataTableHead>
      <tbody>
        {couriers.map((user) => (
          <CourierTableRow key={user.id} user={user} />
        ))}
      </tbody>
    </DataTable>
  );
}
