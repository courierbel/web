'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  getMyShiftsPaginatedRequest,
  type CourierShiftHistoryItem,
} from '@/lib/entity/courier-presence';
import {
  fetchCourierCompletedRoutesPaginatedRequest,
  type Route,
} from '@/lib/entity/route';

const RECENT_COMPLETED_LIMIT = 3;

type SummaryStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

type UseCourierShiftSummaryParams = {
  enabled: boolean;
  isOnShift: boolean;
};

export function useCourierShiftSummary({
  enabled,
  isOnShift,
}: UseCourierShiftSummaryParams) {
  const [status, setStatus] = useState<SummaryStatus>('loading');
  const [currentShift, setCurrentShift] =
    useState<CourierShiftHistoryItem | null>(null);
  const [previousShift, setPreviousShift] =
    useState<CourierShiftHistoryItem | null>(null);
  const [recentCompleted, setRecentCompleted] = useState<Route[]>([]);

  const refresh = useCallback(async () => {
    if (!enabled) {
      return;
    }

    try {
      const data = await getMyShiftsPaginatedRequest({ page: 1, limit: 1 });
      setCurrentShift(data.currentShift);
      setPreviousShift(data.items[0] ?? null);

      const currentStartAt = data.currentShift?.startAt;
      if (isOnShift && currentStartAt) {
        const completed = await fetchCourierCompletedRoutesPaginatedRequest({
          page: 1,
          limit: RECENT_COMPLETED_LIMIT,
          courierShiftStartFrom: currentStartAt,
        });
        setRecentCompleted(completed.items);
      } else {
        setRecentCompleted([]);
      }

      setStatus('succeeded');
    } catch {
      setCurrentShift(null);
      setPreviousShift(null);
      setRecentCompleted([]);
      setStatus('failed');
    }
  }, [enabled, isOnShift]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    status,
    currentShift,
    previousShift,
    recentCompleted,
    refresh,
  };
}
