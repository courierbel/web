'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  clearTransactions,
  fetchTransactions,
  selectHasMoreTransactions,
  selectTransactions,
  selectTransactionsError,
  selectTransactionsListStatus,
  selectTransactionsLoadMoreError,
  selectTransactionsLoadMoreStatus,
  selectTransactionsPage,
  selectTransactionsTotal,
} from '@/lib/entity/transaction';
import {
  selectCouriers,
  selectCustomers,
  useEnsureCouriers,
  useEnsureCustomers,
} from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { TransactionsMobileList } from '@/lib/widgets/transactions-mobile-list';
import { TransactionsTable } from '@/lib/widgets/transactions-table';
import {
  DEFAULT_TRANSACTIONS_TOOLBAR_FILTERS,
  toListTransactionsQuery,
  TransactionsDateFilters,
  TransactionsToolbar,
  TransactionsUserFilter,
  type TransactionsToolbarFilters,
} from '@/lib/widgets/transactions-toolbar';

function StaffUserFilter({
  filters,
  layout = 'inline',
  onFiltersChange,
}: {
  filters: TransactionsToolbarFilters;
  layout?: 'inline' | 'stack';
  onFiltersChange: (filters: TransactionsToolbarFilters) => void;
}) {
  useEnsureCouriers({ page: 1, limit: 100 });
  useEnsureCustomers({ page: 1, limit: 100 });
  const couriers = useAppSelector(selectCouriers);
  const customers = useAppSelector(selectCustomers);

  return (
    <TransactionsUserFilter
      couriers={couriers?.items ?? []}
      customers={customers?.items ?? []}
      filters={filters}
      layout={layout}
      onFiltersChange={onFiltersChange}
    />
  );
}

export function TransactionsPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const transactions = useAppSelector(selectTransactions);
  const listStatus = useAppSelector(selectTransactionsListStatus);
  const loadMoreStatus = useAppSelector(selectTransactionsLoadMoreStatus);
  const error = useAppSelector(selectTransactionsError);
  const loadMoreError = useAppSelector(selectTransactionsLoadMoreError);
  const page = useAppSelector(selectTransactionsPage);
  const total = useAppSelector(selectTransactionsTotal);
  const hasMore = useAppSelector(selectHasMoreTransactions);

  const isStaff = profile?.role === 'ADMIN' || profile?.role === 'MODERATOR';
  const scope = isStaff ? 'all' : 'mine';

  const [filters, setFilters] = useState<TransactionsToolbarFilters>(
    DEFAULT_TRANSACTIONS_TOOLBAR_FILTERS,
  );
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  useEffect(() => {
    return () => {
      dispatch(clearTransactions());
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
      userId: isStaff ? filters.userId : null,
    }),
    [debouncedSearch, filters, isStaff],
  );

  useEffect(() => {
    if (!profile) {
      return;
    }

    const query = toListTransactionsQuery(queryFilters, 1, 20);

    if (!isStaff) {
      delete query.userId;
    }

    void dispatch(
      fetchTransactions({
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

    const query = toListTransactionsQuery(queryFilters, page + 1, 20);

    if (!isStaff) {
      delete query.userId;
    }

    void dispatch(
      fetchTransactions({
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
    filters.search.trim() || filters.dateFrom || filters.dateTo || filters.userId
      ? 'Ничего не найдено'
      : 'Транзакций нет';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <TransactionsToolbar
        backHref={profile?.role === 'COURIER' ? ROUTES.profile : undefined}
        filters={filters}
        filtersControls={
          <>
            <TransactionsDateFilters filters={filters} onFiltersChange={setFilters} />
            {isStaff ? (
              <StaffUserFilter filters={filters} onFiltersChange={setFilters} />
            ) : null}
          </>
        }
        mobileFilterPanel={
          <>
            <TransactionsDateFilters
              filters={filters}
              layout="inline"
              onFiltersChange={setFilters}
            />
            {isStaff ? (
              <StaffUserFilter
                filters={filters}
                layout="stack"
                onFiltersChange={setFilters}
              />
            ) : null}
          </>
        }
        onFiltersChange={setFilters}
        total={listStatus === 'succeeded' || transactions.length > 0 ? total : undefined}
      />

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-4 md:px-6">
        {listStatus === 'loading' && transactions.length === 0 ? (
          <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="rounded-card border border-gray-200 bg-background p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="mt-2 h-3 w-28" />
                  </div>
                  <Skeleton className="h-5 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {listStatus === 'failed' && transactions.length === 0 ? (
          <p className="text-sm text-error">{error}</p>
        ) : null}

        {listStatus === 'succeeded' || transactions.length > 0 ? (
          <>
            <div className="h-full md:hidden">
              <TransactionsMobileList
                emptyMessage={emptyMessage}
                hasMore={hasMore}
                isLoadingMore={loadMoreStatus === 'loading'}
                loadMoreError={loadMoreError}
                onLoadMore={handleLoadMore}
                onRetryLoadMore={handleLoadMore}
                showUser={isStaff}
                transactions={transactions}
              />
            </div>
            <div className="hidden h-full md:block">
              <TransactionsTable
                emptyMessage={emptyMessage}
                hasMore={hasMore}
                isLoadingMore={loadMoreStatus === 'loading'}
                loadMoreError={loadMoreError}
                onLoadMore={handleLoadMore}
                onRetryLoadMore={handleLoadMore}
                showUser={isStaff}
                transactions={transactions}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
