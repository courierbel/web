'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  clearCompleteHistory,
  fetchCompleteHistory,
  selectCompleteHistory,
  selectCompleteHistoryError,
  selectCompleteHistoryListStatus,
  selectCompleteHistoryLoadMoreError,
  selectCompleteHistoryLoadMoreStatus,
  selectCompleteHistoryPage,
  selectCompleteHistoryTotal,
  selectHasMoreCompleteHistory,
  toCompleteRoutesQuery,
} from '@/lib/entity/route';
import {
  selectCouriers,
  selectCustomers,
  useEnsureCouriers,
  useEnsureCustomers,
} from '@/lib/entity/user';
import { CourierHistoryPage } from '@/lib/page/courier-history';
import { DeliveryHistoryMobileList } from '@/lib/widgets/delivery-history-mobile-list';
import {
  DateFilters,
  DEFAULT_TOOLBAR_FILTERS,
  FiltersToolbar,
  PartyFilters,
  type ToolbarFilters,
} from '@/lib/widgets/filters-toolbar';

function StaffPartyFilters({
  filters,
  layout = 'inline',
  onFiltersChange,
}: {
  filters: ToolbarFilters;
  layout?: 'inline' | 'stack';
  onFiltersChange: (filters: ToolbarFilters) => void;
}) {
  useEnsureCouriers({ page: 1, limit: 100 });
  useEnsureCustomers({ page: 1, limit: 100 });
  const couriers = useAppSelector(selectCouriers);
  const customers = useAppSelector(selectCustomers);

  return (
    <PartyFilters
      couriers={couriers?.items ?? []}
      customers={customers?.items ?? []}
      filters={filters}
      layout={layout}
      onFiltersChange={onFiltersChange}
    />
  );
}

function DeliveryHistoryContent() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const routes = useAppSelector(selectCompleteHistory);
  const listStatus = useAppSelector(selectCompleteHistoryListStatus);
  const loadMoreStatus = useAppSelector(selectCompleteHistoryLoadMoreStatus);
  const error = useAppSelector(selectCompleteHistoryError);
  const loadMoreError = useAppSelector(selectCompleteHistoryLoadMoreError);
  const page = useAppSelector(selectCompleteHistoryPage);
  const total = useAppSelector(selectCompleteHistoryTotal);
  const hasMore = useAppSelector(selectHasMoreCompleteHistory);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'MODERATOR';
  const scope = isStaff ? 'all' : 'mine';

  const [filters, setFilters] = useState<ToolbarFilters>(DEFAULT_TOOLBAR_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  useEffect(() => {
    return () => {
      dispatch(clearCompleteHistory());
    };
  }, [dispatch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [filters.search]);

  const queryFilters = useMemo(
    () => ({
      ...filters,
      search: debouncedSearch,
      customerId: isStaff ? filters.customerId : null,
      courierId: isStaff ? filters.courierId : null,
    }),
    [debouncedSearch, filters, isStaff],
  );

  useEffect(() => {
    if (!profile) {
      return;
    }

    const query = toCompleteRoutesQuery(queryFilters, 1, 20);

    if (!isStaff) {
      delete query.customerId;
      delete query.courierId;
    }

    void dispatch(
      fetchCompleteHistory({
        mode: 'replace',
        scope,
        query,
      }),
    );
  }, [dispatch, isStaff, profile, queryFilters, scope]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || loadMoreStatus === 'loading' || listStatus === 'loading') {
      return;
    }

    const query = toCompleteRoutesQuery(queryFilters, page + 1, 20);

    if (!isStaff) {
      delete query.customerId;
      delete query.courierId;
    }

    void dispatch(
      fetchCompleteHistory({
        mode: 'append',
        scope,
        query,
      }),
    );
  }, [
    dispatch,
    hasMore,
    isStaff,
    listStatus,
    loadMoreStatus,
    page,
    queryFilters,
    scope,
  ]);

  const emptyMessage =
    filters.search.trim() ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.customerId ||
    filters.courierId
      ? 'Ничего не найдено'
      : 'Нет доставок';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <FiltersToolbar
        filters={filters}
        filtersControls={
          <>
            <DateFilters filters={filters} onFiltersChange={setFilters} />
            {isStaff ? (
              <StaffPartyFilters filters={filters} onFiltersChange={setFilters} />
            ) : null}
          </>
        }
        mobileFilterPanel={
          <>
            <DateFilters
              filters={filters}
              layout="inline"
              onFiltersChange={setFilters}
            />
            {isStaff ? (
              <StaffPartyFilters
                filters={filters}
                layout="stack"
                onFiltersChange={setFilters}
              />
            ) : null}
          </>
        }
        onFiltersChange={setFilters}
        title="История доставок"
        total={listStatus === 'succeeded' || routes.length > 0 ? total : undefined}
      />

      <div className="relative z-0 min-h-0 flex-1 overflow-hidden px-4 py-4 md:px-6">
        {listStatus === 'loading' && routes.length === 0 ? (
          <p className="text-sm text-gray-500">Загрузка…</p>
        ) : null}

        {listStatus === 'failed' && routes.length === 0 ? (
          <p className="text-sm text-error">{error}</p>
        ) : null}

        {listStatus === 'succeeded' || routes.length > 0 ? (
          <DeliveryHistoryMobileList
            emptyMessage={emptyMessage}
            hasMore={hasMore}
            isLoadingMore={loadMoreStatus === 'loading'}
            loadMoreError={loadMoreError}
            onLoadMore={handleLoadMore}
            onRetryLoadMore={handleLoadMore}
            routes={routes}
            showCustomer={isStaff}
          />
        ) : null}
      </div>
    </div>
  );
}

export function DeliveryHistoryPage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (profile?.role === 'COURIER') {
    return <CourierHistoryPage />;
  }

  return <DeliveryHistoryContent />;
}
