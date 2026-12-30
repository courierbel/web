'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  createDraft,
  fetchAdminRoutes,
  fetchCustomerRoutes,
  type SearchRoutesQuery,
  selectRouteError,
  selectRouteListStatus,
  selectRoutes,
} from '@/lib/entity/route';
import { startCreateRoute } from '@/lib/features/start-route';
import { CourierOrdersPage } from '@/lib/page/courier-orders';
import { useIsDesktop } from '@/lib/shared/lib/hooks';
import { PageState } from '@/lib/shared/ui';
import { DeliveriesKanban } from '@/lib/widgets/deliveries-kanban';
import { DeliveriesMobileList } from '@/lib/widgets/deliveries-mobile-list';
import { DeliveriesTable } from '@/lib/widgets/deliveries-table';
import {
  DeliveriesDateFilters,
  DeliveriesToolbar,
  toSearchRoutesQuery,
  useDeliveriesToolbarFiltersUrl,
  useDeliveriesViewMode,
} from '@/lib/widgets/deliveries-toolbar';

function DashboardPageContent() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isDesktop = useIsDesktop();
  const profile = useAppSelector((state) => state.user.profile);
  const routes = useAppSelector(selectRoutes);
  const listStatus = useAppSelector(selectRouteListStatus);
  const routeError = useAppSelector(selectRouteError);
  const isAdmin = profile?.role === 'ADMIN';
  const isCustomer = profile?.role === 'CUSTOMER';
  const canViewDeliveries = isAdmin || isCustomer;
  const { filters, setFilters } = useDeliveriesToolbarFiltersUrl();
  const { setViewMode, viewMode } = useDeliveriesViewMode();
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [isStartingRoute, setIsStartingRoute] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const onNewDelivery = async () => {
    setCreateError(null);
    setIsStartingRoute(true);
    try {
      await startCreateRoute(
        async () => {
          const result = await dispatch(createDraft());
          if (createDraft.rejected.match(result)) {
            throw new Error((result.payload as string) ?? 'Не удалось создать черновик');
          }
        },
        (path) => router.push(path),
        { isDesktop },
      );
    } catch {
      setCreateError('Не удалось создать черновик. Попробуйте ещё раз.');
    } finally {
      setIsStartingRoute(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [filters.search]);

  const searchQuery = useMemo(() => {
    if (isCustomer) {
      const query: SearchRoutesQuery = { page: 1 };
      const trimmedSearch = debouncedSearch.trim();

      if (trimmedSearch) {
        query.searchStr = trimmedSearch;
      }

      return query;
    }

    return toSearchRoutesQuery({ ...filters, search: debouncedSearch });
  }, [
    debouncedSearch,
    filters.dateFilterBy,
    filters.dateFrom,
    filters.dateTo,
    isCustomer,
  ]);

  useEffect(() => {
    if (isAdmin) {
      dispatch(fetchAdminRoutes(searchQuery));
      return;
    }

    if (isCustomer) {
      dispatch(fetchCustomerRoutes(searchQuery));
    }
  }, [dispatch, isAdmin, isCustomer, searchQuery]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DeliveriesToolbar
        actions={
          isCustomer ? (
            <div className="flex flex-col items-end gap-1">
              <button
                className="inline-flex min-h-control-sm shrink-0 items-center gap-1.5 rounded-control bg-primary px-3.5 text-sm font-bold text-white shadow-card transition hover:bg-midnight disabled:opacity-60 md:h-control-sm md:px-3 md:text-xs"
                type="button"
                disabled={isStartingRoute}
                onClick={() => void onNewDelivery()}
              >
                <Plus className="size-4 md:size-3.5" />
                {isStartingRoute ? 'Создаём…' : 'Новая доставка'}
              </button>
              {createError ? (
                <p className="max-w-[220px] text-right text-xs text-error">{createError}</p>
              ) : null}
            </div>
          ) : null
        }
        filters={filters}
        filtersControls={
          isAdmin ? (
            <DeliveriesDateFilters filters={filters} onFiltersChange={setFilters} />
          ) : null
        }
        onFiltersChange={setFilters}
        onViewModeChange={setViewMode}
        viewMode={viewMode}
      />

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 md:px-6">
        {canViewDeliveries ? (
          listStatus === 'idle' || listStatus === 'loading' ? (
            <PageState>Загрузка...</PageState>
          ) : listStatus === 'failed' ? (
            <PageState tone="error">{routeError ?? 'Не удалось загрузить доставки'}</PageState>
          ) : (
            <>
              <div className="h-full md:hidden">
                <DeliveriesMobileList routes={routes} />
              </div>
              <div className="hidden h-full md:block">
                {viewMode === 'kanban' ? (
                  <DeliveriesKanban routes={routes} />
                ) : (
                  <DeliveriesTable routes={routes} />
                )}
              </div>
            </>
          )
        ) : (
          <section className="rounded-card border border-gray-200 bg-background p-6 shadow-card">
            <h2 className="text-lg font-normal text-gray-900">Обзор</h2>
            <p className="mt-2 text-sm text-gray-500">
              Здесь будет основной контент приложения.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function DashboardByRolePage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (profile?.role === 'COURIER') {
    return <CourierOrdersPage />;
  }

  return <DashboardPageContent />;
}

export function DashboardPage() {
  return (
    <Suspense fallback={<PageState>Загрузка...</PageState>}>
      <DashboardByRolePage />
    </Suspense>
  );
}
