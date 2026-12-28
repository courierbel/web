'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  addDraftDelivery,
  PLACEHOLDER_DELIVERY_ITEMS,
  selectActiveDeliveryWaypoint,
  selectActiveDeliveryWaypointId,
  selectDraftRouteId,
  updateDraftWaypoint,
  type DraftWaypointFields,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';
import { RouteDeliveryForm } from '@/lib/widgets/route-delivery-form';

export function RouteDeliveryPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const draftId = useAppSelector(selectDraftRouteId);
  const deliveryWaypoint = useAppSelector(selectActiveDeliveryWaypoint);
  const deliveryWaypointId = useAppSelector(selectActiveDeliveryWaypointId);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onSubmit = async (body: DraftWaypointFields) => {
    if (draftId == null) {
      throw new Error('Черновик ещё не создан');
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const result =
        deliveryWaypointId != null
          ? await dispatch(
              updateDraftWaypoint({
                routeId: draftId,
                waypointId: deliveryWaypointId,
                body,
              }),
            )
          : await dispatch(
              addDraftDelivery({
                routeId: draftId,
                body: {
                  ...body,
                  delivery: { items: PLACEHOLDER_DELIVERY_ITEMS },
                },
              }),
            );

      if (
        updateDraftWaypoint.rejected.match(result) ||
        addDraftDelivery.rejected.match(result)
      ) {
        throw new Error(
          (result.payload as string) ?? 'Не удалось сохранить адрес доставки',
        );
      }

      router.push(ROUTES.routePackage);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Не удалось сохранить адрес доставки';
      setErrorMessage(message);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  if (draftId == null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-error">
          Черновик ещё не создан. Начните с главной: «Новая доставка».
        </p>
        <Button href={ROUTES.dashboard} variant="secondary">
          На главную
        </Button>
      </div>
    );
  }

  return (
    <RouteDeliveryForm
      key={deliveryWaypointId ?? 'new'}
      initialWaypoint={deliveryWaypoint}
      submitting={submitting}
      errorMessage={errorMessage}
      onSubmit={onSubmit}
    />
  );
}
