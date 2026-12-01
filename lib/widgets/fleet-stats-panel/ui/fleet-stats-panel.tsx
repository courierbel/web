'use client';

import { useEffect, useMemo, useState } from 'react';

import { useAppSelector } from '@/lib/app/store/hooks';
import { fetchInProgressRoutesCountRequest } from '@/lib/entity/route';
import {
  selectCouriers,
  selectCouriersStatus,
  useEnsureCouriers,
} from '@/lib/entity/user';

import { getCourierFleetStats } from '../lib/get-courier-fleet-stats';

type FleetStat = {
  value: number | null;
  label: string;
  accent?: 'default' | 'warning';
};

export function FleetStatsPanel() {
  useEnsureCouriers();
  const couriers = useAppSelector(selectCouriers);
  const couriersStatus = useAppSelector(selectCouriersStatus);
  const [inProgressCount, setInProgressCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const count = await fetchInProgressRoutesCountRequest();

        if (!cancelled) {
          setInProgressCount(count);
        }
      } catch (error) {
        console.error(error);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const courierStats = useMemo(
    () => getCourierFleetStats(couriers?.items ?? []),
    [couriers?.items],
  );

  const couriersReady = couriersStatus === 'succeeded';

  const stats: FleetStat[] = [
    {
      value: couriersReady ? courierStats.free : null,
      label: 'курьеров свободны',
    },
    {
      value: couriersReady ? courierStats.onBreak : null,
      label: 'на перерыве',
    },
    {
      value: couriersReady ? courierStats.inTransit : null,
      label: 'в пути',
    },
    { value: inProgressCount, label: 'доставок в работе' },
    { value: 2, label: 'требуют внимания', accent: 'warning' },
  ];

  return (
    <div className="flex items-center gap-6 overflow-x-auto px-6 py-3 text-sm">
      {stats.map((stat, index) => (
        <div key={stat.label} className="flex shrink-0 items-center gap-6">
          {index > 0 ? <span aria-hidden className="h-4 w-px bg-gray-200" /> : null}
          <p className="whitespace-nowrap text-gray-600">
            <span
              className={`mr-1.5 font-semibold ${
                stat.accent === 'warning' ? 'text-amber-600' : 'text-gray-900'
              }`}
            >
              {stat.value ?? '—'}
            </span>
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
