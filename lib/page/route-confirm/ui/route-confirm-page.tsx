'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Map,
  MapPin,
  Package,
  Plus,
  User,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  deleteDraftWaypoint,
  findPaymentWindow,
  formatArrivalWindow,
  formatArrivalWindowShort,
  formatRoutePrice,
  formatWaypointPhone,
  isPlaceholderDeliveryItem,
  publishDraft,
  selectDeliveryWaypoints,
  selectDraftRoute,
  selectDraftRouteId,
  selectIsEditingDraft,
  selectPickupWaypoint,
  setActiveDeliveryWaypointId,
  type RoutePaymentComponents,
  type RoutePaymentWindowComponent,
  type Waypoint,
} from '@/lib/entity/route';
import { RouteDistanceSection, RouteTotalCard } from '@/lib/widgets/route-summary';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { StickyFooter } from '@/lib/shared/ui/layout';
import { ConfirmModal } from '@/lib/shared/ui/modal';
import {
  CancelWizardButton,
  WizardTitle,
} from '@/lib/widgets/route-wizard-ui';

const MAX_DELIVERIES = 3;

function chipTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed.length <= 18) {
    return trimmed.toUpperCase();
  }
  return `${trimmed.slice(0, 16).trim()}…`.toUpperCase();
}

function getParcelItems(waypoint: Waypoint) {
  return (waypoint.deliveries[0]?.delivery.items ?? []).filter(
    (item) => !isPlaceholderDeliveryItem(item),
  );
}

function PaymentRows({ window }: { window: RoutePaymentWindowComponent | null }) {
  if (!window) {
    return (
      <div className="space-y-2 border-t border-gray-100 pt-3">
        <p className="text-xs text-gray-500">Стоимость появится после расчёта</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 border-t border-gray-100 pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex-1 text-xs text-gray-500">
          Базовая ставка
          {window.windowMinutes != null ? ` · ${window.windowMinutes} мин` : ''}
        </span>
        <span className="text-base font-bold text-primary">
          {formatRoutePrice(window.windowPrice)}
        </span>
      </div>
    </div>
  );
}

function DeliveryCard({
  delivery,
  index,
  paymentComponents,
  busy,
  onEdit,
  onDelete,
}: {
  delivery: Waypoint;
  index: number;
  paymentComponents: RoutePaymentComponents | null;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const items = getParcelItems(delivery);
  const phone = formatWaypointPhone(delivery.phone);
  const address = [
    delivery.address,
    delivery.apartment ? `кв. ${delivery.apartment}` : null,
  ]
    .filter(Boolean)
    .join(', ');
  const timeSlot = formatArrivalWindow(delivery.arrivalStart, delivery.arrivalEnd);
  const paymentWindow = findPaymentWindow(paymentComponents, delivery.id);

  return (
    <div className="overflow-hidden rounded-card-lg border-2 border-primary bg-background">
      <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-3 py-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {index}
        </div>
        <div className="min-w-0 flex-1 text-base font-bold text-gray-900">
          Остановка #{index}
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-1 text-2xs font-bold tracking-label text-success uppercase">
          <Check className="size-3" />
          Готово
        </span>
      </div>

      <div className="space-y-3 p-3">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-control bg-gray-50 text-gray-500">
            <User className="size-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-base font-bold text-gray-900">
              {phone || 'Телефон не указан'}
            </div>
            <div className="text-xs text-gray-500">Получатель</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <MapPin className="size-3" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-sm font-bold text-gray-900">{address}</div>
            {delivery.comment?.trim() ? (
              <div className="text-xs text-gray-500">{delivery.comment}</div>
            ) : null}
            {timeSlot ? (
              <div className="text-xs font-bold tracking-label text-gray-500 uppercase">
                {timeSlot}
              </div>
            ) : null}
          </div>
        </div>

        {items.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {items.slice(0, 4).map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 rounded-control bg-gray-50 px-2 py-1 text-xs font-bold tracking-label text-gray-500 uppercase"
              >
                <Package className="size-3" />
                {chipTitle(item.title)}
              </span>
            ))}
          </div>
        ) : null}

        <PaymentRows window={paymentWindow} />
      </div>

      <div className="relative flex min-h-cta items-stretch border-t border-gray-100 bg-gray-50">
        <button
          type="button"
          disabled={busy}
          onClick={onEdit}
          className="flex w-1/2 items-center justify-center py-3 text-xs font-bold tracking-label text-gray-900 uppercase disabled:opacity-50"
        >
          Изменить
        </button>
        <div className="absolute top-3 bottom-3 left-1/2 w-px -translate-x-1/2 bg-gray-200" />
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="flex w-1/2 items-center justify-center py-3 text-xs font-bold tracking-label text-error uppercase disabled:opacity-50"
        >
          Удалить
        </button>
      </div>
    </div>
  );
}

export function RouteConfirmPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const draft = useAppSelector(selectDraftRoute);
  const draftId = useAppSelector(selectDraftRouteId);
  const pickup = useAppSelector(selectPickupWaypoint);
  const deliveries = useAppSelector(selectDeliveryWaypoints);
  const isEditing = useAppSelector(selectIsEditingDraft);
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = profile?.role === 'ADMIN';
  const balance = profile?.balance ?? 0;

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const deliveryTotal =
    draft?.paymentComponents?.totalPrice ?? draft?.paymentAmount ?? 0;
  const isBusy = isPublishing || isDeleting;
  const canAddMore = deliveries.length < MAX_DELIVERIES;
  const pickupWindow = pickup
    ? formatArrivalWindowShort(pickup.arrivalStart, pickup.arrivalEnd)
    : null;

  const onEditPickup = () => {
    router.push(ROUTES.routePickup);
  };

  const onEditDelivery = (waypointId: number) => {
    dispatch(setActiveDeliveryWaypointId(waypointId));
    router.push(ROUTES.routeReview);
  };

  const onAddDelivery = () => {
    dispatch(setActiveDeliveryWaypointId(null));
    router.push(ROUTES.routeDelivery);
  };

  const onPublish = async () => {
    if (draftId == null) {
      return;
    }

    setErrorMessage(null);
    setIsPublishing(true);
    try {
      const result = await dispatch(publishDraft(draftId));
      if (publishDraft.rejected.match(result)) {
        throw new Error((result.payload as string) ?? 'Не удалось опубликовать доставку');
      }
      router.replace(ROUTES.routeSuccess(result.payload.id, { edited: isEditing }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Не удалось опубликовать доставку',
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const onRequestDelete = (waypointId: number) => {
    if (deliveries.length <= 1) {
      setErrorMessage('Нужна хотя бы одна посылка');
      return;
    }
    setDeleteTargetId(waypointId);
  };

  const onConfirmDelete = async () => {
    const waypointId = deleteTargetId;
    if (draftId == null || waypointId == null) {
      return;
    }

    setErrorMessage(null);
    setIsDeleting(true);
    try {
      const result = await dispatch(deleteDraftWaypoint({ routeId: draftId, waypointId }));
      if (deleteDraftWaypoint.rejected.match(result)) {
        setErrorMessage((result.payload as string) ?? 'Не удалось удалить посылку');
      }
    } finally {
      setIsDeleting(false);
      setDeleteTargetId(null);
    }
  };

  if (draftId == null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-error">Черновик ещё не создан.</p>
        <Button href={ROUTES.dashboard} variant="secondary">
          На главную
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <WizardTitle
        badge="Организация маршрута"
        badgeIcon={Map}
        description="Проверьте последовательность остановок или измените детали перед публикацией."
      >
        Ваш маршрут
      </WizardTitle>

      {pickup ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <SectionTitle>Забор маршрута</SectionTitle>
            <span className="rounded-full bg-midnight px-2.5 py-1 text-2xs font-bold tracking-label text-white uppercase">
              Общий забор
            </span>
          </div>

          <div className="space-y-3 rounded-card border-2 border-midnight bg-background p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-midnight text-white">
                <Building2 className="size-5.5" />
              </div>
              <div className="min-w-0 flex-1 text-base font-bold text-gray-900">
                {pickup.address}
              </div>
            </div>
            {pickup.comment?.trim() ? (
              <p className="text-sm text-gray-600">{pickup.comment}</p>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 rounded-control bg-gray-50 p-3">
                <SectionTitle as="p" variant="eyebrow">
                  Окно времени
                </SectionTitle>
                <div className="text-sm font-bold text-gray-900">
                  {pickupWindow || 'Не указано'}
                </div>
              </div>
              <div className="space-y-1 rounded-control bg-gray-50 p-3">
                <SectionTitle as="p" variant="eyebrow">
                  Отправитель
                </SectionTitle>
                <div className="text-sm font-bold text-gray-900">
                  {formatWaypointPhone(pickup.phone) || 'Не указан'}
                </div>
              </div>
            </div>

            <Button variant="tint" size="sm" onClick={onEditPickup}>
              Изменить забор
            </Button>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionTitle>Доставки</SectionTitle>
          <span className="rounded-full bg-primary-tint px-2.5 py-1 text-2xs font-bold tracking-label text-primary uppercase">
            {deliveries.length} из {MAX_DELIVERIES}
          </span>
        </div>

        {deliveries.map((delivery, index) => (
          <DeliveryCard
            key={delivery.id}
            delivery={delivery}
            index={index + 1}
            paymentComponents={draft?.paymentComponents ?? null}
            busy={isBusy}
            onEdit={() => onEditDelivery(delivery.id)}
            onDelete={() => onRequestDelete(delivery.id)}
          />
        ))}

        {canAddMore ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={onAddDelivery}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-card-lg border-2 border-dashed border-gray-200 bg-background px-4 py-8 disabled:opacity-50"
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-gray-50 text-primary">
              <Plus className="size-6" />
            </div>
            <div className="text-center text-base font-bold text-gray-900">
              Добавить доставку {deliveries.length + 1}
            </div>
            <div className="text-center text-sm text-gray-500">
              Доступно ещё {MAX_DELIVERIES - deliveries.length} из {MAX_DELIVERIES}
            </div>
          </button>
        ) : null}
      </section>

      <RouteDistanceSection paymentComponents={draft?.paymentComponents} />

      <RouteTotalCard
        balanceKopecks={balance}
        showBalance={!isAdmin}
        totalKopecks={deliveryTotal}
      />

      <StickyFooter note="Данные сохраняются при продолжении">
        {errorMessage ? (
          <p className="text-center text-sm text-error" role="alert">
            {errorMessage}
          </p>
        ) : null}

        <Button
          size="lg"
          disabled={isBusy || !pickup || deliveries.length === 0}
          onClick={() => void onPublish()}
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

        <CancelWizardButton disabled={isBusy} />
      </StickyFooter>

      <ConfirmModal
        open={deleteTargetId != null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => void onConfirmDelete()}
        title="Удалить посылку?"
        description="Точка доставки и товары будут удалены из черновика."
        confirmLabel="Удалить"
        danger
        loading={isDeleting}
      />
    </div>
  );
}
