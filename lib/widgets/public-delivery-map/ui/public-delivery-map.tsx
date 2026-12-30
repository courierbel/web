'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Truck } from 'lucide-react';
import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type {
  PublicCourierLocation,
  PublicTrackWaypoint,
  PublicTrackWaypointType,
} from '@/lib/entity/public-delivery-track';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

import { getPublicMapLocation } from '../lib/get-public-map-location';

type PublicDeliveryMapProps = {
  className?: string;
  courierLocation: PublicCourierLocation | null;
  recenterNonce?: number;
  waypoints: PublicTrackWaypoint[];
};

function getPinClass(waypointType: PublicTrackWaypointType | null): string {
  switch (waypointType) {
    case 'PICKUP':
    case 'RETURN':
      return 'bg-waypoint-pickup';
    case 'DELIVERY':
      return 'bg-waypoint-delivery';
    default:
      return 'bg-gray-400';
  }
}

export function PublicDeliveryMap({
  className,
  courierLocation,
  recenterNonce = 0,
  waypoints,
}: PublicDeliveryMapProps) {
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();
  const [mapLocation, setMapLocation] = useState<YMapLocationRequest>(() =>
    getPublicMapLocation(waypoints, null),
  );
  const hasFittedRef = useRef(false);
  const lastRecenterNonceRef = useRef(recenterNonce);

  useEffect(() => {
    const shouldRecenter = lastRecenterNonceRef.current !== recenterNonce;
    lastRecenterNonceRef.current = recenterNonce;

    if (hasFittedRef.current && !shouldRecenter) {
      return;
    }

    if (waypoints.length === 0) {
      return;
    }

    setMapLocation(getPublicMapLocation(waypoints, courierLocation));
    hasFittedRef.current = true;
  }, [courierLocation, recenterNonce, waypoints]);

  if (!YANDEX_MAPS_API_KEY) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 text-sm text-gray-500 ${className ?? ''}`}
      >
        Карта недоступна
      </div>
    );
  }

  if (!reactifiedApi) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 text-sm text-gray-500 ${className ?? ''}`}
      >
        Загрузка карты…
      </div>
    );
  }

  const { YMap, YMapDefaultFeaturesLayer, YMapDefaultSchemeLayer, YMapMarker } =
    reactifiedApi;

  return (
    <div className={className}>
      <YMap key={resolvedTheme} location={mapLocation} theme={resolvedTheme}>
        <YMapDefaultSchemeLayer theme={resolvedTheme} />
        <YMapDefaultFeaturesLayer />
        {waypoints.map((waypoint) => (
          <YMapMarker
            key={waypoint.id}
            coordinates={[waypoint.longitude, waypoint.latitude]}
          >
            <div
              aria-label={waypoint.waypointType ?? 'Точка'}
              className={`flex size-8 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full border-2 border-white text-white shadow-raised ${getPinClass(waypoint.waypointType)}`}
            >
              <MapPin className="size-4" strokeWidth={2.5} />
            </div>
          </YMapMarker>
        ))}
        {courierLocation ? (
          <YMapMarker
            key={`courier-${courierLocation.courierId}`}
            coordinates={[courierLocation.longitude, courierLocation.latitude]}
            zIndex={2}
          >
            <div
              aria-label="Курьер"
              className="flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-raised"
            >
              <Truck className="size-4" strokeWidth={2.5} />
            </div>
          </YMapMarker>
        ) : null}
      </YMap>
    </div>
  );
}
