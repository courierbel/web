import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type { RouteToZone, Waypoint } from '@/lib/entity/route';

const DEFAULT_LOCATION: YMapLocationRequest = {
  center: [27.561831, 53.902284],
  zoom: 11,
};

function collectMapCoordinates(
  waypoints: Waypoint[],
  routeToZones?: RouteToZone[],
): [number, number][] {
  const coordinates: [number, number][] = waypoints.map((waypoint) => [
    waypoint.longitude,
    waypoint.latitude,
  ]);

  for (const routeToZone of routeToZones ?? []) {
    for (const point of routeToZone.path ?? []) {
      coordinates.push([point[0], point[1]]);
    }
  }

  return coordinates;
}

export function getRouteToZonePaths(routeToZones?: RouteToZone[]): [number, number][][] {
  if (!routeToZones?.length) {
    return [];
  }

  return routeToZones
    .map((routeToZone) =>
      (routeToZone.path ?? []).map((point) => [point[0], point[1]] as [number, number]),
    )
    .filter((path) => path.length > 1);
}

export function getRouteMapLocation(
  waypoints: Waypoint[],
  routeToZones?: RouteToZone[],
): YMapLocationRequest {
  const coordinates = collectMapCoordinates(waypoints, routeToZones);

  if (coordinates.length === 0) {
    return DEFAULT_LOCATION;
  }

  if (coordinates.length === 1) {
    return {
      center: coordinates[0],
      zoom: 14,
    };
  }

  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);

  return {
    bounds: [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ],
  };
}

export function getRouteLineCoordinates(waypoints: Waypoint[]): [number, number][] {
  return waypoints.map((waypoint) => [waypoint.longitude, waypoint.latitude]);
}
