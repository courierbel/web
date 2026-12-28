export type DateFilterBy = 'created' | 'pickup' | 'deliver' | 'completed';

export type ToolbarFilters = {
  dateFilterBy: DateFilterBy;
  /** YYYY-MM-DD */
  dateFrom: string | null;
  /** YYYY-MM-DD */
  dateTo: string | null;
  search: string;
  customerId: number | null;
  courierId: number | null;
};

export const DATE_FILTER_BY_LABELS: Record<DateFilterBy, string> = {
  completed: 'По завершению',
  pickup: 'По забору',
  deliver: 'По доставке',
  created: 'По дате создания',
};

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayDateInputValue(): string {
  return toDateInputValue(new Date());
}

export const DEFAULT_TOOLBAR_FILTERS: ToolbarFilters = {
  search: '',
  dateFrom: null,
  dateTo: null,
  dateFilterBy: 'completed',
  customerId: null,
  courierId: null,
};

export function applyDatePreset(
  preset: 'today' | 'yesterday' | 'all',
): Pick<ToolbarFilters, 'dateFrom' | 'dateTo'> {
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
