import type { SearchRoutesQuery } from '@/lib/entity/route';

export type DeliveriesDateFilterBy = 'created' | 'pickup' | 'deliver';

export type DeliveriesToolbarFilters = {
  dateFilterBy: DeliveriesDateFilterBy;
  /** YYYY-MM-DD */
  dateFrom: string | null;
  /** YYYY-MM-DD */
  dateTo: string | null;
  search: string;
};

export const DATE_FILTER_BY_LABELS: Record<DeliveriesDateFilterBy, string> = {
  pickup: 'По забору',
  deliver: 'По доставке',
  created: 'По дате создания',
};

function startOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayDateInputValue(): string {
  return toDateInputValue(new Date());
}

export const DEFAULT_DELIVERIES_TOOLBAR_FILTERS: DeliveriesToolbarFilters = {
  search: '',
  dateFrom: getTodayDateInputValue(),
  dateTo: getTodayDateInputValue(),
  dateFilterBy: 'pickup',
};

export function applyDatePreset(
  preset: 'today' | 'yesterday' | 'all',
): Pick<DeliveriesToolbarFilters, 'dateFrom' | 'dateTo'> {
  if (preset === 'all') {
    return { dateFrom: null, dateTo: null };
  }

  const baseDate = new Date();

  if (preset === 'yesterday') {
    baseDate.setDate(baseDate.getDate() - 1);
  }

  const value = toDateInputValue(baseDate);

  return { dateFrom: value, dateTo: value };
}

function parseDateInputValue(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function formatShortDate(value: string): string {
  return parseDateInputValue(value).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatDateRangeLabel(dateFrom: string | null, dateTo: string | null): string {
  if (!dateFrom && !dateTo) {
    return 'Все даты';
  }

  if (dateFrom && dateTo) {
    if (dateFrom === dateTo) {
      const today = getTodayDateInputValue();
      const yesterday = toDateInputValue(
        new Date(new Date().setDate(new Date().getDate() - 1)),
      );

      if (dateFrom === today) {
        return `Сегодня, ${formatShortDate(dateFrom)}`;
      }

      if (dateFrom === yesterday) {
        return `Вчера, ${formatShortDate(dateFrom)}`;
      }

      return formatShortDate(dateFrom);
    }

    return `${formatShortDate(dateFrom)} – ${formatShortDate(dateTo)}`;
  }

  if (dateFrom) {
    return `С ${formatShortDate(dateFrom)}`;
  }

  return `До ${formatShortDate(dateTo!)}`;
}

function appendDateRangeToQuery(
  query: SearchRoutesQuery,
  dateFilterBy: DeliveriesDateFilterBy,
  dateFrom: string | null,
  dateTo: string | null,
) {
  const from = dateFrom ? startOfDay(parseDateInputValue(dateFrom)) : undefined;
  const to = dateTo ? endOfDay(parseDateInputValue(dateTo)) : undefined;

  if (!from && !to) {
    return;
  }

  switch (dateFilterBy) {
    case 'created':
      if (from) {
        query.createdFrom = from;
      }
      if (to) {
        query.createdTo = to;
      }
      break;
    case 'pickup':
      if (from) {
        query.pickupArrivalStartFrom = from;
      }
      if (to) {
        query.pickupArrivalStartTo = to;
      }
      break;
    case 'deliver':
      if (from) {
        query.deliveryArrivalStartFrom = from;
      }
      if (to) {
        query.deliveryArrivalStartTo = to;
      }
      break;
  }
}

export function toSearchRoutesQuery(filters: DeliveriesToolbarFilters): SearchRoutesQuery {
  const query: SearchRoutesQuery = {
    page: 1,
  };

  const trimmedSearch = filters.search.trim();

  if (trimmedSearch) {
    query.searchStr = trimmedSearch;
  }

  appendDateRangeToQuery(query, filters.dateFilterBy, filters.dateFrom, filters.dateTo);

  return query;
}
