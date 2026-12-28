'use client';

import { useMemo } from 'react';

import type { PublicUser } from '@/lib/entity/user';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Select } from '@/lib/shared/ui';

import type { TransactionsToolbarFilters } from '../lib/transactions-filters';

type TransactionsUserFilterProps = {
  couriers: PublicUser[];
  customers: PublicUser[];
  filters: TransactionsToolbarFilters;
  layout?: 'inline' | 'stack';
  onFiltersChange: (filters: TransactionsToolbarFilters) => void;
};

function userOptionLabel(user: PublicUser): string {
  if (user.customer) {
    const organizationName = user.customer.legalData?.organizationName?.trim();
    if (organizationName) {
      return organizationName;
    }

    if (user.customer.title) {
      return user.customer.title;
    }
  }

  if (user.courier?.title) {
    return `${user.courier.title} (${formatPhone(user.phone)})`;
  }

  return formatPhone(user.phone);
}

export function TransactionsUserFilter({
  couriers,
  customers,
  filters,
  layout = 'inline',
  onFiltersChange,
}: TransactionsUserFilterProps) {
  const options = useMemo(() => {
    const customersGroup = customers.map((user) => ({
      id: user.id,
      label: userOptionLabel(user),
      group: 'Клиенты',
    }));
    const couriersGroup = couriers.map((user) => ({
      id: user.id,
      label: userOptionLabel(user),
      group: 'Курьеры',
    }));

    return [...customersGroup, ...couriersGroup].sort((a, b) =>
      a.label.localeCompare(b.label, 'ru'),
    );
  }, [couriers, customers]);

  const isStack = layout === 'stack';
  const selectClassName = isStack
    ? 'text-gray-700'
    : 'h-control-sm py-0 text-xs text-gray-700 hover:bg-gray-50';

  return (
    <label className={isStack ? 'block' : 'block w-[9rem] min-w-0 shrink'}>
      {isStack ? (
        <span className="mb-1.5 block text-xs font-bold tracking-wide text-gray-400 uppercase">
          Пользователь
        </span>
      ) : (
        <span className="sr-only">Пользователь</span>
      )}
      <Select
        className={selectClassName}
        containerClassName={isStack ? undefined : 'w-full'}
        onChange={(event) => {
          const value = event.target.value;
          onFiltersChange({
            ...filters,
            userId: value ? Number(value) : null,
          });
        }}
        value={filters.userId ?? ''}
      >
        <option value="">Все пользователи</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
