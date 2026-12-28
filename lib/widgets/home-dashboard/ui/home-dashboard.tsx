'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Route as RouteIcon } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  createDraft,
  fetchCompleteRoutesRequest,
  fetchIncompleteRoutesRequest,
  formatRoutePrice,
  getLocalDayBoundsIso,
  ROUTE_ORDER_STATUS_META,
  type Route,
} from '@/lib/entity/route';
import {
  fetchMyTransactionsRequest,
  type Transaction,
} from '@/lib/entity/transaction';
import { startCreateRoute } from '@/lib/features/start-route';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { useIsDesktop } from '@/lib/shared/lib/hooks';

import { BalanceCard } from './balance-card';
import { CreateDeliveryCta } from './create-delivery-cta';
import { DashboardGreeting } from './dashboard-greeting';
import { DashboardIssue } from './dashboard-issue';
import { HeroDeliveryCarousel } from './hero-delivery-carousel';
import {
  HeroDeliveryCarouselSkeleton,
  MetricsGridSkeleton,
  RecentDeliveriesSkeleton,
  RecentTransactionsSkeleton,
} from './home-dashboard-skeletons';
import { MetricsGrid, type DashboardMetric } from './metrics-grid';
import { RecentDeliveries } from './recent-deliveries';
import { RecentTransactions } from './recent-transactions';

const RECENT_LIMIT = 3;

function countDeliveredParcels(routes: Route[]): number {
  return routes.reduce((total, route) => {
    const parcels = route.waypoints
      .filter((waypoint) => waypoint.waypointType === 'DELIVERY')
      .reduce((waypointTotal, waypoint) => {
        const items = waypoint.deliveries.reduce((deliveryTotal, entry) => {
          return (
            deliveryTotal +
            entry.delivery.items.reduce((itemTotal, item) => itemTotal + (item.quantity || 1), 0)
          );
        }, 0);
        return waypointTotal + (items > 0 ? items : 1);
      }, 0);
    return total + parcels;
  }, 0);
}

export function HomeDashboard() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isDesktop = useIsDesktop();
  const profile = useAppSelector((state) => state.user.profile);

  const [incomplete, setIncomplete] = useState<Route[]>([]);
  const [completeToday, setCompleteToday] = useState<Route[]>([]);
  const [recentDeliveries, setRecentDeliveries] = useState<Route[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const dayBounds = getLocalDayBoundsIso();
        const [incompleteRoutes, completeTodayResult, recentRoutesResult, transactionsResult] =
          await Promise.all([
            fetchIncompleteRoutesRequest({ limit: 20 }),
            fetchCompleteRoutesRequest({
              limit: 100,
              courierShiftStartFrom: dayBounds.from,
              courierShiftStartTo: dayBounds.to,
            }),
            fetchCompleteRoutesRequest({ limit: RECENT_LIMIT, page: 1 }),
            fetchMyTransactionsRequest({ limit: RECENT_LIMIT, page: 1 }),
          ]);

        if (cancelled) {
          return;
        }

        setIncomplete(incompleteRoutes);
        setCompleteToday(completeTodayResult.items);
        setRecentDeliveries(recentRoutesResult.items.slice(0, RECENT_LIMIT));
        setRecentTransactions(transactionsResult.items.slice(0, RECENT_LIMIT));
      } catch {
        if (!cancelled) {
          setIncomplete([]);
          setCompleteToday([]);
          setRecentDeliveries([]);
          setRecentTransactions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayName =
    profile?.role === 'CUSTOMER' && profile.customer?.title
      ? profile.customer.title
      : profile?.phone
        ? formatPhone(profile.phone)
        : 'Клиент';

  const companyName =
    profile?.role === 'CUSTOMER' && profile.customer?.legalData?.organizationName
      ? profile.customer.legalData.organizationName
      : null;

  const deliveredParcelsToday = useMemo(
    () => countDeliveredParcels(completeToday),
    [completeToday],
  );

  const metrics = useMemo<DashboardMetric[]>(
    () => [
      {
        id: 'active',
        eyebrow: 'В пути',
        label: 'Активные маршруты',
        value: String(incomplete.length),
        icon: RouteIcon,
        tintClass: 'text-primary',
        tintBgClass: 'bg-primary-tint',
      },
      {
        id: 'delivered',
        eyebrow: 'За день',
        label: 'Доставлено посылок',
        value: String(deliveredParcelsToday),
        icon: Package,
        tintClass: ROUTE_ORDER_STATUS_META.delivered.colorClass,
        tintBgClass: ROUTE_ORDER_STATUS_META.delivered.backgroundClass,
      },
    ],
    [incomplete.length, deliveredParcelsToday],
  );

  const balance = profile?.balance ?? 0;

  const onCreateDelivery = async () => {
    setCreateError(null);
    setIsCreatingDraft(true);
    try {
      await startCreateRoute(
        async () => {
          const result = await dispatch(createDraft());
          if (createDraft.rejected.match(result)) {
            throw new Error((result.payload as string) ?? 'Не удалось создать черновик');
          }
        },
        (path) => router.push(path),
        { isDesktop },
      );
    } catch {
      setCreateError('Не удалось создать черновик. Попробуйте ещё раз.');
    } finally {
      setIsCreatingDraft(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-page">
      <div className="flex w-full flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:flex-row lg:items-start lg:gap-6 lg:px-8 lg:py-8">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <DashboardGreeting displayName={displayName} companyName={companyName} />

          <div className="lg:hidden">
            <CreateDeliveryCta
              loading={isCreatingDraft}
              onClick={() => void onCreateDelivery()}
            />
          </div>

          {isLoading ? (
            <HeroDeliveryCarouselSkeleton />
          ) : incomplete.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-midnight">Активные доставки</h2>
              <HeroDeliveryCarousel routes={incomplete} />
            </section>
          ) : null}

          {createError ? <DashboardIssue message={createError} /> : null}

          {isLoading ? (
            <RecentDeliveriesSkeleton />
          ) : (
            <RecentDeliveries routes={recentDeliveries} />
          )}
        </div>

        <div className="flex w-full shrink-0 flex-col gap-5 lg:max-w-[400px] xl:max-w-[440px]">
          <div className="hidden lg:block">
            <CreateDeliveryCta
              loading={isCreatingDraft}
              onClick={() => void onCreateDelivery()}
            />
          </div>
          {isLoading ? <MetricsGridSkeleton /> : <MetricsGrid metrics={metrics} />}
          <BalanceCard amountLabel={formatRoutePrice(balance)} />
          {isLoading ? (
            <RecentTransactionsSkeleton />
          ) : (
            <RecentTransactions transactions={recentTransactions} />
          )}
        </div>
      </div>
    </div>
  );
}
