'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Package, Pencil, User } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  formatWaypointPhone,
  isPlaceholderDeliveryItem,
  selectActiveDeliveryItems,
  selectActiveDeliveryNumber,
  selectActiveDeliveryWaypoint,
  selectActiveDeliveryWaypointId,
  selectDraftRouteId,
  updateDraftWaypointItems,
  type DraftDeliveryItem,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button, IconButton } from '@/lib/shared/ui/button';
import { RoutePackageForm } from '@/lib/widgets/route-package-form';
import { StepContextCard, WizardTitle } from '@/lib/widgets/route-wizard-ui';

function deliveryOrdinalTitle(number: number): string {
  switch (number) {
    case 1:
      return 'Первая доставка';
    case 2:
      return 'Вторая доставка';
    case 3:
      return 'Третья доставка';
    default:
      return `Доставка #${number}`;
  }
}

export function RoutePackagePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const draftId = useAppSelector(selectDraftRouteId);
  const waypointId = useAppSelector(selectActiveDeliveryWaypointId);
  const waypoint = useAppSelector(selectActiveDeliveryWaypoint);
  const deliveryNumberRaw = useAppSelector(selectActiveDeliveryNumber);
  const storedItems = useAppSelector(selectActiveDeliveryItems);

  const realItems = useMemo(
    () => storedItems.filter((item) => !isPlaceholderDeliveryItem(item)),
    [storedItems],
  );

  const deliveryNumber = deliveryNumberRaw > 0 ? deliveryNumberRaw : 1;

  const persistItems = async (nextItems: DraftDeliveryItem[]) => {
    if (draftId == null || waypointId == null) {
      throw new Error('Сначала сохраните адрес доставки');
    }

    const result = await dispatch(
      updateDraftWaypointItems({
        routeId: draftId,
        waypointId,
        body: { items: nextItems },
      }),
    );

    if (updateDraftWaypointItems.rejected.match(result)) {
      throw new Error((result.payload as string) ?? 'Не удалось сохранить товар');
    }
  };

  if (draftId == null || waypointId == null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-error">Сначала сохраните адрес доставки.</p>
        <Button href={ROUTES.routeDelivery} variant="secondary">
          К адресу доставки
        </Button>
      </div>
    );
  }

  const phoneLabel = formatWaypointPhone(waypoint?.phone);
  const addressLabel = waypoint?.address?.trim() || 'Адрес ещё не указан';

  return (
    <div className="flex flex-1 flex-col gap-6">
      <WizardTitle
        badge="Состав посылки"
        badgeIcon={Package}
        description="Перечислите все предметы в этой посылке с их названием и ценностью."
      >
        Содержимое
      </WizardTitle>

      <StepContextCard
        marker={deliveryNumber}
        eyebrow="Доставка"
        title={deliveryOrdinalTitle(deliveryNumber)}
        aside={
          <>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-2xs font-bold text-gray-600">
              Точка #{deliveryNumber}
            </span>
            <IconButton
              aria-label="Редактировать адрес доставки"
              onClick={() => router.push(ROUTES.routeDelivery)}
            >
              <Pencil className="size-4" />
            </IconButton>
          </>
        }
      >
        <div className="space-y-2 rounded-control bg-gray-50 px-3 py-2.5">
          <div className="flex items-start gap-2 text-sm text-gray-700">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="line-clamp-2">{addressLabel}</span>
          </div>
          {phoneLabel ? (
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <User className="size-4 shrink-0 text-primary" />
              <span className="truncate">{phoneLabel}</span>
            </div>
          ) : null}
        </div>
      </StepContextCard>

      <RoutePackageForm
        items={realItems}
        onPersist={persistItems}
        onNext={() => router.push(ROUTES.routeReview)}
        nextLabel="Проверить доставку"
        footerMode="sticky"
        showCancel
      />
    </div>
  );
}
