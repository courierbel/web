'use client';

import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { updateMyShiftStatus } from '@/lib/entity/courier-presence';
import {
  fetchCourierCompletedRoutesRequest,
  fetchCourierInProgressRoutesRequest,
  formatRoutePrice,
  sumCourierRewardKopecks,
} from '@/lib/entity/route';
import type { CourierShiftStatus } from '@/lib/entity/user';
import { Button } from '@/lib/shared/ui/button';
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
        <Button
          type="button"
          size="lg"
          variant="primary"
          disabled={loading}
          onClick={() => void changeStatus('ONLINE')}
        >
          {loading ? 'Запускаем...' : 'Начать смену'}
        </Button>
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
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={loading}
          onClick={() => void changeStatus(next)}
        >
          {loading ? 'Обновляем...' : label}
        </Button>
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
