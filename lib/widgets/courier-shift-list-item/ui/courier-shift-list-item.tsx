'use client';

import Link from 'next/link';

import type { CourierShiftView } from '@/lib/entity/courier-presence';
import { formatRoutePrice } from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { cn } from '@/lib/shared/lib/cn';
import { Badge } from '@/lib/shared/ui/badge';

type CourierShiftListItemProps = {
  shift: CourierShiftView;
  routesCount: number;
  incomeKopecks: number;
  isCurrent?: boolean;
};

function formatShiftRange(startAt: string, endAt: string | null): string {
  const start = new Date(startAt);
  const end = endAt ? new Date(endAt) : null;

  const dateLabel = start.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const startTime = start.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTime = end
    ? end.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'сейчас';

  return `${dateLabel} · ${startTime} – ${endTime}`;
}

export function CourierShiftListItem({
  shift,
  routesCount,
  incomeKopecks,
  isCurrent = false,
}: CourierShiftListItemProps) {
  const href = ROUTES.shift(shift.id, {
    startAt: shift.startAt,
    endAt: shift.endAt,
  });

  return (
    <Link href={href}>
      <div
        className={cn(
          'overflow-hidden rounded-card border p-4 shadow-card transition',
          isCurrent
            ? 'border-primary/30 bg-primary-tint hover:bg-primary-tint/80'
            : 'border-border bg-background hover:bg-gray-50',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-gray-900">
                Смена #{shift.id}
              </p>
              {isCurrent ? <Badge tone="success">Текущая</Badge> : null}
            </div>
            <p className="text-xs text-gray-500">
              {formatShiftRange(shift.startAt, shift.endAt)}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-gray-900">
              {formatRoutePrice(incomeKopecks)}
            </p>
            <p className="text-xs text-gray-500">{routesCount} заказов</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
