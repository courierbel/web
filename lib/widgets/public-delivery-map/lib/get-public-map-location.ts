import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type {
  PublicCourierLocation,
  PublicTrackWaypoint,
} from '@/lib/entity/public-delivery-track';

const DEFAULT_LOCATION: YMapLocationRequest = {
  center: [27.561831, 53.902284],
  zoom: 11,
};

export function getPublicMapLocation(
  waypoints: PublicTrackWaypoint[],
  courierLocation: PublicCourierLocation | null,
): YMapLocationRequest {
  const coordinates: [number, number][] = waypoints.map((waypoint) => [
    waypoint.longitude,
    waypoint.latitude,
  ]);

  if (courierLocation) {
    coordinates.push([courierLocation.longitude, courierLocation.latitude]);
  }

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
