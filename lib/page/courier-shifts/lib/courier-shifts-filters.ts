import type { ToolbarFilters } from '@/lib/widgets/filters-toolbar';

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

function parseDateInputValue(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

export function toShiftsDateQuery(filters: ToolbarFilters): {
  from?: string;
  to?: string;
} {
  return {
    ...(filters.dateFrom
      ? { from: startOfDay(parseDateInputValue(filters.dateFrom)).toISOString() }
      : {}),
    ...(filters.dateTo
      ? { to: endOfDay(parseDateInputValue(filters.dateTo)).toISOString() }
      : {}),
  };
}

export function hasActiveDateFilters(filters: ToolbarFilters): boolean {
  return Boolean(filters.dateFrom || filters.dateTo);
}

export function formatShiftMonthLabel(startAt: string): string {
  const date = new Date(startAt);
  const month = date.toLocaleDateString('ru-RU', { month: 'long' });
  return `${month} ${date.getFullYear()}`;
}

export function getShiftMonthKey(startAt: string): string {
  const date = new Date(startAt);
  return `${date.getFullYear()}-${date.getMonth()}`;
}
