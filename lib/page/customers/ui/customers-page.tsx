'use client';

import { useMemo, useState } from 'react';

import { useAppSelector } from '@/lib/app/store/hooks';
import {
  selectCustomers,
  selectCustomersError,
  selectCustomersStatus,
  useEnsureCustomers,
} from '@/lib/entity/user';
import type { PublicUser } from '@/lib/entity/user';
import { CustomersMobileList } from '@/lib/widgets/customers-mobile-list';
import { CustomersTable } from '@/lib/widgets/customers-table';
import { CustomersToolbar } from '@/lib/widgets/customers-toolbar';

function matchesCustomerSearch(user: PublicUser, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  const title = user.customer?.title?.toLowerCase() ?? '';
  const phone = user.phone.toLowerCase();
  const id = String(user.id);
  const customerId = user.customer?.id != null ? String(user.customer.id) : '';
  const organization = user.customer?.legalData?.organizationName?.toLowerCase() ?? '';

  return (
    title.includes(normalizedQuery) ||
    phone.includes(normalizedQuery) ||
    id.includes(normalizedQuery) ||
    customerId.includes(normalizedQuery) ||
    organization.includes(normalizedQuery)
  );
}

export function CustomersPage() {
  useEnsureCustomers();
  const customers = useAppSelector(selectCustomers);
  const status = useAppSelector(selectCustomersStatus);
  const error = useAppSelector(selectCustomersError);
  const [search, setSearch] = useState('');

  const filteredCustomers = useMemo(
    () => customers?.items.filter((user) => matchesCustomerSearch(user, search)) ?? [],
    [customers?.items, search],
  );

  const emptyMessage = search.trim() ? 'Ничего не найдено' : 'Клиентов нет';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <CustomersToolbar
        onSearchChange={setSearch}
        search={search}
        total={customers?.total}
      />

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 md:px-6">
        {status === 'loading' ? <p className="text-sm text-gray-500">Загрузка…</p> : null}
        {status === 'failed' ? <p className="text-sm text-error">{error}</p> : null}

        {status === 'succeeded' && customers ? (
          <>
            <div className="h-full md:hidden">
              <CustomersMobileList
                customers={filteredCustomers}
                emptyMessage={emptyMessage}
              />
            </div>
            <div className="hidden h-full md:block">
              <CustomersTable
                customers={filteredCustomers}
                emptyMessage={emptyMessage}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
