'use client';

import { useEffect, useState } from 'react';
import { Phone, User, UserPlus, UserRound } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { assignCourier } from '@/lib/entity/route';
import {
  selectCouriers,
  selectCouriersError,
  selectCouriersStatus,
  useEnsureCouriers,
} from '@/lib/entity/user';
import { Button, IconButton } from '@/lib/shared/ui/button';
import { SectionCard } from '@/lib/shared/ui/card';

import { getCourierBadges } from '../lib/courier-badges';
import { findCourierById, getCourierDisplayName } from '../lib/find-courier';
import { AssignCourierModal } from './assign-courier-modal';
import { CourierStatusBadges } from './courier-status-badges';

type AssignCourierPanelProps = {
  routeId: number;
  courierId: number | null;
};

export function AssignCourierPanel({ routeId, courierId }: AssignCourierPanelProps) {
  useEnsureCouriers();
  const dispatch = useAppDispatch();
  const couriers = useAppSelector(selectCouriers);
  const couriersStatus = useAppSelector(selectCouriersStatus);
  const couriersError = useAppSelector(selectCouriersError);
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(courierId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCourierId(courierId);
  }, [courierId]);

  const courierItems = couriers?.items ?? [];
  const selectedCourier = findCourierById(courierItems, selectedCourierId);
  const displayName = getCourierDisplayName(selectedCourier);
  const badges = getCourierBadges(selectedCourier);
  const isAssigned = selectedCourierId != null && displayName != null;

  const handleConfirm = async (nextCourierId: number) => {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const route = await dispatch(
        assignCourier({ routeId, courierId: nextCourierId }),
      ).unwrap();
      setSelectedCourierId(route.courierId);
      setIsModalOpen(false);
    } catch (error) {
      setSubmitError(
        typeof error === 'string' ? error : 'Не удалось назначить курьера',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SectionCard bodyClassName="p-3">
        {isAssigned ? (
          <div className="flex items-center gap-3 px-2.5 py-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary">
              <User className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-bold text-gray-900"
                title={displayName ?? undefined}
              >
                {displayName}
              </p>
              {badges.length > 0 ? (
                <div className="mt-1">
                  <CourierStatusBadges badges={badges} />
                </div>
              ) : (
                <p className="mt-1 text-2xs text-gray-500">Статус и транспорт не указаны</p>
              )}
            </div>

            {selectedCourier?.phone ? (
              <IconButton
                aria-label="Позвонить курьеру"
                href={`tel:${selectedCourier.phone}`}
                size="sm"
              >
                <Phone className="size-3.5" />
              </IconButton>
            ) : null}
          </div>
        ) : (
          <div className="flex items-start gap-3 px-2.5 py-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <UserRound className="size-4" />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-bold text-gray-900">Курьер не назначен</p>
              <p className="mt-0.5 text-xs leading-snug text-gray-500">
                Назначьте курьера, чтобы передать ему доставку
              </p>
            </div>
          </div>
        )}

        <div className="mt-2 border-t border-gray-100 pt-2">
          <Button onClick={() => setIsModalOpen(true)} size="sm" variant="ghost">
            <UserPlus className="size-3.5" />
            {isAssigned ? 'Переназначить' : 'Назначить курьера'}
          </Button>
        </div>
      </SectionCard>

      <AssignCourierModal
        couriers={courierItems}
        couriersError={couriersError}
        couriersStatus={couriersStatus}
        currentCourierId={selectedCourierId}
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (isSubmitting) {
            return;
          }
          setSubmitError(null);
          setIsModalOpen(false);
        }}
        onConfirm={handleConfirm}
        submitError={submitError}
      />
    </>
  );
}
