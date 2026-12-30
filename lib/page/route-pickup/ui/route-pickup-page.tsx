'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  addDraftPickup,
  selectDraftRouteId,
  selectPickupWaypoint,
  selectPickupWaypointId,
  updateDraftWaypoint,
  type DraftWaypointFields,
} from '@/lib/entity/route';
import {
  listSenderDataRequest,
  type CustomerSenderData,
} from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';
import { RoutePickupForm } from '@/lib/widgets/route-pickup-form';

export function RoutePickupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const draftId = useAppSelector(selectDraftRouteId);
  const pickupWaypoint = useAppSelector(selectPickupWaypoint);
  const pickupWaypointId = useAppSelector(selectPickupWaypointId);
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = profile?.role === 'ADMIN';

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [senderList, setSenderList] = useState<CustomerSenderData[]>([]);
  const [isSenderReady, setIsSenderReady] = useState(false);

  useEffect(() => {
    if (!profile || isAdmin) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const list = await listSenderDataRequest();
        if (!cancelled) {
          setSenderList(list);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setSenderList([]);
        }
      } finally {
        if (!cancelled) {
          setIsSenderReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, profile]);

  const onSubmit = async (body: DraftWaypointFields) => {
    if (draftId == null) {
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const result =
        pickupWaypointId != null
          ? await dispatch(
              updateDraftWaypoint({
                routeId: draftId,
                waypointId: pickupWaypointId,
                body,
              }),
            )
          : await dispatch(addDraftPickup({ routeId: draftId, body }));

      if (
        updateDraftWaypoint.rejected.match(result) ||
        addDraftPickup.rejected.match(result)
      ) {
        throw new Error((result.payload as string) ?? 'Не удалось сохранить точку забора');
      }

      router.push(ROUTES.routeDelivery);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Не удалось сохранить точку забора';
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

  if (!profile || (!isAdmin && !isSenderReady)) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
        Загрузка адресов отправителя…
      </div>
    );
  }

  return (
    <RoutePickupForm
      initialWaypoint={pickupWaypoint}
      senderList={isAdmin ? [] : senderList}
      submitting={submitting}
      errorMessage={errorMessage}
      onSubmit={onSubmit}
    />
  );
}
