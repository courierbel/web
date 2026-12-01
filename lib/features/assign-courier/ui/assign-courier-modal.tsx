'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, UserRound, X } from 'lucide-react';

import type { PublicUser } from '@/lib/entity/user';
import { getCourierShiftLabel } from '@/lib/entity/user/lib/courier-labels';
import { MissingValue } from '@/lib/shared/ui/MissingValue';

import { getCourierBadges } from '../lib/courier-badges';
import { findCourierById, getCourierDisplayName } from '../lib/find-courier';
import { CourierStatusBadges } from './courier-status-badges';

type AssignCourierModalProps = {
  couriers: PublicUser[];
  couriersError: string | null;
  couriersStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  currentCourierId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (courierId: number | null) => void;
};

const VEHICLE_SHORT: Record<string, string> = {
  CAR: 'Авто',
  BIKE: 'Мопед',
  FOOT: 'Пеший',
};

function getCourierOptionLabel(user: PublicUser): string {
  const name = user.courier?.title || user.phone;
  const presence = user.courier?.courierPresence;

  if (!presence) {
    return name;
  }

  return `${name} · ${VEHICLE_SHORT[presence.vehicleType] ?? presence.vehicleType} · ${getCourierShiftLabel(presence.shiftStatus)}`;
}

export function AssignCourierModal({
  couriers,
  couriersError,
  couriersStatus,
  currentCourierId,
  isOpen,
  onClose,
  onConfirm,
}: AssignCourierModalProps) {
  const [draftCourierId, setDraftCourierId] = useState<number | null>(currentCourierId);

  useEffect(() => {
    if (isOpen) {
      setDraftCourierId(currentCourierId);
    }
  }, [currentCourierId, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isReassign = currentCourierId != null;
  const draftCourier = findCourierById(couriers, draftCourierId);
  const canConfirm =
    couriersStatus === 'succeeded' &&
    draftCourierId !== currentCourierId &&
    (draftCourierId != null || currentCourierId != null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="Закрыть"
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        type="button"
      />

      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {isReassign ? 'Переназначить курьера' : 'Назначить курьера'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Выберите курьера из списка и подтвердите назначение
            </p>
          </div>
          <button
            aria-label="Закрыть"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            onClick={onClose}
            type="button"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          {currentCourierId ? (
            <div className="rounded-xl bg-gray-50 px-3 py-2.5 text-xs text-gray-500">
              Сейчас:{' '}
              <span className="font-medium text-gray-900">
                {getCourierDisplayName(findCourierById(couriers, currentCourierId)) ?? (
                  <MissingValue missingNote={`курьер #${currentCourierId}`} />
                )}
              </span>
            </div>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-700">Курьер</span>
            <div className="relative">
              <select
                className="h-10 w-full appearance-none rounded-xl border border-gray-200 bg-white py-2 pr-10 pl-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-50"
                disabled={couriersStatus === 'loading'}
                onChange={(event) =>
                  setDraftCourierId(event.target.value ? Number(event.target.value) : null)
                }
                value={draftCourierId ?? ''}
              >
                <option value="">— Не назначен —</option>
                {couriers.map((user) => {
                  const id = user.courier?.id ?? user.id;

                  return (
                    <option key={user.id} value={id}>
                      {getCourierOptionLabel(user)}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400" />
            </div>
          </label>

          {draftCourier ? (
            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                <UserRound className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {getCourierDisplayName(draftCourier)}
                </p>
                <div className="mt-1.5">
                  {getCourierBadges(draftCourier).length > 0 ? (
                    <CourierStatusBadges badges={getCourierBadges(draftCourier)} />
                  ) : (
                    <p className="truncate text-xs text-gray-500">{draftCourier.phone}</p>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {couriersStatus === 'loading' ? (
            <p className="text-xs text-gray-400">Загрузка списка курьеров...</p>
          ) : null}

          {couriersStatus === 'failed' ? (
            <p className="text-xs text-red-600">{couriersError}</p>
          ) : null}

          {couriersStatus === 'succeeded' && couriers.length === 0 ? (
            <p className="text-xs text-gray-500">Нет доступных курьеров</p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/80 px-5 py-4">
          <button
            className="inline-flex h-9 items-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            onClick={onClose}
            type="button"
          >
            Отмена
          </button>
          <button
            className="inline-flex h-9 items-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canConfirm}
            onClick={() => onConfirm(draftCourierId)}
            type="button"
          >
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  );
}
