'use client';

import { useState } from 'react';
import { Building2, MapPin } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import type { Route, Waypoint } from '@/lib/entity/route';
import {
  claimRoute,
  formatRouteNumber,
  formatRoutePrice,
  formatWaypointTimeRange,
  getCourierRewardKopecks,
  getCourierWaypointStepLabel,
  getRouteOutsideKm,
  getWaypointItems,
  isRouteOverdue,
  isRouteUrgent,
  sortWaypointsById,
} from '@/lib/entity/route';
import { Badge } from '@/lib/shared/ui/badge';
import { Button, type ButtonSize, type ButtonVariant } from '@/lib/shared/ui/button';
import { Modal } from '@/lib/shared/ui/modal';

type ClaimRouteButtonProps = {
  routeId: number;
  route?: Route;
  label?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
  className?: string;
  onClaimed?: () => void;
};

function formatItemsLabel(waypoint: Waypoint): string | null {
  if (waypoint.waypointType === 'PICKUP') {
    return null;
  }

  const items = getWaypointItems(waypoint);
  if (items.length === 0) {
    return null;
  }

  return items
    .map((item) => (item.quantity > 1 ? `${item.title} × ${item.quantity}` : item.title))
    .join(', ');
}

function ClaimWaypointRow({
  showConnector,
  waypoint,
}: {
  showConnector: boolean;
  waypoint: Waypoint;
}) {
  const isPickup =
    waypoint.waypointType === 'PICKUP' || waypoint.waypointType === 'RETURN';
  const timeLabel = formatWaypointTimeRange(waypoint);
  const itemsLabel = formatItemsLabel(waypoint);

  return (
    <div className="flex items-start gap-3">
      <div className="flex w-8 shrink-0 flex-col items-center">
        <span
          className={`flex size-7 items-center justify-center rounded-full ${
            isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {isPickup ? <Building2 className="size-3.5" /> : <MapPin className="size-3.5" />}
        </span>
        {showConnector ? (
          <span className="mt-1 mb-1 min-h-[22px] w-px flex-1 bg-gray-200" />
        ) : null}
      </div>

      <div className={`min-w-0 flex-1 ${showConnector ? 'pb-4' : ''}`}>
        <p className="text-xs font-bold tracking-wide text-gray-400 uppercase">
          {getCourierWaypointStepLabel(waypoint.waypointType)}
        </p>
        <div className="mt-0.5 flex items-start justify-between gap-2">
          <p className="min-w-0 flex-1 text-base leading-6 font-bold text-gray-900">
            {waypoint.address || 'Адрес не указан'}
          </p>
          {timeLabel ? (
            <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-sm font-bold text-gray-700">
              {timeLabel}
            </span>
          ) : null}
        </div>
        {itemsLabel ? (
          <p className="mt-1 text-base leading-6 text-gray-600">{itemsLabel}</p>
        ) : null}
      </div>
    </div>
  );
}

function ClaimRouteSummary({ route }: { route: Route }) {
  const waypoints = sortWaypointsById(route.waypoints);
  const urgent = isRouteUrgent(route);
  const overdue = isRouteOverdue(route);
  const outsideKm = getRouteOutsideKm(route);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-widest text-gray-400 uppercase">
            Маршрут
          </p>
          <p className="text-2xl leading-8 font-bold text-gray-900">
            {formatRouteNumber(route.id)}
          </p>
        </div>
        <p className="text-2xl leading-8 font-bold text-gray-900">
          {formatRoutePrice(getCourierRewardKopecks(route))}
        </p>
      </div>

      {overdue || urgent || outsideKm != null ? (
        <div className="flex flex-wrap gap-1.5">
          {overdue ? <Badge tone="error">Просрочено</Badge> : null}
          {urgent && !overdue ? <Badge tone="warning">Срочно</Badge> : null}
          {outsideKm != null ? (
            <Badge tone="neutral">За МКАД {outsideKm} км</Badge>
          ) : null}
        </div>
      ) : null}

      <div>
        {waypoints.map((waypoint, index) => (
          <ClaimWaypointRow
            key={waypoint.id}
            showConnector={index < waypoints.length - 1}
            waypoint={waypoint}
          />
        ))}
      </div>
    </div>
  );
}

export function ClaimRouteButton({
  routeId,
  route,
  label = 'Взять в работу',
  size = 'sm',
  variant = 'primary',
  className,
  onClaimed,
}: ClaimRouteButtonProps) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const shiftStatus =
    profile?.role === 'COURIER'
      ? profile.courier.courierPresence.shiftStatus
      : null;
  const canClaim = shiftStatus === 'ONLINE';
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClaim = async () => {
    setError(null);
    setLoading(true);
    try {
      await dispatch(claimRoute(routeId)).unwrap();
      setOpen(false);
      onClaimed?.();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Не удалось взять заказ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col">
      <Button
        type="button"
        size={size}
        variant={variant}
        className={className}
        disabled={loading || !canClaim}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        {label}
      </Button>
      {!canClaim ? (
        <p className="mt-2 text-sm text-gray-500">Выйдите на линию</p>
      ) : null}
      {error && !open ? (
        <p className="px-4 py-2 text-sm text-error">{error}</p>
      ) : null}

      <Modal
        open={open}
        onClose={() => {
          if (!loading) {
            setOpen(false);
          }
        }}
        title={<span className="text-xl leading-7">Взять заказ в работу?</span>}
        description={
          <span className="text-base leading-6">
            Проверьте точки и вознаграждение перед подтверждением.
          </span>
        }
        mobile="sheet"
        footer={
          <div className="flex w-full flex-col gap-2">
            <Button
              variant="primary"
              size="md"
              className="h-cta w-full text-base"
              disabled={loading}
              onClick={() => void handleClaim()}
            >
              {loading ? 'Берём...' : 'Взять в работу'}
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="h-cta w-full text-base"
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
        {route ? <ClaimRouteSummary route={route} /> : (
          <p className="text-base leading-6 text-gray-700">
            Маршрут {formatRouteNumber(routeId)} будет назначен вам.
          </p>
        )}
        {error ? <p className="mt-4 text-base text-error">{error}</p> : null}
      </Modal>
    </div>
  );
}
