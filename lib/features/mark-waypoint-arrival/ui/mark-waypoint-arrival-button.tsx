'use client';

import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  canMarkWaypoint,
  getCourierWaypointActionLabel,
  getCourierWaypointConfirmTitle,
  markWaypointArrival,
  type Route,
  type Waypoint,
} from '@/lib/entity/route';
import { Button } from '@/lib/shared/ui/button';
import { Modal } from '@/lib/shared/ui/modal';

type MarkWaypointArrivalButtonProps = {
  route: Route;
  waypoint: Waypoint;
};

export function MarkWaypointArrivalButton({
  route,
  waypoint,
}: MarkWaypointArrivalButtonProps) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const myCourierId =
    profile?.role === 'COURIER' ? profile.courier.id : null;
  const shiftStatus =
    profile?.role === 'COURIER'
      ? profile.courier.courierPresence.shiftStatus
      : null;

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = canMarkWaypoint({
    route,
    waypoint,
    myCourierId,
    shiftStatus,
  });

  const type = waypoint.waypointType ?? 'DELIVERY';
  const actionLabel = getCourierWaypointActionLabel(type);
  const confirmTitle = getCourierWaypointConfirmTitle(type);
  const confirmDescription = `Вы уверены, что хотите подтвердить действие по адресу «${
    waypoint.address || 'этот адрес'
  }»? Это действие нельзя отменить.`;

  const handleConfirm = async () => {
    setError(null);
    setLoading(true);
    try {
      await dispatch(
        markWaypointArrival({
          routeId: route.id,
          waypointId: waypoint.id,
        }),
      ).unwrap();
      setOpen(false);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Не удалось отметить прибытие');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        size="lg"
        variant="primary"
        className="normal-case tracking-normal"
        disabled={!check.allowed || loading}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        {actionLabel}
      </Button>
      {!check.allowed && check.reason ? (
        <p className="text-base text-gray-500">{check.reason}</p>
      ) : null}
      {error && !open ? <p className="text-base text-error">{error}</p> : null}

      <Modal
        open={open}
        onClose={() => {
          if (!loading) {
            setOpen(false);
          }
        }}
        title={<span className="text-xl leading-7">{confirmTitle}</span>}
        description={
          <span className="text-base leading-6">{confirmDescription}</span>
        }
        mobile="sheet"
        footer={
          <div className="flex w-full flex-col gap-2">
            <Button
              variant="primary"
              size="lg"
              className="normal-case tracking-normal"
              disabled={loading}
              onClick={() => void handleConfirm()}
            >
              {loading ? 'Сохраняем...' : 'Подтвердить'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="normal-case tracking-normal"
              disabled={loading}
              onClick={() => {
                if (!loading) {
                  setOpen(false);
                }
              }}
            >
              Отмена
            </Button>
          </div>
        }
      >
        {error ? <p className="text-base text-error">{error}</p> : <span />}
      </Modal>
    </div>
  );
}
