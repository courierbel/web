'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchAdminRoutes,
  selectRouteError,
  selectRouteListStatus,
  selectRoutes,
} from '@/lib/entity/route';
import { DeliveriesKanban } from '@/lib/widgets/deliveries-kanban';
import { DeliveriesTable } from '@/lib/widgets/deliveries-table';
import {
  DeliveriesToolbar,
  toSearchRoutesQuery,
  useDeliveriesToolbarFiltersUrl,
  useDeliveriesViewMode,
} from '@/lib/widgets/deliveries-toolbar';

function DashboardPageContent() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const routes = useAppSelector(selectRoutes);
  const listStatus = useAppSelector(selectRouteListStatus);
  const routeError = useAppSelector(selectRouteError);
  const isAdmin = profile?.role === 'ADMIN';
  const { filters, setFilters } = useDeliveriesToolbarFiltersUrl();
  const { setViewMode, viewMode } = useDeliveriesViewMode();
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [filters.search]);

  const searchQuery = useMemo(
    () => toSearchRoutesQuery({ ...filters, search: debouncedSearch }),
    [filters.dateFilterBy, filters.dateFrom, filters.dateTo, debouncedSearch],
  );

  useEffect(() => {
    if (isAdmin) {
      dispatch(fetchAdminRoutes(searchQuery));
    }
  }, [dispatch, isAdmin, searchQuery]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DeliveriesToolbar
        filters={filters}
        onFiltersChange={setFilters}
        onViewModeChange={setViewMode}
        viewMode={viewMode}
      />

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 sm:px-6">
        {isAdmin ? (
          <>
            {listStatus === 'loading' ? (
              <p className="text-sm text-gray-500">Загрузка...</p>
            ) : null}

            {listStatus === 'failed' ? (
              <p className="text-sm text-red-600">{routeError}</p>
            ) : null}

            {listStatus === 'succeeded' ? (
              viewMode === 'kanban' ? (
                <DeliveriesKanban routes={routes} />
              ) : (
                <DeliveriesTable routes={routes} />
              )
            ) : null}
          </>
        ) : (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-medium text-gray-900">Обзор</h2>
            <p className="mt-2 text-sm text-gray-500">
              Здесь будет основной контент приложения.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <Suspense fallback={<p className="px-4 py-4 text-sm text-gray-500">Загрузка...</p>}>
      <DashboardPageContent />
    </Suspense>
  );
}
