import type { Route } from '../model/types';

import { fetchRouteRequest } from './get-route';

export async function fetchRoutesByIdsRequest(ids: number[]): Promise<Route[]> {
  if (ids.length === 0) {
    return [];
  }

  return Promise.all(ids.map((id) => fetchRouteRequest(id)));
}
