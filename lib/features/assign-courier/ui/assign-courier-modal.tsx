'use client';

import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';

import type { PublicUser } from '@/lib/entity/user';
import { getCourierShiftLabel } from '@/lib/entity/user/lib/courier-labels';
import { Button } from '@/lib/shared/ui/button';
import { FormField, Select } from '@/lib/shared/ui/input';
import { MissingValue } from '@/lib/shared/ui/MissingValue';
import { Modal } from '@/lib/shared/ui/modal';

import { getCourierBadges } from '../lib/courier-badges';
import { findCourierById, getCourierDisplayName } from '../lib/find-courier';
import { CourierStatusBadges } from './courier-status-badges';

type AssignCourierModalProps = {
  couriers: PublicUser[];
  couriersError: string | null;
  couriersStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  currentCourierId: number | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (courierId: number) => void;
  submitError?: string | null;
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
  isSubmitting = false,
  onClose,
  onConfirm,
  submitError = null,
}: AssignCourierModalProps) {
  const [draftCourierId, setDraftCourierId] = useState<number | null>(currentCourierId);

  useEffect(() => {
    if (isOpen) {
      setDraftCourierId(currentCourierId);
    }
  }, [currentCourierId, isOpen]);

  const isReassign = currentCourierId != null;
  const draftCourier = findCourierById(couriers, draftCourierId);
  const assignableCouriers = couriers.filter((user) => user.courier?.id != null);
  const canConfirm =
    !isSubmitting &&
    couriersStatus === 'succeeded' &&
    draftCourierId != null &&
    draftCourierId !== currentCourierId;

  return (
    <Modal
      description="Выберите курьера из списка и подтвердите назначение"
      footer={
        <>
          <Button disabled={isSubmitting} onClick={onClose} size="sm" variant="secondary">
            Отмена
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => {
              if (draftCourierId == null) {
                return;
              }
              onConfirm(draftCourierId);
            }}
            size="sm"
          >
            {isSubmitting ? 'Сохранение...' : 'Подтвердить'}
          </Button>
        </>
      }
      mobile="sheet"
      onClose={onClose}
      open={isOpen}
      title={isReassign ? 'Переназначить курьера' : 'Назначить курьера'}
    >
      <div className="space-y-4">
        {currentCourierId ? (
          <div className="rounded-control bg-gray-50 px-3 py-2.5 text-xs text-gray-500">
            Сейчас:{' '}
            <span className="font-bold text-gray-900">
              {getCourierDisplayName(findCourierById(couriers, currentCourierId)) ?? (
                <MissingValue missingNote={`курьер #${currentCourierId}`} />
              )}
            </span>
          </div>
        ) : null}

        <FormField label="Курьер">
          {({ id }) => (
            <Select
              disabled={couriersStatus === 'loading' || isSubmitting}
              id={id}
              onChange={(event) =>
                setDraftCourierId(event.target.value ? Number(event.target.value) : null)
              }
              value={draftCourierId ?? ''}
            >
              <option value="">Выберите курьера</option>
              {assignableCouriers.map((user) => {
                const optionId = user.courier!.id;

                return (
                  <option key={user.id} value={optionId}>
                    {getCourierOptionLabel(user)}
                  </option>
                );
              })}
            </Select>
          )}
        </FormField>

        {draftCourier ? (
          <div className="flex items-center gap-3 rounded-control border border-primary/10 bg-primary-tint px-3 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-primary shadow-card">
              <UserRound className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-gray-900">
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
          <p className="text-xs text-error">{couriersError}</p>
        ) : null}

        {couriersStatus === 'succeeded' && assignableCouriers.length === 0 ? (
          <p className="text-xs text-gray-500">Нет доступных курьеров</p>
        ) : null}

        {submitError ? <p className="text-xs text-error">{submitError}</p> : null}
      </div>
    </Modal>
  );
}
