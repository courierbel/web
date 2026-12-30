'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

import { ROUTES } from '@/lib/shared/config/routes';

import type { CourierMapPointDelivery } from '../lib/group-courier-map-points';

type CourierMapPointTooltipProps = {
  deliveries: CourierMapPointDelivery[];
  onClose: () => void;
};

function getKindLabel(kind: CourierMapPointDelivery['kind']): string {
  return kind === 'available' ? 'Доступна' : 'В работе';
}

export function CourierMapPointTooltip({
  deliveries,
  onClose,
}: CourierMapPointTooltipProps) {
  const rootRef = useRef<HTMLDivElement>(null);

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
      className="absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-gray-200 bg-background p-2.5 text-left shadow-raised"
      onPointerDown={(event) => event.stopPropagation()}
    >
      <p className="px-1 text-2xs font-bold tracking-wide text-gray-400 uppercase">
        {deliveries.length > 1 ? `Доставки · ${deliveries.length}` : 'Доставка'}
      </p>
      <ul className="mt-1 max-h-44 space-y-0.5 overflow-y-auto">
        {deliveries.map((delivery) => (
          <li key={delivery.routeId}>
            <Link
              className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1.5 text-xs transition hover:bg-gray-50"
              href={ROUTES.delivery(delivery.routeId)}
              onClick={(event) => event.stopPropagation()}
            >
              <span className="font-bold text-primary">#{delivery.routeId}</span>
              <span className="truncate text-gray-500">{getKindLabel(delivery.kind)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
