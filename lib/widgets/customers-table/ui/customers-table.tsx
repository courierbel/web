'use client';

import Link from 'next/link';

import type { PublicUser } from '@/lib/entity/user';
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

type CustomersTableProps = {
  customers: PublicUser[];
  emptyMessage?: string;
};

function CustomerTableRow({ user }: { user: PublicUser }) {
  const title = user.customer?.title ?? `Клиент #${user.id}`;
  const organization = user.customer?.legalData?.organizationName;
  const href = ROUTES.customer(user.id);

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
      <DataTableTd truncate className="text-gray-600">
        {organization ?? '—'}
      </DataTableTd>
      <DataTableTd truncate className="text-gray-600">
        —
      </DataTableTd>
    </DataTableRow>
  );
}

export function CustomersTable({
  customers,
  emptyMessage = 'Клиентов нет',
}: CustomersTableProps) {
  if (customers.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <DataTable>
      <DataTableHead>
        <DataTableTh>ID</DataTableTh>
        <DataTableTh>Имя</DataTableTh>
        <DataTableTh>Телефон</DataTableTh>
        <DataTableTh>Организация</DataTableTh>
        <DataTableTh>Адрес</DataTableTh>
      </DataTableHead>
      <tbody>
        {customers.map((user) => (
          <CustomerTableRow key={user.id} user={user} />
        ))}
      </tbody>
    </DataTable>
  );
}
