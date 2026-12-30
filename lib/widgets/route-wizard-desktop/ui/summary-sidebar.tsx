'use client';

import type { ReactNode } from 'react';
import { ArrowRight, Building2, MapPin, Package } from 'lucide-react';

import {
  formatArrivalWindowShort,
  formatWaypointPhone,
  isPlaceholderDeliveryItem,
  type Waypoint,
} from '@/lib/entity/route';
import { Button } from '@/lib/shared/ui/button';
import { cn } from '@/lib/shared/lib/cn';

import { RouteTotalCard } from '@/lib/widgets/route-summary';

type SummarySidebarProps = {
  pickup: Waypoint | null;
  deliveries: Waypoint[];
  totalKopecks: number;
  balanceKopecks: number;
  showBalance?: boolean;
  isEditing: boolean;
  canPublish: boolean;
  isPublishing: boolean;
  onPublish: () => void;
  errorMessage?: ReactNode;
  cancelButton?: ReactNode;
};

function pickupLine(pickup: Waypoint | null): string {
  if (!pickup) {
    return 'Не заполнено';
  }
  const window = formatArrivalWindowShort(pickup.arrivalStart, pickup.arrivalEnd);
  return window ? `${pickup.address} · ${window}` : pickup.address;
}

export function SummarySidebar({
  pickup,
  deliveries,
  totalKopecks,
  balanceKopecks,
  showBalance = true,
  isEditing,
  canPublish,
  isPublishing,
  onPublish,
  errorMessage,
  cancelButton,
}: SummarySidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-6 lg:max-w-[360px]">
      <section className="space-y-3 rounded-card-lg border border-gray-200 bg-background p-4">
        <h3 className="text-sm font-bold tracking-label text-gray-500 uppercase">
          Сводка маршрута
        </h3>

        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-control bg-midnight text-white">
            <Building2 className="size-4.5" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-2xs font-bold tracking-label text-gray-500 uppercase">
              Забор
            </div>
            <div
              className={cn(
                'line-clamp-2 text-sm font-bold',
                pickup ? 'text-gray-900' : 'text-gray-400',
              )}
            >
              {pickupLine(pickup)}
            </div>
            {pickup?.phone ? (
              <div className="text-xs text-gray-500">
                {formatWaypointPhone(pickup.phone)}
              </div>
            ) : null}
            {pickup?.comment?.trim() ? (
              <div className="text-xs text-gray-500">{pickup.comment}</div>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-2xs font-bold tracking-label text-gray-500 uppercase">
              Доставки
            </div>
            <span className="rounded-full bg-primary-tint px-2 py-0.5 text-2xs font-bold tracking-label text-primary uppercase">
              {deliveries.length} из 3
            </span>
          </div>
          {deliveries.length === 0 ? (
            <div className="rounded-control bg-gray-50 p-3 text-xs text-gray-400">
              Добавьте хотя бы одну доставку
            </div>
          ) : (
            <ul className="space-y-1.5">
              {deliveries.map((delivery, index) => {
                const window = formatArrivalWindowShort(
                  delivery.arrivalStart,
                  delivery.arrivalEnd,
                );
                return (
                  <li
                    key={delivery.id}
                    className="flex items-start gap-2 rounded-control bg-gray-50 px-3 py-2"
                  >
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-2xs font-bold text-white">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-sm font-bold text-gray-900">
                        <MapPin className="size-3.5 shrink-0 text-primary" />
                        <span className="line-clamp-1">{delivery.address}</span>
                      </div>
                      {window ? (
                        <div className="text-xs text-gray-500">{window}</div>
                      ) : null}
                      {delivery.comment?.trim() ? (
                        <div className="text-xs text-gray-500">{delivery.comment}</div>
                      ) : null}
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-400">
                        <Package className="size-3" />
                        {(() => {
                          const items = delivery.deliveries[0]?.delivery.items ?? [];
                          const realItems = items.filter(
                            (item) => !isPlaceholderDeliveryItem(item),
                          );
                          return realItems.length > 0
                            ? `${realItems.length} предм.`
                            : 'Состав не указан';
                        })()}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <RouteTotalCard
        totalKopecks={totalKopecks}
        balanceKopecks={balanceKopecks}
        compact
        showBalance={showBalance}
      />

      <div className="flex flex-col gap-2">
        {errorMessage ? (
          <p className="text-sm text-error" role="alert">
            {errorMessage}
          </p>
        ) : null}
        <Button
          size="lg"
          disabled={!canPublish || isPublishing}
          onClick={onPublish}
        >
          {isPublishing ? (
            'Сохраняем…'
          ) : (
            <>
              {isEditing ? 'Сохранить изменения' : 'Создать доставку'}
              <ArrowRight className="size-4.5" />
            </>
          )}
        </Button>
        {cancelButton}
      </div>
    </aside>
  );
}
