'use client';

import Link from 'next/link';

import type { PublicUser } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';

type CustomersTableProps = {
  customers: PublicUser[];
  emptyMessage?: string;
};

function CustomerTableRow({ user }: { user: PublicUser }) {
  const title = user.customer?.title ?? `Клиент #${user.id}`;
  const organization = user.customer?.legalData?.organizationName;
  const address = user.customer?.senderData?.address;
  const href = ROUTES.customer(user.id);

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
      <td className="max-w-[240px] truncate px-4 py-3 text-sm text-gray-600">
        {organization ?? '—'}
      </td>
      <td className="max-w-[280px] truncate px-4 py-3 text-sm text-gray-600">
        {address ?? '—'}
      </td>
    </tr>
  );
}

export function CustomersTable({
  customers,
  emptyMessage = 'Клиентов нет',
}: CustomersTableProps) {
  if (customers.length === 0) {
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
              Организация
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Адрес
            </th>
          </tr>
        </thead>
        <tbody>
          {customers.map((user) => (
            <CustomerTableRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
