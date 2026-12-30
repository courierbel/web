'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Clock,
  FileText,
  MapPin,
  Package,
  Phone,
  Plus,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  findPaymentWindow,
  formatArrivalWindow,
  formatRoutePrice,
  formatWaypointPhone,
  isPlaceholderDeliveryItem,
  selectActiveDeliveryNumber,
  selectActiveDeliveryWaypoint,
  selectDraftRoute,
  setActiveDeliveryWaypointId,
} from '@/lib/entity/route';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { ROUTES } from '@/lib/shared/config/routes';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { Button } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { StickyFooter } from '@/lib/shared/ui/layout';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';
import { WizardTitle } from '@/lib/widgets/route-wizard-ui';

function itemsCountLabel(count: number): string {
  return `${count} предм.`;
}

export function RouteReviewPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();

  const draft = useAppSelector(selectDraftRoute);
  const waypoint = useAppSelector(selectActiveDeliveryWaypoint);
  const parcelNumber = useAppSelector(selectActiveDeliveryNumber);

  const paymentWindow = findPaymentWindow(
    draft?.paymentComponents,
    waypoint?.id ?? 0,
  );
  const routeDistance = draft?.paymentComponents?.distance;

  const items = useMemo(
    () =>
      (waypoint?.deliveries[0]?.delivery.items ?? []).filter(
        (item) => !isPlaceholderDeliveryItem(item),
      ),
    [waypoint],
  );

  const itemsTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0),
    [items],
  );

  const onEditDelivery = () => {
    router.push(ROUTES.routeDelivery);
  };

  const onEditPackage = () => {
    router.push(ROUTES.routePackage);
  };

  const onAddAnother = () => {
    dispatch(setActiveDeliveryWaypointId(null));
    router.push(ROUTES.routeDelivery);
  };

  if (!waypoint) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 text-center text-sm text-gray-500">
        Нет активной посылки для просмотра
      </div>
    );
  }

  const phone = formatWaypointPhone(waypoint.phone);
  const building = [
    waypoint.entrance ? `Подъезд ${waypoint.entrance}` : null,
    waypoint.floor ? `Этаж ${waypoint.floor}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const windowLabel = formatArrivalWindow(waypoint.arrivalStart, waypoint.arrivalEnd);
  const addressWithFlat = [
    waypoint.address,
    waypoint.apartment ? `кв. ${waypoint.apartment}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const editButton = (onClick: () => void) => (
    <Button variant="ghost" size="sm" onClick={onClick}>
      Изм.
    </Button>
  );

  return (
    <div className="flex flex-1 flex-col gap-6">
      <WizardTitle
        badge="Обзор доставки"
        badgeIcon={FileText}
        description="Проверьте контактные данные, адрес и состав посылки перед добавлением в маршрут."
      >
        Проверьте данные
      </WizardTitle>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <SectionTitle>Контакт получателя</SectionTitle>
          {editButton(onEditDelivery)}
        </div>
        <div className="overflow-hidden rounded-card border border-gray-200 bg-background">
          <div className="flex items-center gap-3 p-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-gray-50 text-gray-500">
              <Phone className="size-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <SectionTitle as="p" variant="eyebrow">
                Телефон
              </SectionTitle>
              <div className="text-base font-bold text-gray-900">{phone || 'Не указан'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <SectionTitle>Адрес и время</SectionTitle>
          {editButton(onEditDelivery)}
        </div>
        <div className="overflow-hidden rounded-card border border-gray-200 bg-background">
          <div className="pointer-events-none relative h-map-md overflow-hidden bg-gray-100">
            {!YANDEX_MAPS_API_KEY || !reactifiedApi ? (
              <div className="flex h-full items-center justify-center">
                <MapPin className="size-9 text-primary" />
              </div>
            ) : (
              (() => {
                const {
                  YMap,
                  YMapDefaultSchemeLayer,
                  YMapDefaultFeaturesLayer,
                  YMapMarker,
                } = reactifiedApi;

                return (
                  <YMap
                    key={resolvedTheme}
                    className="h-full w-full"
                    location={{
                      center: [waypoint.longitude, waypoint.latitude],
                      zoom: 16,
                    }}
                    theme={resolvedTheme}
                  >
                    <YMapDefaultSchemeLayer theme={resolvedTheme} />
                    <YMapDefaultFeaturesLayer />
                    <YMapMarker coordinates={[waypoint.longitude, waypoint.latitude]}>
                      <div className="-translate-x-1/2 -translate-y-full text-primary">
                        <MapPin className="size-9 fill-primary text-primary" />
                      </div>
                    </YMapMarker>
                  </YMap>
                );
              })()
            )}
          </div>

          <div className="flex items-start gap-3 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
              <MapPin className="size-4.5" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
              <SectionTitle as="p" variant="eyebrow">
                Пункт назначения
              </SectionTitle>
              <div className="text-base font-bold text-gray-900">{addressWithFlat}</div>
              {building ? <div className="text-xs text-gray-400">{building}</div> : null}
              {waypoint.comment?.trim() ? (
                <div className="pt-1 text-xs text-gray-500">{waypoint.comment}</div>
              ) : null}
            </div>
          </div>

          {windowLabel ? (
            <>
              <div className="mx-3 h-px bg-gray-100" />
              <div className="flex items-start gap-3 p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-gray-50 text-gray-500">
                  <Clock className="size-4.5" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                  <SectionTitle as="p" variant="eyebrow">
                    Окно доставки
                  </SectionTitle>
                  <div className="text-base font-bold text-gray-900">{windowLabel}</div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <SectionTitle>Состав посылки</SectionTitle>
            <span className="rounded-full bg-midnight px-2.5 py-1 text-2xs font-bold tracking-label text-white uppercase">
              {itemsCountLabel(items.length)}
            </span>
          </div>
          {editButton(onEditPackage)}
        </div>

        <div className="overflow-hidden rounded-card border border-gray-200 bg-background">
          {items.map((item, itemIndex) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3 ${
                itemIndex === 0 ? '' : 'border-t border-gray-100'
              }`}
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-gray-50 text-gray-500">
                <Package className="size-4.5" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <SectionTitle as="p" variant="eyebrow">
                  Предмет {itemIndex + 1}
                </SectionTitle>
                <div className="line-clamp-2 text-base font-bold text-gray-900">
                  {item.title}
                </div>
              </div>
              <div className="shrink-0 text-sm font-bold text-gray-900">
                {formatRoutePrice(item.price)}
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between gap-2 border-t border-gray-100 bg-gray-50 px-3 py-3">
            <SectionTitle as="p" variant="eyebrow">
              Итоговая ценность
            </SectionTitle>
            <span className="text-base font-bold text-primary">
              {formatRoutePrice(itemsTotal)}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <SectionTitle>Расчёт стоимости</SectionTitle>
        <div className="overflow-hidden rounded-card-lg border-2 border-midnight bg-background">
          {paymentWindow ? (
            <>
              <div className="space-y-2 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex-1 text-xs font-bold tracking-label text-gray-500 uppercase">
                    Базовая ставка
                    {paymentWindow.windowMinutes != null
                      ? ` · ${paymentWindow.windowMinutes} мин`
                      : ''}
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    {formatRoutePrice(paymentWindow.windowPrice)}
                  </span>
                </div>

                {routeDistance && routeDistance.outsideExitFee > 0 ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex-1 text-xs font-bold tracking-label text-gray-500 uppercase">
                      Выезд за зону (весь маршрут)
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      {formatRoutePrice(routeDistance.outsideExitFee)}
                    </span>
                  </div>
                ) : null}

                {routeDistance && routeDistance.outsideKmPrice > 0 ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex-1 text-xs font-bold tracking-label text-gray-500 uppercase">
                      Дистанция маршрута
                      {routeDistance.outsideKm > 0
                        ? ` · ${routeDistance.outsideKm} км`
                        : ''}
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      {formatRoutePrice(routeDistance.outsideKmPrice)}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex items-end justify-between gap-3 bg-midnight p-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-bold tracking-label text-white uppercase">
                    Окно доставки {parcelNumber}
                  </div>
                  <div className="text-xs text-white/60">
                    Дистанция считается на весь маршрут
                  </div>
                </div>
                <div className="text-3xl font-bold tracking-tight text-white">
                  {formatRoutePrice(paymentWindow.windowPrice)}
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 text-center text-sm text-gray-500">
              Стоимость появится после сохранения адреса и времени доставки
            </div>
          )}
        </div>
      </section>

      <StickyFooter>
        <Button size="lg" onClick={() => router.push(ROUTES.routeConfirm)}>
          <Check className="size-4.5" />
          Подтвердить и добавить
        </Button>

        <Button variant="tint" className="w-full" onClick={onAddAnother}>
          <Plus className="size-4.5" />
          Добавить ещё посылку
        </Button>

        <Button
          variant="secondary"
          className="w-full"
          onClick={() => router.push(ROUTES.routePackage)}
        >
          Назад
        </Button>
      </StickyFooter>
    </div>
  );
}
