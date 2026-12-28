'use client';

import { useMemo } from 'react';

import type { PublicUser } from '@/lib/entity/user';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Select } from '@/lib/shared/ui';

import type { ToolbarFilters } from '../lib/filters';

type PartyFiltersProps = {
  couriers: PublicUser[];
  customers: PublicUser[];
  filters: ToolbarFilters;
  layout?: 'inline' | 'stack';
  onFiltersChange: (filters: ToolbarFilters) => void;
};

function customerOptionLabel(user: PublicUser): string {
  const organizationName = user.customer?.legalData?.organizationName?.trim();
  if (organizationName) {
    return organizationName;
  }

  if (user.customer?.title) {
    return user.customer.title;
  }

  return formatPhone(user.phone);
}

function courierOptionLabel(user: PublicUser): string {
  if (user.courier?.title) {
    return `${user.courier.title} (${formatPhone(user.phone)})`;
  }

  return formatPhone(user.phone);
}

export function PartyFilters({
  couriers,
  customers,
  filters,
  layout = 'inline',
  onFiltersChange,
}: PartyFiltersProps) {
  const customerOptions = useMemo(
    () =>
      customers
        .filter((user) => user.customer?.id != null)
        .map((user) => ({
          id: user.customer!.id,
          label: customerOptionLabel(user),
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'ru')),
    [customers],
  );

  const courierOptions = useMemo(
    () =>
      couriers
        .filter((user) => user.courier?.id != null)
        .map((user) => ({
          id: user.courier!.id,
          label: courierOptionLabel(user),
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'ru')),
    [couriers],
  );

  const isStack = layout === 'stack';
  const selectClassName = isStack
    ? 'text-gray-700'
    : 'h-control-sm py-0 text-xs text-gray-700 hover:bg-gray-50';

  return (
    <div className={isStack ? 'space-y-3' : 'contents'}>
      <label className={isStack ? 'block' : 'block w-[9rem] min-w-0 shrink'}>
        {isStack ? (
          <span className="mb-1.5 block text-xs font-bold tracking-wide text-gray-400 uppercase">
            Клиент
          </span>
        ) : (
          <span className="sr-only">Клиент</span>
        )}
        <Select
          className={selectClassName}
          containerClassName={isStack ? undefined : 'w-full'}
          onChange={(event) => {
            const value = event.target.value;
            onFiltersChange({
              ...filters,
              customerId: value ? Number(value) : null,
            });
          }}
          value={filters.customerId ?? ''}
        >
          <option value="">Все клиенты</option>
          {customerOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </label>

      <label className={isStack ? 'block' : 'block w-[9rem] min-w-0 shrink'}>
        {isStack ? (
          <span className="mb-1.5 block text-xs font-bold tracking-wide text-gray-400 uppercase">
            Курьер
          </span>
        ) : (
          <span className="sr-only">Курьер</span>
        )}
        <Select
          className={selectClassName}
          containerClassName={isStack ? undefined : 'w-full'}
          onChange={(event) => {
            const value = event.target.value;
            onFiltersChange({
              ...filters,
              courierId: value ? Number(value) : null,
            });
          }}
          value={filters.courierId ?? ''}
        >
          <option value="">Все курьеры</option>
          {courierOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
