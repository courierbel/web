'use client';

import { useEffect, useState } from 'react';
import { Clock3, Package, Wallet } from 'lucide-react';

import { formatRoutePrice } from '@/lib/entity/route';
import { Skeleton } from '@/lib/shared/ui/skeleton';

import {
  formatDeliveriesCount,
  formatElapsedShift,
} from '../lib/courier-home-format';

type CourierShiftMetricExtra = {
  label: string;
  value: string;
};

type CourierShiftMetricsProps = {
  incomeKopecks: number;
  shiftStartedAt: string | null;
  completedCount?: number | null;
  extras?: CourierShiftMetricExtra[];
  loading?: boolean;
};

export function CourierShiftMetrics({
  incomeKopecks,
  shiftStartedAt,
  completedCount,
  extras = [],
  loading = false,
}: CourierShiftMetricsProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);

    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  const items = [
    {
      id: 'income',
      label: 'Доход сегодня',
      value: formatRoutePrice(incomeKopecks),
      icon: Wallet,
    },
    {
      id: 'elapsed',
      label: 'На линии',
      value: shiftStartedAt ? formatElapsedShift(shiftStartedAt, nowMs) : '—',
      icon: Clock3,
    },
    ...extras.map((extra, index) => ({
      id: `extra-${index}`,
      label: extra.label,
      value: extra.value,
      icon: Package,
    })),
  ];

  return (
    <div
      className={
        items.length > 3
          ? 'grid grid-cols-2 gap-3 lg:grid-cols-4'
          : items.length > 2
            ? 'grid grid-cols-2 gap-3 sm:grid-cols-3'
            : 'grid grid-cols-2 gap-3'
      }
    >
      {items.map(({ id, label, value, icon: Icon }) => (
        <div
          key={id}
          className="rounded-card-lg bg-background p-4 shadow-card"
        >
          <div className="flex items-center gap-2 text-gray-500">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
              <Icon className="size-4" strokeWidth={2.25} />
            </span>
            <p className="min-w-0 text-2xs leading-tight font-bold tracking-label uppercase">
              {label}
            </p>
          </div>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-28" />
          ) : (
            <p className="mt-3 text-2xl leading-none font-extrabold tracking-tight text-heading">
              {value}
            </p>
          )}
          {id === 'income' && completedCount !== undefined ? (
            loading || completedCount == null ? (
              <Skeleton className="mt-1.5 h-5 w-24" />
            ) : (
              <p className="mt-1.5 text-sm text-gray-500">
                {formatDeliveriesCount(completedCount)}
              </p>
            )
          ) : null}
        </div>
      ))}
    </div>
  );
}
