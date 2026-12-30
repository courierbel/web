import Link from 'next/link';
import { CalendarClock, ChevronRight } from 'lucide-react';

import type { CourierShiftHistoryItem } from '@/lib/entity/courier-presence';
import { formatRoutePrice } from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

import { formatShiftDuration } from '../lib/courier-home-format';
import { CourierPreviousShiftCardSkeleton } from './courier-home-skeletons';

type CourierPreviousShiftCardProps = {
  shift: CourierShiftHistoryItem | null;
  loading?: boolean;
  failed?: boolean;
};

export function CourierPreviousShiftCard({
  shift,
  loading = false,
  failed = false,
}: CourierPreviousShiftCardProps) {
  if (loading) {
    return <CourierPreviousShiftCardSkeleton />;
  }

  const href = shift
    ? ROUTES.shift(shift.id, { startAt: shift.startAt, endAt: shift.endAt })
    : null;

  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-control bg-primary-tint text-primary">
            <CalendarClock className="size-4" strokeWidth={2.25} />
          </span>
          <h2 className="text-sm font-bold text-gray-900">
            Итоги предыдущей смены
          </h2>
        </div>
        {href ? <ChevronRight className="size-4 shrink-0 text-gray-400" /> : null}
      </div>

      {failed && !shift ? (
        <p className="mt-4 text-sm text-gray-500">
          Не удалось загрузить итоги смены
        </p>
      ) : shift ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div>
            <p className="text-2xs font-bold tracking-label text-gray-400 uppercase">
              Доход
            </p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">
              {formatRoutePrice(shift.incomeKopecks)}
            </p>
          </div>
          <div>
            <p className="text-2xs font-bold tracking-label text-gray-400 uppercase">
              Заказы
            </p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">
              {shift.routesCount}
            </p>
          </div>
          <div>
            <p className="text-2xs font-bold tracking-label text-gray-400 uppercase">
              Время
            </p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">
              {formatShiftDuration(shift.startAt, shift.endAt)}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-gray-500">Смен ещё не было</p>
      )}
    </>
  );

  if (!href) {
    return (
      <section className="rounded-card-lg bg-background p-4 shadow-card">{body}</section>
    );
  }

  return (
    <Link
      className="block rounded-card-lg bg-background p-4 shadow-card transition hover:shadow-raised"
      href={href}
    >
      {body}
    </Link>
  );
}
