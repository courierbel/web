'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { ROUTES } from '@/lib/shared/config/routes';

import type { MapPointDelivery } from '../lib/group-routes-into-map-points';

type MapPointTooltipProps = {
  deliveries: MapPointDelivery[];
  onClose: () => void;
  onSelectDelivery: (routeId: number | null) => void;
  selectedRouteId: number | null;
};

export function MapPointTooltip({
  deliveries,
  onClose,
  onSelectDelivery,
  selectedRouteId,
}: MapPointTooltipProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedDelivery =
    selectedRouteId == null
      ? null
      : (deliveries.find((delivery) => delivery.routeId === selectedRouteId) ?? null);
  const showList = deliveries.length > 1 && selectedDelivery == null;
  const detailDelivery =
    selectedDelivery ?? (deliveries.length === 1 ? deliveries[0] : null);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [onClose]);

  return (
    <div
      ref={rootRef}
      className="absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-gray-200 bg-white p-2.5 text-left shadow-lg"
      onPointerDown={(event) => event.stopPropagation()}
    >
      {showList ? (
        <div className="space-y-1">
          <p className="px-1 text-[11px] font-medium tracking-wide text-gray-400 uppercase">
            Доставки · {deliveries.length}
          </p>
          <ul className="max-h-40 space-y-0.5 overflow-y-auto">
            {deliveries.map((delivery) => (
              <li key={delivery.routeId}>
                <div className="flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-1.5 text-xs hover:bg-gray-50">
                  <Link
                    className="shrink-0 font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
                    href={ROUTES.delivery(delivery.routeId)}
                    onClick={(event) => event.stopPropagation()}
                  >
                    #{delivery.routeId}
                  </Link>
                  <button
                    className="min-w-0 flex-1 truncate text-right text-gray-500 transition hover:text-gray-800"
                    onClick={() => onSelectDelivery(delivery.routeId)}
                    type="button"
                  >
                    {delivery.customerLabel}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : detailDelivery ? (
        <div className="space-y-2">
          {deliveries.length > 1 ? (
            <button
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-gray-500 transition hover:text-gray-800"
              onClick={() => onSelectDelivery(null)}
              type="button"
            >
              <ChevronLeft className="size-3.5" />
              К списку
            </button>
          ) : null}
          <div>
            <Link
              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
              href={ROUTES.delivery(detailDelivery.routeId)}
              onClick={(event) => event.stopPropagation()}
            >
              #{detailDelivery.routeId}
            </Link>
            <p className="mt-0.5 text-xs text-gray-500">{detailDelivery.customerLabel}</p>
          </div>
          <p className="text-xs leading-relaxed text-gray-700">
            {detailDelivery.addresses.length > 0
              ? detailDelivery.addresses.join(' → ')
              : 'Адреса не указаны'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
