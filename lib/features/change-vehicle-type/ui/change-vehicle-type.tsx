'use client';

import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { updateMyVehicleType } from '@/lib/entity/courier-presence';
import {
  getCourierVehicleLabel,
  type CourierViehicleType,
} from '@/lib/entity/user';
import { Select } from '@/lib/shared/ui/input';

const VEHICLE_OPTIONS: CourierViehicleType[] = ['CAR', 'BIKE', 'FOOT'];

type ChangeVehicleTypeProps = {
  className?: string;
};

export function ChangeVehicleType({ className }: ChangeVehicleTypeProps) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (profile?.role !== 'COURIER') {
    return null;
  }

  const current = profile.courier.courierPresence.vehicleType;

  const handleChange = async (value: string) => {
    const next = value as CourierViehicleType;
    if (next === current) {
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await dispatch(updateMyVehicleType(next)).unwrap();
    } catch (err) {
      setError(
        typeof err === 'string' ? err : 'Не удалось обновить тип транспорта',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-medium text-gray-500">
        Транспорт
      </label>
      <Select
        value={current}
        disabled={loading}
        onChange={(event) => void handleChange(event.target.value)}
      >
        {VEHICLE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {getCourierVehicleLabel(option)}
          </option>
        ))}
      </Select>
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </div>
  );
}
