import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type { LonLat, RouteToZone, Waypoint, WaypointToZone } from '@/lib/entity/route';
import { Palette, readCssColor } from '@/lib/shared/config/palette';

const DEFAULT_LOCATION: YMapLocationRequest = {
  center: [27.561831, 53.902284],
  zoom: 11,
};

export type RoutePathSegment = {
  path: [number, number][];
  zoneName: string;
};

function isLonLat(point: LonLat | undefined): point is LonLat {
  return Array.isArray(point) && point.length >= 2;
}

export function collectWaypointZonePaths(waypoints: Waypoint[]): RoutePathSegment[] {
  const deliveries = waypoints
    .filter((waypoint) => waypoint.waypointType === 'DELIVERY')
    .sort((a, b) => a.id - b.id);

  const segments: RoutePathSegment[] = [];

  for (const delivery of deliveries) {
    for (const zone of delivery.waypointToZones ?? []) {
      const path = (zone.path ?? [])
        .filter(isLonLat)
        .map((point) => [point[0], point[1]] as [number, number]);

      if (path.length > 1) {
        segments.push({
          path,
          zoneName: zone.zone.name,
        });
      }
    }
  }

  return segments;
}

function collectMapCoordinates(
  waypoints: Waypoint[],
  pathSegments: RoutePathSegment[],
  routeToZones?: RouteToZone[],
): [number, number][] {
  const coordinates: [number, number][] = waypoints.map((waypoint) => [
    waypoint.longitude,
    waypoint.latitude,
  ]);

  for (const segment of pathSegments) {
    coordinates.push(...segment.path);
  }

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
  pathSegments: RoutePathSegment[] = [],
): YMapLocationRequest {
  const coordinates = collectMapCoordinates(waypoints, pathSegments, routeToZones);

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

export function getZoneStrokeColor(zoneName: string): string {
  return zoneName === 'Outside'
    ? readCssColor('--zone-outside', Palette.zoneOutside)
    : readCssColor('--zone-inside', Palette.zoneInside);
}

export type { WaypointToZone };
