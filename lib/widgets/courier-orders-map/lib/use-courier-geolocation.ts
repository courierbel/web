'use client';

import { useEffect, useState } from 'react';

import type { CourierGeoPosition } from './get-courier-map-location';

export function useCourierGeolocation() {
  const [position, setPosition] = useState<CourierGeoPosition | null>(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    let didFallback = false;

    const applyPosition = (nextPosition: GeolocationPosition) => {
      setPosition({
        latitude: nextPosition.coords.latitude,
        longitude: nextPosition.coords.longitude,
      });
    };

    const watchId = navigator.geolocation.watchPosition(
      applyPosition,
      (error) => {
        if (error.code !== error.TIMEOUT && error.code !== error.POSITION_UNAVAILABLE) {
          setPosition(null);
          return;
        }

        if (didFallback) {
          return;
        }

        didFallback = true;
        navigator.geolocation.getCurrentPosition(
          applyPosition,
          () => {
            setPosition(null);
          },
          {
            enableHighAccuracy: false,
            maximumAge: 60_000,
            timeout: 20_000,
          },
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 20_000,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  return position;
}
