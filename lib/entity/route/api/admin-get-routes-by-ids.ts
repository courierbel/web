import type { Route } from '../model/types';

import { fetchAdminRouteRequest } from './admin-get-route';

export async function fetchAdminRoutesByIdsRequest(ids: number[]): Promise<Route[]> {
  if (ids.length === 0) {
    return [];
  }

  return Promise.all(ids.map((id) => fetchAdminRouteRequest(id)));
}
