'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, type ReactNode } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  CreditCard,
  Info,
  Map,
  MapPin,
  Receipt,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { AssignCourierPanel } from '@/lib/features/assign-courier';
import { RouteMap } from '@/lib/widgets/route-map';
import { buildDashboardHrefWithFilters } from '@/lib/widgets/deliveries-toolbar';
import {
  clearCurrentRoute,
  fetchRoute,
  formatRoutePrice,
  formatRoutePriceAmount,
  formatShortDateTime,
  formatWaypointAddressDetails,
  formatWaypointCompletionLabel,
  formatWaypointExpectedArrivalLabel,
  formatWaypointTimeRange,
  formatWindowHint,
  getRouteKanbanColumn,
  getRoutePaymentLegs,
  getWaypointTimelineDotClass,
  getWaypointTypeLabel,
  getWaypointTypeLabelClass,
  selectCurrentRoute,
  selectRouteDetailError,
  selectRouteStatus,
  type RoutePaymentLegComponent,
} from '@/lib/entity/route';
import {
  ROUTE_STATUS_BADGE_CLASS,
  ROUTE_STATUS_LABELS,
} from '@/lib/entity/route/lib/route-status-labels';
import type { Route, Waypoint } from '@/lib/entity/route';
import {
  fetchCustomers,
  findCustomerById,
  formatCustomerLabel,
  selectCustomers,
} from '@/lib/entity/user';
import { MissingValue, OptionalValue } from '@/lib/shared/ui/MissingValue';

function PaymentLegBreakdown({
  leg,
  title = 'Стоимость доставки',
}: {
  leg: RoutePaymentLegComponent;
  title?: string;
}) {
  return (
    <div>
      {title ? (
        <p className="mb-2 text-xs font-semibold tracking-wide text-gray-400 uppercase">
          {title}
        </p>
      ) : null}
      <div className="space-y-2.5 rounded-xl border border-gray-100 bg-gray-50 px-3 py-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-gray-500">
            Окно доставки ({formatWindowHint(leg.windowMinutes)})
          </span>
          <span className="shrink-0 font-semibold text-gray-900">
            {formatRoutePrice(leg.windowPrice)}
          </span>
        </div>

        {leg.outsideExitFee > 0 ? (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-gray-500">Выезд за зону</span>
            <span className="shrink-0 font-semibold text-gray-900">
              {formatRoutePrice(leg.outsideExitFee)}
            </span>
          </div>
        ) : null}

        {leg.outsideKmPrice > 0 ? (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-gray-500">
              За городом{leg.outsideKm > 0 ? ` (${leg.outsideKm} км)` : ''}
            </span>
            <span className="shrink-0 font-semibold text-gray-900">
              {formatRoutePrice(leg.outsideKmPrice)}
            </span>
          </div>
        ) : null}

        <div className="border-t border-gray-200 pt-2.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-gray-900">Итого доставка</span>
            <span className="shrink-0 font-bold text-gray-900">
              {formatRoutePrice(leg.totalPrice)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderInfoField({
  label,
  missingNote,
  value,
}: {
  label: string;
  missingNote: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-gray-900">
        <OptionalValue missingNote={missingNote} value={value} />
      </p>
    </div>
  );
}

function RouteStatCard({
  icon,
  iconClassName,
  label,
  missingNote,
  value,
}: {
  icon: ReactNode;
  iconClassName: string;
  label: string;
  missingNote?: string;
  value: string | null | undefined;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-3 py-4 text-center shadow-sm">
      <span
        className={`flex size-4 items-center justify-center`}
      >
        <span className={iconClassName}>{icon}</span>
      </span>
      <p className="mt-3 text-md font-bold leading-tight text-gray-900">
        {missingNote ? (
          <OptionalValue missingNote={missingNote} value={value} />
        ) : (
          value
        )}
      </p>
      <p className="mt-1 text-xs text-gray-400">{label}</p>
    </div>
  );
}

function WaypointTimelineItem({
  isLast,
  waypoint,
}: {
  isLast: boolean;
  waypoint: Waypoint;
}) {
  const timeRange = formatWaypointTimeRange(waypoint);
  const addressDetails = formatWaypointAddressDetails(waypoint);
  const completionLabel = formatWaypointCompletionLabel(waypoint);
  const items = waypoint.deliveries.flatMap((entry) => entry.delivery.items);

  return (
    <div className="relative flex gap-4 pb-8 last:pb-0">
      <div className="relative flex w-4 shrink-0 justify-center self-stretch">
        {!isLast ? (
          <span className="absolute top-4 bottom-0 left-1/2 w-px -translate-x-1/2 bg-gray-200" />
        ) : null}
        <span
          className={`relative z-10 mt-1.5 size-3.5 rounded-full ${getWaypointTimelineDotClass(waypoint.waypointType)}`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-[11px] font-bold tracking-wide uppercase ${getWaypointTypeLabelClass(waypoint.waypointType)}`}
          >
            {getWaypointTypeLabel(waypoint.waypointType)}
          </p>
          <button
            aria-label="Скопировать адрес"
            className="shrink-0 text-gray-300 transition hover:text-gray-500"
            onClick={() => {
              void navigator.clipboard.writeText(waypoint.address);
            }}
            type="button"
          >
            <Copy className="size-4" />
          </button>
        </div>

        <p className="mt-1 text-base font-bold text-gray-900">{waypoint.address}</p>

        {addressDetails ? (
          <p className="mt-1 text-xs text-gray-500">{addressDetails}</p>
        ) : null}

        {timeRange ? (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            <Clock className="size-3.5 shrink-0 text-gray-400" />
            Окно: {timeRange}
          </span>
        ) : null}

        {completionLabel ? (
          <p className="mt-2 text-xs font-medium text-emerald-600">
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5" />
              {completionLabel}
            </span>
          </p>
        ) : null}

        {items.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-xl bg-gray-50 px-3 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} шт. · {item.isPrepared ? 'подготовлено' : 'не подготовлено'}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-gray-900">
                    {formatRoutePrice(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function DeliveryDetailContent({ route }: { route: Route }) {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const dashboardHref = useMemo(
    () => buildDashboardHrefWithFilters(searchParams),
    [searchParams],
  );
  const customers = useAppSelector(selectCustomers);
  const status = getRouteKanbanColumn(route);
  const paymentLegs = getRoutePaymentLegs(route);
  const customer = findCustomerById(customers?.items ?? [], route.customerId);
  const customerLabel = formatCustomerLabel(route.customerId, customer);

  useEffect(() => {
    dispatch(fetchCustomers({ page: 1, limit: 100 }));
  }, [dispatch]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700"
            href={dashboardHref}
          >
            <ArrowLeft className="size-4" />
          </Link>

          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="text-lg font-bold text-gray-900">Доставка #{route.id}</h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${ROUTE_STATUS_BADGE_CLASS[status]}`}
            >
              <Truck className="size-3.5" />
              {ROUTE_STATUS_LABELS[status]}
            </span>
          </div>

          <button
            aria-label="Удалить"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 transition hover:bg-red-50"
            type="button"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
                <Map className="size-4 text-gray-500" />
                <h2 className="text-sm font-semibold text-gray-900">Схема маршрута</h2>
              </div>
              <RouteMap
                className="h-96 w-full"
                courierId={route.courierId}
                routeToZones={route.routeToZones}
                waypoints={route.waypoints}
              />
            </section>

            <AssignCourierPanel courierId={route.courierId} />

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                  <MapPin className="size-4" />
                </span>
                <h2 className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                  Маршрут
                </h2>
              </div>
              <div className="p-4">
                {route.waypoints.length > 0 ? (
                  route.waypoints.map((waypoint, index) => (
                    <WaypointTimelineItem
                      key={waypoint.id}
                      isLast={index === route.waypoints.length - 1}
                      waypoint={waypoint}
                    />
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    <MissingValue missingNote="нет точек маршрута" />
                  </p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-4">

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Info className="size-4" />
                </span>
                <h2 className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                  Информация о заказе
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 p-4">
                <OrderInfoField
                  label="Номер заказа"
                  missingNote="нет номера заказа"
                  value={`#${route.id}`}
                />
                <OrderInfoField
                  label="Клиент"
                  missingNote="нет данных о клиенте"
                  value={customerLabel}
                />
                <OrderInfoField
                  label="Создан"
                  missingNote="нет даты создания"
                  value={formatShortDateTime(route.createdAt)}
                />
                <OrderInfoField
                  label="Обновлён"
                  missingNote="нет даты обновления"
                  value={formatShortDateTime(route.updatedAt)}
                />
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50/80 px-4 py-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                  <Receipt className="size-4" />
                </span>
                <h2 className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                  Оплата
                </h2>
              </div>
              <div className="p-4">
                <div className="space-y-4">
                  {paymentLegs.length === 0 ? (
                    <p className="text-sm text-gray-400">Детализация пока недоступна</p>
                  ) : (
                    paymentLegs.map((leg, index) => (
                      <PaymentLegBreakdown
                        key={`${leg.pickupWaypointId}-${leg.deliveryWaypointId}`}
                        leg={leg}
                        title={`Доставка · посылка ${index + 1}`}
                      />
                    ))
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-blue-50 px-4 py-3">
                  <span className="text-sm font-bold text-gray-900">Итого к оплате</span>
                  <span className="text-lg font-bold text-blue-600">
                    {formatRoutePrice(route.paymentAmount)}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function DeliveryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const route = useAppSelector(selectCurrentRoute);
  const status = useAppSelector(selectRouteStatus);
  const error = useAppSelector(selectRouteDetailError);
  const routeId = Number(params.id);
  const dashboardHref = useMemo(
    () => buildDashboardHrefWithFilters(searchParams),
    [searchParams],
  );

  useEffect(() => {
    if (!Number.isFinite(routeId)) {
      return;
    }

    dispatch(fetchRoute(routeId));

    return () => {
      dispatch(clearCurrentRoute());
    };
  }, [dispatch, routeId]);

  if (!Number.isFinite(routeId)) {
    return <p className="px-6 py-10 text-sm text-red-600">Некорректный ID доставки</p>;
  }

  if (status === 'loading' && !route) {
    return <p className="px-6 py-10 text-sm text-gray-500">Загрузка...</p>;
  }

  if (status === 'failed') {
    return (
      <div className="px-6 py-10">
        <p className="text-sm text-red-600">{error}</p>
        <button
          className="mt-4 text-sm text-blue-600 hover:underline"
          onClick={() => router.push(dashboardHref)}
          type="button"
        >
          Вернуться к списку
        </button>
      </div>
    );
  }

  if (!route || route.id !== routeId) {
    return <p className="px-6 py-10 text-sm text-gray-500">Загрузка...</p>;
  }

  return <DeliveryDetailContent route={route} />;
}
