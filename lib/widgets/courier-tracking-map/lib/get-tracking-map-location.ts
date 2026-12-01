import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type { CourierLocationPoint } from '@/lib/entity/courier-tracking';

import type { MapPointGroup } from './group-routes-into-map-points';

const DEFAULT_LOCATION: YMapLocationRequest = {
  center: [27.561831, 53.902284],
  zoom: 11,
};

type MapPoint = {
  latitude: number;
  longitude: number;
};

export function getTrackingMapLocation(
  locations: CourierLocationPoint[],
  mapPoints: MapPointGroup[] = [],
): YMapLocationRequest {
  const points: MapPoint[] = [
    ...locations.map((point) => ({
      latitude: point.latitude,
      longitude: point.longitude,
    })),
    ...mapPoints.map((point) => ({
      latitude: point.latitude,
      longitude: point.longitude,
    })),
  ];

  if (points.length === 0) {
    return DEFAULT_LOCATION;
  }

  if (points.length === 1) {
    return {
      center: [points[0].longitude, points[0].latitude],
      zoom: 14,
    };
  }

  const longitudes = points.map((point) => point.longitude);
  const latitudes = points.map((point) => point.latitude);

  return {
    bounds: [
      [Math.min(...longitudes), Math.min(...latitudes)],
      [Math.max(...longitudes), Math.max(...latitudes)],
    ],
  };
}
