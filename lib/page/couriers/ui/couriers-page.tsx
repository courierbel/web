'use client';

import { useMemo, useState } from 'react';

import { useAppSelector } from '@/lib/app/store/hooks';
import {
  selectCouriers,
  selectCouriersError,
  selectCouriersStatus,
  useEnsureCouriers,
} from '@/lib/entity/user';
import type { PublicUser } from '@/lib/entity/user';
import { CouriersTable } from '@/lib/widgets/couriers-table';
import { CouriersToolbar } from '@/lib/widgets/couriers-toolbar';

function matchesCourierSearch(user: PublicUser, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  const title = user.courier?.title?.toLowerCase() ?? '';
  const phone = user.phone.toLowerCase();
  const id = String(user.id);
  const courierId = user.courier?.id != null ? String(user.courier.id) : '';

  return (
    title.includes(normalizedQuery) ||
    phone.includes(normalizedQuery) ||
    id.includes(normalizedQuery) ||
    courierId.includes(normalizedQuery)
  );
}

export function CouriersPage() {
  useEnsureCouriers();
  const couriers = useAppSelector(selectCouriers);
  const status = useAppSelector(selectCouriersStatus);
  const error = useAppSelector(selectCouriersError);
  const [search, setSearch] = useState('');

  const filteredCouriers = useMemo(
    () => couriers?.items.filter((user) => matchesCourierSearch(user, search)) ?? [],
    [couriers?.items, search],
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <CouriersToolbar
        onSearchChange={setSearch}
        search={search}
        total={couriers?.total}
      />

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 sm:px-6">
        {status === 'loading' ? <p className="text-sm text-gray-500">Загрузка...</p> : null}
        {status === 'failed' ? <p className="text-sm text-red-600">{error}</p> : null}

        {status === 'succeeded' && couriers ? (
          <CouriersTable
            couriers={filteredCouriers}
            emptyMessage={search.trim() ? 'Ничего не найдено' : 'Курьеров нет'}
          />
        ) : null}
      </div>
    </div>
  );
}
