'use client';

import { useEffect, useState } from 'react';

import {
  fetchCourierLocationRequest,
  type CourierLocationPoint,
} from '@/lib/entity/courier-tracking';

const POLL_INTERVAL_MS = 4_000;

export function useCourierLocation(courierId: number | null | undefined) {
  const [location, setLocation] = useState<CourierLocationPoint | null>(null);

  useEffect(() => {
    if (courierId == null) {
      setLocation(null);
      return;
    }

    let cancelled = false;
    let timeoutId: number | undefined;

    const poll = async () => {
      try {
        const nextLocation = await fetchCourierLocationRequest(courierId);

        if (!cancelled) {
          setLocation(nextLocation);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) {
          timeoutId = window.setTimeout(poll, POLL_INTERVAL_MS);
        }
      }
    };

    // void poll();

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [courierId]);

  return location;
}
