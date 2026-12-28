'use client';

import { useState } from 'react';
import { ChevronRight, Coffee, LoaderCircle, Play } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { updateMyShiftStatus } from '@/lib/entity/courier-presence';
import {
  fetchCourierCompletedRoutesRequest,
  fetchCourierInProgressRoutesRequest,
  formatRoutePrice,
  sumCourierRewardKopecks,
} from '@/lib/entity/route';
import type { CourierShiftStatus } from '@/lib/entity/user';
import { Button, IconButton } from '@/lib/shared/ui/button';
import { ConfirmModal } from '@/lib/shared/ui/modal';

type CourierShiftControlsProps = {
  mode: 'start' | 'break-toggle' | 'end';
  className?: string;
};

export function CourierShiftControls({
  mode,
  className,
}: CourierShiftControlsProps) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [endOpen, setEndOpen] = useState(false);
  const [endSummary, setEndSummary] = useState<{
    done: number;
    inProgress: number;
    incomeKopecks: number;
  } | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  if (profile?.role !== 'COURIER') {
    return null;
  }

  const shiftStatus = profile.courier.courierPresence.shiftStatus;
  const lastShift = profile.courier.lastShift;

  const changeStatus = async (next: CourierShiftStatus) => {
    setError(null);
    setLoading(true);
    try {
      await dispatch(updateMyShiftStatus(next)).unwrap();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Не удалось обновить статус смены');
    } finally {
      setLoading(false);
    }
  };

  const openEndShift = async () => {
    setError(null);
    setEndOpen(true);
    setSummaryLoading(true);
    try {
      const [completed, inProgress] = await Promise.all([
        lastShift?.startAt
          ? fetchCourierCompletedRoutesRequest({
              courierShiftStartFrom: lastShift.startAt,
            })
          : Promise.resolve([]),
        fetchCourierInProgressRoutesRequest(),
      ]);
      setEndSummary({
        done: completed.length,
        inProgress: inProgress.length,
        incomeKopecks: sumCourierRewardKopecks(completed),
      });
    } catch {
      setEndSummary({ done: 0, inProgress: 0, incomeKopecks: 0 });
    } finally {
      setSummaryLoading(false);
    }
  };

  const confirmEndShift = async () => {
    await changeStatus('OFFLINE');
    setEndOpen(false);
  };

  if (mode === 'start') {
    if (shiftStatus !== 'OFFLINE') {
      return null;
    }

    return (
      <div className={className}>
        <button
          className="flex min-h-cta w-full items-center gap-3 rounded-card bg-primary p-5 text-left shadow-raised transition hover:bg-primary-dark disabled:opacity-90"
          disabled={loading}
          onClick={() => void changeStatus('ONLINE')}
          type="button"
        >
          <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-white">
            {loading ? (
              <LoaderCircle className="size-6 animate-spin text-primary" />
            ) : (
              <Play className="size-6 text-primary" strokeWidth={2.5} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-white">
              {loading ? 'Запускаем...' : 'Начать смену'}
            </p>
            <p className="text-sm font-normal text-white/88">
              Выйти на линию и принимать заказы
            </p>
          </div>
          <ChevronRight className="size-5 shrink-0 text-white" strokeWidth={2.25} />
        </button>
        {error ? <p className="mt-2 text-xs text-error">{error}</p> : null}
      </div>
    );
  }

  if (mode === 'break-toggle') {
    if (shiftStatus !== 'ONLINE' && shiftStatus !== 'BREAK') {
      return null;
    }

    const next: CourierShiftStatus = shiftStatus === 'ONLINE' ? 'BREAK' : 'ONLINE';
    const label =
      shiftStatus === 'ONLINE' ? 'На перерыв' : 'Вернуться на линию';

    return (
      <div className={className}>
        <IconButton
          aria-label={label}
          disabled={loading}
          onClick={() => void changeStatus(next)}
          size="md"
        >
          {loading ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : shiftStatus === 'ONLINE' ? (
            <Coffee className="size-4" />
          ) : (
            <Play className="size-4" />
          )}
        </IconButton>
        {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
      </div>
    );
  }

  if (shiftStatus !== 'ONLINE' && shiftStatus !== 'BREAK') {
    return null;
  }

  let summaryText: string | undefined;
  if (summaryLoading) {
    summaryText = 'Считаем итоги смены...';
  } else if (endSummary) {
    summaryText = `Выполнено: ${endSummary.done}. В работе: ${endSummary.inProgress}. Доход: ${formatRoutePrice(endSummary.incomeKopecks)}.`;
  }

  return (
    <div className={className}>
      <Button
        type="button"
        size="md"
        variant="danger"
        className="w-full"
        disabled={loading}
        onClick={() => void openEndShift()}
      >
        Завершить смену
      </Button>
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}

      <ConfirmModal
        open={endOpen}
        onClose={() => {
          if (!loading) {
            setEndOpen(false);
          }
        }}
        onConfirm={() => void confirmEndShift()}
        title="Завершить смену?"
        description={summaryText}
        confirmLabel="Завершить"
        danger
        loading={loading || summaryLoading}
      />
    </div>
  );
}
