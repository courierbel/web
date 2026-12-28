'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  getMyShiftsPaginatedRequest,
  type CourierShiftHistoryItem,
} from '@/lib/entity/courier-presence';
import { ROUTES } from '@/lib/shared/config/routes';
import { useInfiniteSentinel } from '@/lib/shared/lib/hooks';
import { EmptyState, LoadMoreFooter, PageState } from '@/lib/shared/ui/state';
import {
  CourierShiftListItem,
  CourierShiftListSkeleton,
} from '@/lib/widgets/courier-shift-list-item';
import {
  DateFilters,
  DEFAULT_TOOLBAR_FILTERS,
  FiltersToolbar,
  type ToolbarFilters,
} from '@/lib/widgets/filters-toolbar';

import {
  formatShiftMonthLabel,
  getShiftMonthKey,
  hasActiveDateFilters,
  toShiftsDateQuery,
} from '../lib/courier-shifts-filters';

const PAGE_SIZE = 20;

type ListStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

function mergeShiftsById(
  current: CourierShiftHistoryItem[],
  next: CourierShiftHistoryItem[],
): CourierShiftHistoryItem[] {
  const seen = new Set(current.map((shift) => shift.id));
  return [...current, ...next.filter((shift) => !seen.has(shift.id))];
}

export function CourierShiftsPage() {
  const [filters, setFilters] = useState<ToolbarFilters>(DEFAULT_TOOLBAR_FILTERS);
  const [currentShift, setCurrentShift] =
    useState<CourierShiftHistoryItem | null>(null);
  const [previousShifts, setPreviousShifts] = useState<CourierShiftHistoryItem[]>(
    [],
  );
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [listStatus, setListStatus] = useState<ListStatus>('idle');
  const [loadMoreStatus, setLoadMoreStatus] = useState<ListStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const dateQuery = useMemo(() => toShiftsDateQuery(filters), [filters]);
  const hasMore = totalPages > 0 && page < totalPages;
  const filtersActive = hasActiveDateFilters(filters);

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
        const data = await getMyShiftsPaginatedRequest({
          page: nextPage,
          limit: PAGE_SIZE,
          ...dateQuery,
        });

        setCurrentShift(data.currentShift);
        setPreviousShifts((current) =>
          mode === 'append' ? mergeShiftsById(current, data.items) : data.items,
        );
        setPage(data.page);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setListStatus('succeeded');
        setLoadMoreStatus(mode === 'append' ? 'succeeded' : 'idle');
      } catch {
        if (mode === 'append') {
          setLoadMoreStatus('failed');
          setLoadMoreError('Не удалось загрузить ещё смены');
          return;
        }

        setListStatus('failed');
        setError('Не удалось загрузить смены');
      }
    },
    [dateQuery],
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

  const groupedPreviousShifts = useMemo(() => {
    const groups: { key: string; label: string; shifts: CourierShiftHistoryItem[] }[] =
      [];

    for (const shift of previousShifts) {
      const key = getShiftMonthKey(shift.startAt);
      const lastGroup = groups[groups.length - 1];

      if (lastGroup?.key === key) {
        lastGroup.shifts.push(shift);
        continue;
      }

      groups.push({
        key,
        label: formatShiftMonthLabel(shift.startAt),
        shifts: [shift],
      });
    }

    return groups;
  }, [previousShifts]);

  const isEmpty =
    listStatus === 'succeeded' && !currentShift && previousShifts.length === 0;
  const visibleTotal =
    listStatus === 'succeeded' || previousShifts.length > 0 || currentShift
      ? total + (currentShift ? 1 : 0)
      : undefined;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <FiltersToolbar
        alwaysOpenFilters
        backHref={ROUTES.profile}
        filters={filters}
        filtersControls={
          <DateFilters
            filters={filters}
            layout="inline"
            onFiltersChange={setFilters}
            showDateFilterBy={false}
            showPresets={false}
          />
        }
        mobileFilterPanel={
          <DateFilters
            filters={filters}
            layout="inline"
            onFiltersChange={setFilters}
            showDateFilterBy={false}
            showPresets={false}
          />
        }
        onFiltersChange={setFilters}
        showSearch={false}
        title="Мои смены"
        total={visibleTotal}
      />

      <div className="relative z-0 min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
        {listStatus === 'idle' || (listStatus === 'loading' && !currentShift && previousShifts.length === 0) ? (
          <CourierShiftListSkeleton />
        ) : listStatus === 'failed' && !currentShift && previousShifts.length === 0 ? (
          <PageState tone="error">{error ?? 'Не удалось загрузить смены'}</PageState>
        ) : isEmpty ? (
          <EmptyState>
            {filtersActive ? 'Ничего не найдено' : 'Смен пока нет'}
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-4">
            {currentShift ? (
              <section className="flex flex-col gap-2">
                <h2 className="text-sm font-bold text-gray-900">Текущая смена</h2>
                <CourierShiftListItem
                  shift={currentShift}
                  isCurrent
                  routesCount={currentShift.routesCount}
                  incomeKopecks={currentShift.incomeKopecks}
                />
              </section>
            ) : null}

            {groupedPreviousShifts.length > 0 ? (
              <section className="flex flex-col gap-4">
                {groupedPreviousShifts.map((group) => (
                  <div key={group.key} className="flex flex-col gap-2">
                    <h2 className="text-sm font-bold text-gray-900 capitalize">
                      {group.label}
                    </h2>
                    <div className="flex flex-col gap-3">
                      {group.shifts.map((shift) => (
                        <CourierShiftListItem
                          key={shift.id}
                          shift={shift}
                          routesCount={shift.routesCount}
                          incomeKopecks={shift.incomeKopecks}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ) : currentShift ? (
              <EmptyState>
                {filtersActive
                  ? 'Закрытых смен за выбранный период нет'
                  : 'Предыдущих смен пока нет'}
              </EmptyState>
            ) : null}

            {previousShifts.length > 0 ? (
              <>
                <LoadMoreFooter
                  className="py-2"
                  error={loadMoreError}
                  loading={loadMoreStatus === 'loading'}
                  onRetry={handleLoadMore}
                  sentinelRef={sentinelRef}
                />
                {!hasMore &&
                loadMoreStatus !== 'loading' &&
                !loadMoreError ? (
                  <p className="pb-2 text-center text-sm text-gray-400">
                    Все смены загружены
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
