import type { ListCompleteRoutesParams } from '../model/types';

export type CompleteRoutesDateFilterBy =
  | 'created'
  | 'pickup'
  | 'deliver'
  | 'completed';

export type CompleteRoutesFilters = {
  dateFilterBy: CompleteRoutesDateFilterBy;
  dateFrom: string | null;
  dateTo: string | null;
  search: string;
  customerId: number | null;
  courierId: number | null;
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

function parseDateInputValue(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function appendDateRangeToQuery(
  query: ListCompleteRoutesParams,
  dateFilterBy: CompleteRoutesDateFilterBy,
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
    case 'completed':
      if (from) {
        query.courierShiftStartFrom = from;
      }
      if (to) {
        query.courierShiftStartTo = to;
      }
      break;
  }
}

export function toCompleteRoutesQuery(
  filters: CompleteRoutesFilters,
  page = 1,
  limit = 20,
): ListCompleteRoutesParams {
  const query: ListCompleteRoutesParams = {
    page,
    limit,
  };

  const trimmedSearch = filters.search.trim();

  if (trimmedSearch) {
    query.searchStr = trimmedSearch;
  }

  appendDateRangeToQuery(query, filters.dateFilterBy, filters.dateFrom, filters.dateTo);

  if (filters.customerId != null) {
    query.customerId = filters.customerId;
  }

  if (filters.courierId != null) {
    query.courierId = filters.courierId;
  }

  return query;
}
