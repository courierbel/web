'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ChevronDown, Layers } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierLocationsRequest,
  type CourierLocationPoint,
} from '@/lib/entity/courier-tracking';
import {
  fetchAdminRoutes,
  getRouteKanbanColumn,
  selectRoutes,
  type Route,
  type RouteKanbanColumn,
} from '@/lib/entity/route';
import { selectCouriers, useEnsureCouriers } from '@/lib/entity/user';
import { CourierMapPage } from '@/lib/page/courier-map';
import { Dropdown, FilterButton, PageToolbar } from '@/lib/shared/ui';
import { PageState } from '@/lib/shared/ui/state';
import {
  CourierTrackingMap,
  type CourierLabelById,
} from '@/lib/widgets/courier-tracking-map';
import { TrackingCouriersPanel } from '@/lib/widgets/tracking-couriers-panel';

const POLL_INTERVAL_MS = 4_000;

const ACTIVE_ROUTE_COLUMNS: RouteKanbanColumn[] = [
  'waiting',
  'accepted',
  'in_transit',
];

type MarkerVisibility = {
  couriers: boolean;
  availableDeliveries: boolean;
  inProgressDeliveries: boolean;
};

const DEFAULT_MARKER_VISIBILITY: MarkerVisibility = {
  couriers: true,
  availableDeliveries: true,
  inProgressDeliveries: true,
};

const MARKER_OPTIONS: {
  key: keyof MarkerVisibility;
  label: string;
}[] = [
  { key: 'couriers', label: 'Курьеры' },
  { key: 'availableDeliveries', label: 'Доступные доставки (без курьера)' },
  { key: 'inProgressDeliveries', label: 'Доставки в работе (есть курьер)' },
];

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Не удалось загрузить позиции курьеров';
}

function isAvailableDelivery(route: Route): boolean {
  return getRouteKanbanColumn(route) === 'waiting';
}

function isInProgressDelivery(route: Route): boolean {
  const column = getRouteKanbanColumn(route);
  return column === 'accepted' || column === 'in_transit';
}

function StaffTrackingPage() {
  useEnsureCouriers();
  const dispatch = useAppDispatch();
  const couriers = useAppSelector(selectCouriers);
  const routes = useAppSelector(selectRoutes);
  const [locations, setLocations] = useState<CourierLocationPoint[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [markerVisibility, setMarkerVisibility] = useState<MarkerVisibility>(
    DEFAULT_MARKER_VISIBILITY,
  );
  const [isLayersOpen, setIsLayersOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchAdminRoutes({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | undefined;
    let hasLoaded = false;

    const poll = async () => {
      if (!hasLoaded) {
        setStatus('loading');
      }

      try {
        const nextLocations = await fetchCourierLocationsRequest();

        if (cancelled) {
          return;
        }

        setLocations(nextLocations);
        setError(null);
        setStatus('succeeded');
        hasLoaded = true;
        setHasLoadedOnce(true);
      } catch (pollError) {
        if (cancelled) {
          return;
        }

        setError(getErrorMessage(pollError));
        setStatus('failed');
      } finally {
        if (!cancelled) {
          timeoutId = window.setTimeout(poll, POLL_INTERVAL_MS);
        }
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  const activeRoutes = useMemo<Route[]>(
    () =>
      routes.filter((route) =>
        ACTIVE_ROUTE_COLUMNS.includes(getRouteKanbanColumn(route)),
      ),
    [routes],
  );

  const visibleRoutes = useMemo(() => {
    return activeRoutes.filter((route) => {
      if (isAvailableDelivery(route)) {
        return markerVisibility.availableDeliveries;
      }

      if (isInProgressDelivery(route)) {
        return markerVisibility.inProgressDeliveries;
      }

      return false;
    });
  }, [activeRoutes, markerVisibility]);

  const visibleLocations = useMemo(
    () => (markerVisibility.couriers ? locations : []),
    [locations, markerVisibility.couriers],
  );

  const labelsByCourierId = useMemo<CourierLabelById>(() => {
    const labels: CourierLabelById = {};

    for (const user of couriers?.items ?? []) {
      if (!user.courier) {
        continue;
      }

      labels[user.courier.id] = user.courier.title || user.phone;
    }

    return labels;
  }, [couriers?.items]);

  const trackedCourierIds = useMemo(
    () => new Set(locations.map((point) => point.courierId)),
    [locations],
  );

  const hasHiddenMarkers = MARKER_OPTIONS.some(
    (option) => !markerVisibility[option.key],
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto md:overflow-hidden">
      <PageToolbar
        title="Карта"
        search={
          <>
            <Dropdown
              open={isLayersOpen}
              onClose={() => {
                setIsLayersOpen(false);
              }}
              panelClassName="min-w-[240px]"
              trigger={
                <FilterButton
                  active={hasHiddenMarkers}
                  aria-expanded={isLayersOpen}
                  onClick={() => setIsLayersOpen((value) => !value)}
                >
                  <Layers className="size-3.5 text-current" />
                  Слои
                  <ChevronDown className="size-3.5 text-gray-400" />
                </FilterButton>
              }
            >
              <div className="space-y-1 p-2">
                {MARKER_OPTIONS.map((option) => (
                  <label
                    key={option.key}
                    className="flex cursor-pointer items-center gap-2.5 rounded-control px-2.5 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    <input
                      checked={markerVisibility[option.key]}
                      className="size-4 rounded border-gray-300 text-primary focus:ring-primary/30"
                      onChange={() => {
                        setMarkerVisibility((current) => ({
                          ...current,
                          [option.key]: !current[option.key],
                        }));
                      }}
                      type="checkbox"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </Dropdown>

            {status === 'failed' && error ? (
              <p className="ml-auto text-sm text-error">{error}</p>
            ) : null}
            {status === 'loading' && !hasLoadedOnce ? (
              <p className="ml-auto text-sm text-gray-500">Загрузка…</p>
            ) : null}
          </>
        }
      />

      <div className="grid min-h-0 flex-1 gap-4 p-4 md:overflow-hidden md:p-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <TrackingCouriersPanel
          className="min-h-[240px] lg:min-h-0"
          couriers={couriers?.items ?? []}
          trackedCourierIds={trackedCourierIds}
        />
        <CourierTrackingMap
          className="h-full min-h-[320px] overflow-hidden rounded-card border border-gray-200 bg-background"
          labelsByCourierId={labelsByCourierId}
          locations={visibleLocations}
          routes={visibleRoutes}
        />
      </div>
    </div>
  );
}

export function TrackingPage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return <PageState>Загрузка...</PageState>;
  }

  if (profile.role === 'COURIER') {
    return <CourierMapPage />;
  }

  if (profile.role === 'CUSTOMER') {
    return <PageState>Карта недоступна для вашей роли.</PageState>;
  }

  return <StaffTrackingPage />;
}
