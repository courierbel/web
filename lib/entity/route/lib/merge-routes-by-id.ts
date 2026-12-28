import type { Route } from '../model/types';

export function mergeRoutesById(...routeLists: Route[][]): Route[] {
  const routesById = new Map<number, Route>();

  for (const routes of routeLists) {
    for (const route of routes) {
      if (!routesById.has(route.id)) {
        routesById.set(route.id, route);
      }
    }
  }

  return Array.from(routesById.values());
}
