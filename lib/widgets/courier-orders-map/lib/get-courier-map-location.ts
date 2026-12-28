import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type { CourierMapPointGroup } from './group-courier-map-points';

const DEFAULT_LOCATION: YMapLocationRequest = {
  center: [27.561831, 53.902284],
  zoom: 11,
};

export type CourierGeoPosition = {
  latitude: number;
  longitude: number;
};

type MapPoint = {
  latitude: number;
  longitude: number;
};

export function getCourierMapLocation(
  mapPoints: CourierMapPointGroup[],
  courierPosition: CourierGeoPosition | null = null,
): YMapLocationRequest {
  const points: MapPoint[] = [
    ...mapPoints.map((point) => ({
      latitude: point.latitude,
      longitude: point.longitude,
    })),
    ...(courierPosition ? [courierPosition] : []),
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
