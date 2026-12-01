'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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

function useCloseOnOutsideClick(isOpen: boolean, onClose: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen, onClose]);

  return containerRef;
}

function isAvailableDelivery(route: Route): boolean {
  return getRouteKanbanColumn(route) === 'waiting';
}

function isInProgressDelivery(route: Route): boolean {
  const column = getRouteKanbanColumn(route);
  return column === 'accepted' || column === 'in_transit';
}

export function TrackingPage() {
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
  const hasLoadedOnceRef = useRef(false);
  const [markerVisibility, setMarkerVisibility] = useState<MarkerVisibility>(
    DEFAULT_MARKER_VISIBILITY,
  );
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const layersRef = useCloseOnOutsideClick(isLayersOpen, () => {
    setIsLayersOpen(false);
  });

  useEffect(() => {
    dispatch(fetchAdminRoutes({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | undefined;

    const poll = async () => {
      if (!hasLoadedOnceRef.current) {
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
        hasLoadedOnceRef.current = true;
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
    <div className="flex h-full min-h-0 flex-col">
      <section className="border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <h1 className="mr-1 text-lg font-bold text-gray-900">Карта</h1>

          <div ref={layersRef} className="relative">
            <button
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 ${
                hasHiddenMarkers ? 'border-blue-200 bg-blue-50 text-blue-700' : ''
              }`}
              onClick={() => setIsLayersOpen((value) => !value)}
              type="button"
            >
              <Layers className="size-3.5 text-current" />
              Слои
              <ChevronDown className="size-3.5 text-gray-400" />
            </button>

            {isLayersOpen ? (
              <div className="absolute top-[calc(100%+4px)] left-0 z-20 min-w-[240px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                <div className="space-y-1 p-2">
                  {MARKER_OPTIONS.map((option) => (
                    <label
                      key={option.key}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <input
                        checked={markerVisibility[option.key]}
                        className="size-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500/30"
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
              </div>
            ) : null}
          </div>

          {status === 'failed' && error ? (
            <p className="ml-auto text-sm text-red-600">{error}</p>
          ) : null}
          {status === 'loading' && !hasLoadedOnce ? (
            <p className="ml-auto text-sm text-gray-500">Загрузка...</p>
          ) : null}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <TrackingCouriersPanel
          className="min-h-[240px] lg:min-h-0"
          couriers={couriers?.items ?? []}
          trackedCourierIds={trackedCourierIds}
        />
        <CourierTrackingMap
          className="h-full min-h-[320px] overflow-hidden rounded-xl border border-gray-200 bg-white"
          labelsByCourierId={labelsByCourierId}
          locations={visibleLocations}
          routes={visibleRoutes}
        />
      </div>
    </div>
  );
}
