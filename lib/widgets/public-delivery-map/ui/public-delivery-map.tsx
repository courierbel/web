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
      return 'bg-sky-500';
    case 'DELIVERY':
      return 'bg-rose-500';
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
        className={`flex items-center justify-center bg-slate-100 text-sm text-slate-400 ${className ?? ''}`}
      >
        Укажите NEXT_PUBLIC_YANDEX_MAPS_API_KEY
      </div>
    );
  }

  if (!reactifiedApi) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-sm text-slate-400 ${className ?? ''}`}
      >
        Загрузка карты...
      </div>
    );
  }

  const { YMap, YMapDefaultFeaturesLayer, YMapDefaultSchemeLayer, YMapMarker } =
    reactifiedApi;

  return (
    <div className={className}>
      <YMap location={mapLocation}>
        <YMapDefaultSchemeLayer />
        <YMapDefaultFeaturesLayer />
        {waypoints.map((waypoint) => (
          <YMapMarker
            key={waypoint.id}
            coordinates={[waypoint.longitude, waypoint.latitude]}
          >
            <div
              aria-label={waypoint.waypointType ?? 'Точка'}
              className={`flex size-8 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full border-[3px] border-white text-white shadow-lg ${getPinClass(waypoint.waypointType)}`}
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
              className="flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-blue-500 text-white shadow-lg"
            >
              <Truck className="size-4" strokeWidth={2.5} />
            </div>
          </YMapMarker>
        ) : null}
      </YMap>
    </div>
  );
}
