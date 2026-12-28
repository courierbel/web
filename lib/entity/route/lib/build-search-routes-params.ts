import type { SearchRoutesQuery } from '../model/types';

function toIsoDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function appendDateParam(
  params: Record<string, string | number>,
  key: keyof SearchRoutesQuery,
  value: Date | string | undefined,
) {
  if (value != null) {
    params[key] = toIsoDate(value);
  }
}

export function buildSearchRoutesParams(
  query: SearchRoutesQuery = {},
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (query.page != null) {
    params.page = query.page;
  }

  if (query.limit != null) {
    params.limit = query.limit;
  }

  if (query.searchStr) {
    params.searchStr = query.searchStr;
  }

  appendDateParam(params, 'createdFrom', query.createdFrom);
  appendDateParam(params, 'createdTo', query.createdTo);
  appendDateParam(params, 'deliveryArrivalStartFrom', query.deliveryArrivalStartFrom);
  appendDateParam(params, 'deliveryArrivalStartTo', query.deliveryArrivalStartTo);
  appendDateParam(params, 'pickupArrivalStartFrom', query.pickupArrivalStartFrom);
  appendDateParam(params, 'pickupArrivalStartTo', query.pickupArrivalStartTo);
  appendDateParam(params, 'courierShiftStartFrom', query.courierShiftStartFrom);
  appendDateParam(params, 'courierShiftStartTo', query.courierShiftStartTo);

  return params;
}
