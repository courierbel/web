'use client';

import { useEffect, useState } from 'react';
import { Phone, User, UserPlus, UserRound } from 'lucide-react';

import { useAppSelector } from '@/lib/app/store/hooks';
import {
  selectCouriers,
  selectCouriersError,
  selectCouriersStatus,
  useEnsureCouriers,
} from '@/lib/entity/user';

import { getCourierBadges } from '../lib/courier-badges';
import { findCourierById, getCourierDisplayName } from '../lib/find-courier';
import { AssignCourierModal } from './assign-courier-modal';
import { CourierStatusBadges } from './courier-status-badges';

type AssignCourierPanelProps = {
  courierId: number | null;
};

const phoneButtonClassName =
  'flex size-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-300';

const actionButtonClassName =
  'inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900';

export function AssignCourierPanel({ courierId }: AssignCourierPanelProps) {
  useEnsureCouriers();
  const couriers = useAppSelector(selectCouriers);
  const couriersStatus = useAppSelector(selectCouriersStatus);
  const couriersError = useAppSelector(selectCouriersError);
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(courierId);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setSelectedCourierId(courierId);
  }, [courierId]);

  const courierItems = couriers?.items ?? [];
  const selectedCourier = findCourierById(courierItems, selectedCourierId);
  const displayName = getCourierDisplayName(selectedCourier);
  const badges = getCourierBadges(selectedCourier);
  const isAssigned = selectedCourierId != null && displayName != null;

  const handleConfirm = (nextCourierId: number | null) => {
    setSelectedCourierId(nextCourierId);
    setIsModalOpen(false);
  };

  return (
    <>
      <section className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        {isAssigned ? (
          <div className="flex items-center gap-3 px-2.5 py-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
              <User className="size-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-semibold text-gray-900"
                title={displayName ?? undefined}
              >
                {displayName}
              </p>
              {badges.length > 0 ? (
                <div className="mt-1">
                  <CourierStatusBadges badges={badges} />
                </div>
              ) : (
                <p className="mt-1 text-[11px] text-gray-500">Статус и транспорт не указаны</p>
              )}
            </div>

            <button
              aria-label="Позвонить курьеру"
              className={`${phoneButtonClassName} shrink-0 bg-white`}
              disabled={!selectedCourier?.phone}
              type="button"
            >
              <Phone className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-start gap-3 px-2.5 py-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <UserRound className="size-4" />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-semibold text-gray-900">Курьер не назначен</p>
              <p className="mt-0.5 text-xs leading-snug text-gray-500">
                Назначьте курьера, чтобы передать ему доставку
              </p>
            </div>
          </div>
        )}

        <div className="mt-2 border-t border-gray-100 pt-2">
          <button className={actionButtonClassName} onClick={() => setIsModalOpen(true)} type="button">
            <UserPlus className="size-3.5" />
            {isAssigned ? 'Переназначить' : 'Назначить курьера'}
          </button>
        </div>
      </section>

      <AssignCourierModal
        couriers={courierItems}
        couriersError={couriersError}
        couriersStatus={couriersStatus}
        currentCourierId={selectedCourierId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
