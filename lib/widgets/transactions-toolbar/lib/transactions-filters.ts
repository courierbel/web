import type { ListTransactionsParams } from '@/lib/entity/transaction';

export type TransactionsToolbarFilters = {
  /** YYYY-MM-DD */
  dateFrom: string | null;
  /** YYYY-MM-DD */
  dateTo: string | null;
  search: string;
  userId: number | null;
};

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayDateInputValue(): string {
  return toDateInputValue(new Date());
}

export const DEFAULT_TRANSACTIONS_TOOLBAR_FILTERS: TransactionsToolbarFilters = {
  search: '',
  dateFrom: null,
  dateTo: null,
  userId: null,
};

export function applyDatePreset(
  preset: 'today' | 'yesterday' | 'all',
): Pick<TransactionsToolbarFilters, 'dateFrom' | 'dateTo'> {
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

export function toListTransactionsQuery(
  filters: TransactionsToolbarFilters,
  page = 1,
  limit = 20,
): ListTransactionsParams {
  const query: ListTransactionsParams = {
    page,
    limit,
  };

  const trimmedSearch = filters.search.trim();

  if (trimmedSearch) {
    query.searchStr = trimmedSearch;
  }

  if (filters.dateFrom) {
    query.createdFrom = parseDateInputValue(filters.dateFrom);
  }

  if (filters.dateTo) {
    const end = parseDateInputValue(filters.dateTo);
    end.setHours(23, 59, 59, 999);
    query.createdTo = end;
  }

  if (filters.userId != null) {
    query.userId = filters.userId;
  }

  return query;
}
