'use client';

import { useState } from 'react';

import { useAppDispatch } from '@/lib/app/store/hooks';
import {
  fetchCourierByUserId,
  getCourierCompensationLabel,
  updateCourierCompensationTypeRequest,
  type CourierCompensationType,
} from '@/lib/entity/user';
import { Select } from '@/lib/shared/ui/input';

const COMPENSATION_OPTIONS: CourierCompensationType[] = ['PERCENT', 'SALARY'];

type ChangeCourierCompensationTypeProps = {
  userId: number;
  compensationType: CourierCompensationType | null | undefined;
};

export function ChangeCourierCompensationType({
  userId,
  compensationType,
}: ChangeCourierCompensationTypeProps) {
  const dispatch = useAppDispatch();
  const current = compensationType ?? 'PERCENT';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (value: string) => {
    const next = value as CourierCompensationType;
    if (next === current) {
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await updateCourierCompensationTypeRequest(userId, next);
      await dispatch(fetchCourierByUserId(userId)).unwrap();
    } catch {
      setError('Не удалось обновить тип расчёта');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-500">
        Тип расчёта
      </label>
      <Select
        disabled={loading}
        onChange={(event) => void handleChange(event.target.value)}
        value={current}
      >
        {COMPENSATION_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {getCourierCompensationLabel(option)}
          </option>
        ))}
      </Select>
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </div>
  );
}
