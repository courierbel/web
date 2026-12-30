'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Building2, Info, Map, MapPin, Navigation, Phone } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import type { Route, Waypoint } from '@/lib/entity/route';
import {
  clearCurrentRoute,
  fetchCourierRoute,
  formatRouteNumber,
  formatRoutePrice,
  getCourierRewardKopecks,
  formatWaypointAddressDetails,
  formatWaypointPhone,
  formatWaypointTimeRange,
  getCourierWaypointStepLabel,
  getRouteOutsideKm,
  getRoutePickupItems,
  getWaypointItems,
  isRouteCompleted,
  isRouteOverdue,
  isRouteUrgent,
  isWaypointOverdue,
  selectCurrentRoute,
  selectRouteDetailError,
  selectRouteStatus,
  sortWaypointsByArrivalStart,
} from '@/lib/entity/route';
import { ClaimRouteButton } from '@/lib/features/claim-route';
import { ROUTES } from '@/lib/shared/config/routes';
import { Badge } from '@/lib/shared/ui/badge';
import { IconButton } from '@/lib/shared/ui/button';
import { PageState } from '@/lib/shared/ui/state';
import { CourierCurrentStepCard } from '@/lib/widgets/courier-current-step';
import { RouteMap } from '@/lib/widgets/route-map';
import { OptionChipGroup, type OptionChipItem } from '@/lib/widgets/route-wizard-ui';
import { WaypointComment } from '@/lib/widgets/waypoint-comment';

import { CourierDeliveryDetailSkeleton } from './courier-delivery-detail-skeleton';

type DetailTab = 'info' | 'map';

const DETAIL_TABS: readonly OptionChipItem<DetailTab>[] = [
  { value: 'info', label: 'Общая информация', icon: Info },
  { value: 'map', label: 'Карта', icon: Map },
];

const ACTION_CLASS =
  'inline-flex h-cta min-w-0 flex-1 items-center justify-center gap-2 rounded-card border border-gray-200 bg-background px-3 text-base font-bold text-gray-900';

function formatClockTime(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) {
    return null;
  }
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatItemsLabel(items: ReturnType<typeof getWaypointItems>): string | null {
  if (items.length === 0) {
    return null;
  }

  return items
    .map((item) => (item.quantity > 1 ? `${item.title} × ${item.quantity}` : item.title))
    .join(', ');
}

function getCurrentStepTitle(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'Забрать';
    case 'RETURN':
      return 'Вернуть';
    case 'DELIVERY':
    default:
      return 'Привезти';
  }
}

function getWaypointMapsHref(waypoint: Waypoint): string | null {
  if (!Number.isFinite(waypoint.latitude) || !Number.isFinite(waypoint.longitude)) {
    return null;
  }

  return `https://yandex.ru/maps/?rtext=~${waypoint.latitude},${waypoint.longitude}&rtt=auto`;
}

function waypointItems(route: Route, waypoint: Waypoint) {
  return waypoint.waypointType === 'PICKUP'
    ? getRoutePickupItems(route)
    : getWaypointItems(waypoint);
}

function WaypointTypeIcon({ type }: { type: Waypoint['waypointType'] }) {
  const isPickup = type === 'PICKUP' || type === 'RETURN';

  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
        isPickup ? 'bg-heading text-background' : 'bg-gray-100 text-gray-600'
      }`}
    >
      {isPickup ? <Building2 className="size-3.5" /> : <MapPin className="size-3.5" />}
    </span>
  );
}

function TimeWindow({
  overdue,
  window,
}: {
  overdue: boolean;
  window: string;
}) {
  return (
    <p
      className={`mt-3 inline-flex rounded-md px-2.5 py-1.5 text-base font-bold ${
        overdue ? 'bg-error-tint text-error' : 'bg-gray-100 text-gray-800'
      }`}
    >
      {window}
    </p>
  );
}

function MapsAction({ waypoint }: { waypoint: Waypoint }) {
  const mapsHref = getWaypointMapsHref(waypoint);

  if (!mapsHref) {
    return (
      <span className={`${ACTION_CLASS} pointer-events-none w-full opacity-40`}>
        <Navigation className="size-5 shrink-0" />
        Маршрут
      </span>
    );
  }

  return (
    <a
      href={mapsHref}
      target="_blank"
      rel="noreferrer"
      className={`${ACTION_CLASS} w-full`}
    >
      <Navigation className="size-5 shrink-0" />
      Маршрут
    </a>
  );
}

function AvailablePreviewCard({
  route,
  waypoint,
}: {
  route: Route;
  waypoint: Waypoint;
}) {
  const window = formatWaypointTimeRange(waypoint);
  const itemsLabel = formatItemsLabel(waypointItems(route, waypoint));
  const overdue = isWaypointOverdue(waypoint);

  return (
    <section className="rounded-card-lg border border-gray-200 bg-background p-4">
      <p className="text-sm font-bold tracking-wide text-gray-500 uppercase">
        Первая точка
      </p>
      <h2 className="mt-1 text-2xl leading-8 font-extrabold text-gray-900">
        {getCurrentStepTitle(waypoint.waypointType)}
      </h2>
      <p className="mt-3 text-xl leading-7 font-bold text-gray-900">
        {waypoint.address || 'Адрес не указан'}
      </p>
      {window ? <TimeWindow overdue={overdue} window={window} /> : null}
      {itemsLabel ? (
        <p className="mt-3 text-base leading-6 font-medium text-gray-800">{itemsLabel}</p>
      ) : null}
      <div className="mt-4">
        <MapsAction waypoint={waypoint} />
      </div>
      <p className="mt-3 text-base leading-6 text-gray-500">
        Контакты и точные детали точек откроются после принятия заказа
      </p>
    </section>
  );
}

function WaypointListRow({
  revealDetails,
  route,
  waypoint,
}: {
  revealDetails: boolean;
  route: Route;
  waypoint: Waypoint;
}) {
  const details = revealDetails ? formatWaypointAddressDetails(waypoint) : null;
  const window = formatWaypointTimeRange(waypoint);
  const itemsLabel = formatItemsLabel(waypointItems(route, waypoint));
  const phoneLabel = revealDetails ? formatWaypointPhone(waypoint.phone) : null;

  return (
    <div className="rounded-card border border-gray-200 bg-background p-4">
      <div className="flex items-start gap-3">
        <WaypointTypeIcon type={waypoint.waypointType} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold tracking-wide text-gray-500 uppercase">
              {getCourierWaypointStepLabel(waypoint.waypointType)}
            </p>
            {window ? (
              <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-sm font-bold text-gray-700">
                {window}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-base leading-6 font-bold text-gray-900">
            {waypoint.address || 'Адрес не указан'}
          </p>
          {details ? (
            <p className="mt-0.5 text-base leading-6 text-gray-600">{details}</p>
          ) : null}
          {itemsLabel ? (
            <p className="mt-2 text-base leading-6 text-gray-700">{itemsLabel}</p>
          ) : null}
          {revealDetails ? (
            <WaypointComment
              className="mt-2 text-base leading-6 break-words text-gray-600"
              comment={waypoint.comment}
            />
          ) : null}
          {phoneLabel && waypoint.phone ? (
            <a
              href={`tel:${waypoint.phone}`}
              className="mt-2 inline-flex items-center gap-2 text-base font-bold text-primary"
            >
              <Phone className="size-4" />
              {phoneLabel}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function VisitedWaypointRow({
  route,
  waypoint,
}: {
  route: Route;
  waypoint: Waypoint;
}) {
  const details = formatWaypointAddressDetails(waypoint);
  const itemsLabel = formatItemsLabel(waypointItems(route, waypoint));
  const arrivedAt = formatClockTime(waypoint.actualArrivalTime);

  return (
    <div className="flex items-start gap-3 py-3">
      <WaypointTypeIcon type={waypoint.waypointType} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold tracking-wide text-gray-500 uppercase">
          {getCourierWaypointStepLabel(waypoint.waypointType)}
          {arrivedAt ? ` · ${arrivedAt}` : null}
        </p>
        <p className="mt-0.5 text-base leading-6 font-bold text-gray-600">
          {waypoint.address || 'Адрес не указан'}
        </p>
        {details ? (
          <p className="mt-0.5 text-base leading-6 text-gray-500">{details}</p>
        ) : null}
        {itemsLabel ? (
          <p className="mt-1 text-base leading-6 text-gray-500">{itemsLabel}</p>
        ) : null}
        <WaypointComment
          className="mt-1 text-base leading-6 break-words text-gray-500"
          comment={waypoint.comment}
        />
      </div>
    </div>
  );
}

function RouteBadges({ route }: { route: Route }) {
  const overdue = isRouteOverdue(route);
  const urgent = isRouteUrgent(route);
  const outsideKm = getRouteOutsideKm(route);
  const hasBadges = overdue || (urgent && !overdue) || outsideKm != null;

  if (!hasBadges) {
    return null;
  }

  return (
    <div className="ml-auto flex min-w-0 flex-wrap justify-end gap-1.5">
      {overdue ? <Badge tone="error">Просрочено</Badge> : null}
      {urgent && !overdue ? <Badge tone="warning">Срочно</Badge> : null}
      {outsideKm != null ? (
        <Badge tone="neutral">За МКАД {outsideKm} км</Badge>
      ) : null}
    </div>
  );
}

function CourierDetailHeader({ route }: { route: Route }) {
  return (
    <div className="shrink-0 border-b border-gray-200 bg-background px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5">
      <div className="flex items-center gap-2">
        <IconButton aria-label="Назад" href={ROUTES.home} size="sm">
          <ArrowLeft className="size-4" />
        </IconButton>
        <h1 className="shrink-0 text-lg font-bold text-gray-900">
          {formatRouteNumber(route.id)}
        </h1>
        <RouteBadges route={route} />
      </div>
    </div>
  );
}

function RoutePaymentLine({ route }: { route: Route }) {
  return (
    <p className="text-base text-gray-600">
      Вознаграждение ·{' '}
      <span className="font-bold text-gray-900">
        {formatRoutePrice(getCourierRewardKopecks(route))}
      </span>
    </p>
  );
}

function RouteDetailLayout({
  children,
  footer,
  route,
}: {
  children: ReactNode;
  footer?: ReactNode;
  route: Route;
}) {
  const [tab, setTab] = useState<DetailTab>('info');

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-page max-md:pb-mobile-nav-clearance">
      <CourierDetailHeader route={route} />

      <div className="shrink-0 px-4 pt-4">
        <OptionChipGroup
          ariaLabel="Раздел заказа"
          options={DETAIL_TABS}
          value={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'info' ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-4 pb-4">{children}</div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 px-4 py-4">
          <div className="h-full overflow-hidden rounded-card-lg border border-gray-200 bg-background">
            <RouteMap
              className="h-full w-full"
              courierId={route.courierId}
              routeToZones={route.routeToZones}
              waypoints={route.waypoints}
            />
          </div>
        </div>
      )}

      {footer ? (
        <div className="shrink-0 border-t border-gray-200 bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

function OwnedRouteWorkView({ route }: { route: Route }) {
  const sorted = useMemo(
    () => sortWaypointsByArrivalStart(route.waypoints),
    [route.waypoints],
  );
  const pending = sorted.filter((waypoint) => waypoint.actualArrivalTime == null);
  const visited = sorted.filter((waypoint) => waypoint.actualArrivalTime != null);
  const current = pending[0] ?? null;
  const upcoming = pending.slice(1);
  const completed = isRouteCompleted(route);

  return (
    <RouteDetailLayout route={route}>
      {current ? (
        <CourierCurrentStepCard route={route} waypoint={current} />
      ) : (
        <p className="rounded-card-lg border border-gray-200 bg-background p-4 text-base text-gray-600">
          Все точки посещены
        </p>
      )}

      {upcoming.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-bold text-gray-900">Дальше</h2>
          {upcoming.map((waypoint) => (
            <WaypointListRow
              key={waypoint.id}
              revealDetails
              route={route}
              waypoint={waypoint}
            />
          ))}
        </section>
      ) : null}

      {visited.length > 0 ? (
        <details
          className="rounded-card border border-gray-200 bg-background px-4"
          open={completed || undefined}
        >
          <summary className="cursor-pointer py-4 text-base font-bold text-gray-900">
            Посещённые точки · {visited.length}
          </summary>
          <div className="divide-y divide-gray-100 border-t border-gray-100 pb-1">
            {visited.map((waypoint) => (
              <VisitedWaypointRow
                key={waypoint.id}
                route={route}
                waypoint={waypoint}
              />
            ))}
          </div>
        </details>
      ) : null}

      <RoutePaymentLine route={route} />
    </RouteDetailLayout>
  );
}

function AvailableRoutePreviewView({
  canClaim,
  route,
}: {
  canClaim: boolean;
  route: Route;
}) {
  const sorted = useMemo(
    () => sortWaypointsByArrivalStart(route.waypoints),
    [route.waypoints],
  );
  const first = sorted[0] ?? null;
  const rest = sorted.slice(1);

  return (
    <RouteDetailLayout
      route={route}
      footer={
        canClaim ? (
          <ClaimRouteButton
            route={route}
            routeId={route.id}
            label={`Взять в работу за ${formatRoutePrice(getCourierRewardKopecks(route))}`}
            size="lg"
            className="w-full"
          />
        ) : undefined
      }
    >
      {first ? <AvailablePreviewCard route={route} waypoint={first} /> : null}

      {rest.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-bold text-gray-900">Дальше</h2>
          {rest.map((waypoint) => (
            <WaypointListRow
              key={waypoint.id}
              revealDetails={false}
              route={route}
              waypoint={waypoint}
            />
          ))}
        </section>
      ) : null}

      {!canClaim ? (
        <p className="text-base leading-6 text-gray-500">
          Этот заказ уже назначен другому курьеру
        </p>
      ) : null}

      <RoutePaymentLine route={route} />
    </RouteDetailLayout>
  );
}

export function CourierDeliveryDetailPage() {
  const params = useParams<{ id: string }>();
  const routeId = Number(params.id);
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const route = useAppSelector(selectCurrentRoute);
  const status = useAppSelector(selectRouteStatus);
  const error = useAppSelector(selectRouteDetailError);

  useEffect(() => {
    if (!Number.isFinite(routeId)) {
      return;
    }
    void dispatch(fetchCourierRoute(routeId));
    return () => {
      dispatch(clearCurrentRoute());
    };
  }, [dispatch, routeId]);

  if (!Number.isFinite(routeId)) {
    return <PageState tone="error">Некорректный идентификатор заказа</PageState>;
  }

  if (status === 'idle' || status === 'loading' || !route) {
    if (status === 'failed') {
      return <PageState tone="error">{error ?? 'Не удалось загрузить заказ'}</PageState>;
    }
    return <CourierDeliveryDetailSkeleton />;
  }

  const myCourierId = profile?.role === 'COURIER' ? profile.courier.id : null;
  const isMine = myCourierId != null && route.courierId === myCourierId;
  const isAvailable = route.courierId == null;

  if (isMine) {
    return <OwnedRouteWorkView route={route} />;
  }

  return <AvailableRoutePreviewView canClaim={isAvailable} route={route} />;
}
