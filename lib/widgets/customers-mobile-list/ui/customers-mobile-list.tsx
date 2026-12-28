'use client';

import Link from 'next/link';

import type { PublicUser } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Card, EmptyState } from '@/lib/shared/ui';

type CustomersMobileListProps = {
  customers: PublicUser[];
  emptyMessage?: string;
};

function CustomerCard({ user }: { user: PublicUser }) {
  const title = user.customer?.title ?? `Клиент #${user.id}`;
  const organization = user.customer?.legalData?.organizationName;
  const href = ROUTES.customer(user.id);

  return (
    <Link href={href}>
      <Card className="rounded-card p-4 transition hover:border-gray-300">
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900">
            #{user.id} · {title}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">{formatPhone(user.phone)}</p>
        </div>

        <div className="mt-3 text-xs text-gray-500">
          Организация:{' '}
          <span className="font-bold text-gray-900">{organization ?? '—'}</span>
        </div>
      </Card>
    </Link>
  );
}

export function CustomersMobileList({
  customers,
  emptyMessage = 'Клиентов нет',
}: CustomersMobileListProps) {
  if (customers.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
      {customers.map((user) => (
        <CustomerCard key={user.id} user={user} />
      ))}
    </div>
  );
}
