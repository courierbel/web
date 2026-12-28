'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  fetchCourierCompletedRoutesPaginatedRequest,
  toCompleteRoutesQuery,
  type Route,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { useInfiniteSentinel } from '@/lib/shared/lib/hooks';
import { EmptyState, LoadMoreFooter, PageState } from '@/lib/shared/ui/state';
import {
  CourierOrderCard,
  CourierOrderCardSkeletonList,
} from '@/lib/widgets/courier-order-card';
import {
  DateFilters,
  DEFAULT_TOOLBAR_FILTERS,
  FiltersToolbar,
  type ToolbarFilters,
} from '@/lib/widgets/filters-toolbar';

const PAGE_SIZE = 20;

type ListStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

function mergeRoutesById(current: Route[], next: Route[]): Route[] {
  const seen = new Set(current.map((route) => route.id));
  return [...current, ...next.filter((route) => !seen.has(route.id))];
}

function toCourierCompletedQuery(
  filters: ToolbarFilters,
  page: number,
) {
  const query = toCompleteRoutesQuery(filters, page, PAGE_SIZE);
  delete query.customerId;
  delete query.courierId;
  return query;
}

export function CourierHistoryPage() {
  const [filters, setFilters] = useState<ToolbarFilters>(DEFAULT_TOOLBAR_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [listStatus, setListStatus] = useState<ListStatus>('idle');
  const [loadMoreStatus, setLoadMoreStatus] = useState<ListStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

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
      customerId: null,
      courierId: null,
    }),
    [debouncedSearch, filters],
  );

  const hasMore = totalPages > 0 && page < totalPages;

  const loadPage = useCallback(
    async (nextPage: number, mode: 'replace' | 'append') => {
      if (mode === 'append') {
        setLoadMoreStatus('loading');
        setLoadMoreError(null);
      } else {
        setListStatus('loading');
        setError(null);
        setLoadMoreStatus('idle');
        setLoadMoreError(null);
      }

      try {
        const data = await fetchCourierCompletedRoutesPaginatedRequest(
          toCourierCompletedQuery(queryFilters, nextPage),
        );

        setRoutes((current) =>
          mode === 'append' ? mergeRoutesById(current, data.items) : data.items,
        );
        setPage(data.page);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setListStatus('succeeded');
        setLoadMoreStatus(mode === 'append' ? 'succeeded' : 'idle');
      } catch {
        if (mode === 'append') {
          setLoadMoreStatus('failed');
          setLoadMoreError('Не удалось загрузить ещё доставки');
          return;
        }

        setListStatus('failed');
        setError('Не удалось загрузить историю');
      }
    },
    [queryFilters],
  );

  useEffect(() => {
    void loadPage(1, 'replace');
  }, [loadPage]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || loadMoreStatus === 'loading' || listStatus === 'loading') {
      return;
    }

    void loadPage(page + 1, 'append');
  }, [hasMore, listStatus, loadMoreStatus, loadPage, page]);

  const sentinelRef = useInfiniteSentinel({
    enabled: hasMore && listStatus === 'succeeded',
    onIntersect: handleLoadMore,
    rootMargin: '120px',
  });

  const emptyMessage =
    filters.search.trim() || filters.dateFrom || filters.dateTo
      ? 'Ничего не найдено'
      : 'Завершённых заказов пока нет';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <FiltersToolbar
        backHref={ROUTES.profile}
        filters={filters}
        filtersControls={
          <DateFilters filters={filters} onFiltersChange={setFilters} />
        }
        mobileFilterPanel={
          <DateFilters
            filters={filters}
            layout="inline"
            onFiltersChange={setFilters}
          />
        }
        onFiltersChange={setFilters}
        title="История доставок"
        total={listStatus === 'succeeded' || routes.length > 0 ? total : undefined}
      />

      <div className="relative z-0 min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
        {listStatus === 'idle' || (listStatus === 'loading' && routes.length === 0) ? (
          <CourierOrderCardSkeletonList count={3} />
        ) : listStatus === 'failed' && routes.length === 0 ? (
          <PageState tone="error">{error ?? 'Не удалось загрузить историю'}</PageState>
        ) : routes.length === 0 ? (
          <EmptyState>{emptyMessage}</EmptyState>
        ) : (
          <div className="flex flex-col gap-3">
            {routes.map((route) => (
              <CourierOrderCard
                key={route.id}
                route={route}
                showPrice
                variant="compact"
              />
            ))}

            <LoadMoreFooter
              className="py-2"
              error={loadMoreError}
              loading={loadMoreStatus === 'loading'}
              onRetry={handleLoadMore}
              sentinelRef={sentinelRef}
            />
            {!hasMore && loadMoreStatus !== 'loading' && !loadMoreError ? (
              <p className="pb-2 text-center text-sm text-gray-400">
                Все доставки загружены
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
