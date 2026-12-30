import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';

export type DashboardMetric = {
  id: string;
  eyebrow: string;
  label: string;
  value: string;
  icon: LucideIcon;
  tintClass: string;
  tintBgClass: string;
};

export type MetricsGridProps = {
  metrics: DashboardMetric[];
};

export function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map(({ id, eyebrow, label, value, icon: Icon, tintClass, tintBgClass }) => (
        <div key={id} className="rounded-card-lg bg-background p-3 shadow-raised">
          <div className="flex items-center justify-between gap-2">
            <div
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-control',
                tintBgClass,
              )}
            >
              <Icon className={cn('size-5', tintClass)} strokeWidth={2.25} />
            </div>
            <p
              className={cn(
                'truncate text-right text-xs font-bold tracking-label uppercase',
                tintClass,
              )}
            >
              {eyebrow}
            </p>
          </div>
          <p className="mt-3 text-4xl leading-none font-bold tracking-tight text-heading">
            {value}
          </p>
          <p className="mt-1 text-sm text-gray-500">{label}</p>
        </div>
      ))}
    </div>
  );
}
