'use client';

import { useEffect, useState } from 'react';

import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { formatRoutePrice } from '@/lib/entity/route';
import {
  getCourierShiftBadgeTone,
  getCourierShiftLabel,
  type CourierShiftStatus,
} from '@/lib/entity/user';
import { Badge } from '@/lib/shared/ui/badge';

type CourierShiftHeaderProps = {
  shiftStatus: CourierShiftStatus;
  shiftStartedAt: string | null;
  incomeKopecks: number;
};

function formatElapsed(startedAt: string, nowMs: number): string {
  const start = new Date(startedAt).getTime();
  if (!Number.isFinite(start)) {
    return '—';
  }

  const totalMinutes = Math.max(0, Math.floor((nowMs - start) / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours <= 0) {
    return `${minutes} мин`;
  }

  return `${hours} ч ${minutes} мин`;
}

export function CourierShiftHeader({
  shiftStatus,
  shiftStartedAt,
  incomeKopecks,
}: CourierShiftHeaderProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);

    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-gray-200 bg-background px-3 py-2.5">
      <Badge tone={getCourierShiftBadgeTone(shiftStatus)}>
        {getCourierShiftLabel(shiftStatus)}
      </Badge>

      <p className="min-w-0 flex-1 text-sm text-gray-600">
        <span className="font-bold text-gray-900">
          {formatRoutePrice(incomeKopecks)}
        </span>
        <span className="text-gray-400"> · </span>
        <span className="whitespace-nowrap">
          На линии {shiftStartedAt ? formatElapsed(shiftStartedAt, nowMs) : '—'}
        </span>
      </p>

      <CourierShiftControls className="ml-auto" mode="break-toggle" />
    </div>
  );
}
