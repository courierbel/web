import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { ROUTES } from '@/lib/shared/config/routes';

import {
  DEFAULT_DELIVERIES_TOOLBAR_FILTERS,
  type DeliveriesDateFilterBy,
  type DeliveriesToolbarFilters,
} from './deliveries-filters';

const DATE_FILTER_BY_VALUES: DeliveriesDateFilterBy[] = ['created', 'pickup', 'deliver'];

export const DELIVERIES_FILTER_QUERY_KEYS = [
  'search',
  'dateFilterBy',
  'dateFrom',
  'dateTo',
] as const;

function isDateFilterBy(value: string | null): value is DeliveriesDateFilterBy {
  return value != null && DATE_FILTER_BY_VALUES.includes(value as DeliveriesDateFilterBy);
}

function isDateInputValue(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  );
}

export function parseDeliveriesFiltersFromSearchParams(
  searchParams: URLSearchParams,
): DeliveriesToolbarFilters {
  const filters: DeliveriesToolbarFilters = {
    ...DEFAULT_DELIVERIES_TOOLBAR_FILTERS,
  };

  const search = searchParams.get('search');

  if (search != null) {
    filters.search = search;
  }

  const dateFilterBy = searchParams.get('dateFilterBy');

  if (isDateFilterBy(dateFilterBy)) {
    filters.dateFilterBy = dateFilterBy;
  }

  if (searchParams.has('dateFrom')) {
    const dateFrom = searchParams.get('dateFrom');
    filters.dateFrom = dateFrom && isDateInputValue(dateFrom) ? dateFrom : null;
  }

  if (searchParams.has('dateTo')) {
    const dateTo = searchParams.get('dateTo');
    filters.dateTo = dateTo && isDateInputValue(dateTo) ? dateTo : null;
  }

  return filters;
}

export function serializeDeliveriesFiltersToSearchParams(
  filters: DeliveriesToolbarFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  const defaults = DEFAULT_DELIVERIES_TOOLBAR_FILTERS;

  if (filters.search.trim()) {
    params.set('search', filters.search.trim());
  }

  if (filters.dateFilterBy !== defaults.dateFilterBy) {
    params.set('dateFilterBy', filters.dateFilterBy);
  }

  if (filters.dateFrom !== defaults.dateFrom) {
    params.set('dateFrom', filters.dateFrom ?? '');
  }

  if (filters.dateTo !== defaults.dateTo) {
    params.set('dateTo', filters.dateTo ?? '');
  }

  return params;
}

export function pickDeliveriesFiltersSearchParams(
  searchParams: URLSearchParams,
): URLSearchParams {
  const params = new URLSearchParams();

  for (const key of DELIVERIES_FILTER_QUERY_KEYS) {
    if (searchParams.has(key)) {
      params.set(key, searchParams.get(key) ?? '');
    }
  }

  return params;
}

export function buildDeliveriesFiltersQueryString(searchParams: URLSearchParams): string {
  return pickDeliveriesFiltersSearchParams(searchParams).toString();
}

export function buildDashboardHrefWithFilters(searchParams: URLSearchParams): string {
  const query = buildDeliveriesFiltersQueryString(searchParams);

  return query ? `${ROUTES.dashboard}?${query}` : ROUTES.dashboard;
}

export function buildDeliveryDetailHref(
  routeId: number | string,
  searchParams: URLSearchParams,
): string {
  const query = buildDeliveriesFiltersQueryString(searchParams);
  const base = ROUTES.delivery(routeId);

  return query ? `${base}?${query}` : base;
}

export function useDeliveriesToolbarFiltersUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseDeliveriesFiltersFromSearchParams(searchParams),
    [searchParams],
  );

  const setFilters = useCallback(
    (next: DeliveriesToolbarFilters | ((prev: DeliveriesToolbarFilters) => DeliveriesToolbarFilters)) => {
      const resolved = typeof next === 'function' ? next(filters) : next;
      const params = serializeDeliveriesFiltersToSearchParams(resolved);
      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  return { filters, setFilters };
}
