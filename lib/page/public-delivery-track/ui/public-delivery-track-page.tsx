'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import axios from 'axios';
import {
  Check,
  ChevronLeft,
  Clock,
  LocateFixed,
  MapPin,
  Package,
  Truck,
  User,
} from 'lucide-react';

import { formatRouteNumber } from '@/lib/entity/route';
import {
  fetchPublicCourierLocationRequest,
  fetchPublicDeliveryTrackRequest,
  getPublicTrackStatus,
  PUBLIC_TRACK_STATUS_LABELS,
  PUBLIC_TRACK_STATUS_TITLES,
  shouldPollPublicCourierLocation,
  type PublicCourierLocation,
  type PublicDeliveryTrack,
  type PublicTrackStatus,
  type PublicTrackWaypoint,
} from '@/lib/entity/public-delivery-track';
import { PublicDeliveryMap } from '@/lib/widgets/public-delivery-map';

const LOCATION_POLL_MS = 4_000;
const SNAPSHOT_POLL_MS = 30_000;

const PROGRESS_STEPS = [
  { id: 'picked_up', label: 'Забрано' },
  { id: 'on_the_way', label: 'В пути' },
  { id: 'arrived', label: 'Доставлено' },
] as const;

function subscribeNoop(): () => void {
  return () => {};
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) {
      return 'Ссылка недействительна или доставка ещё не опубликована';
    }

    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Не удалось загрузить данные доставки';
}

function formatItemsCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} позиция`;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} позиции`;
  }

  return `${count} позиций`;
}

function formatTimeWindow(waypoint: PublicTrackWaypoint): string | null {
  if (!waypoint.arrivalStart) {
    return null;
  }

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

  if (waypoint.arrivalEnd) {
    return `${formatTime(waypoint.arrivalStart)}–${formatTime(waypoint.arrivalEnd)}`;
  }

  return formatTime(waypoint.arrivalStart);
}

function getItemsCount(track: PublicDeliveryTrack): number {
  return track.delivery.deliveries.reduce(
    (sum, entry) =>
      sum + entry.delivery.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );
}

function getCourierInitials(title: string | null | undefined): string {
  if (!title) {
    return 'C';
  }

  const parts = title.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return 'C';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function ProgressTracker({ status }: { status: PublicTrackStatus }) {
  const currentIndex =
    status === 'delivered' ? 2 : status === 'in_transit' ? 1 : 0;
  const filledWidth =
    status === 'delivered' ? 'calc(100% - 48px)' : status === 'in_transit' ? '50%' : '0%';

  return (
    <div className="pt-1">
      <div className="relative flex items-start justify-between px-1">
        <div className="absolute top-[11px] right-6 left-6 h-0.5 bg-gray-200" />
        <div
          className="absolute top-[11px] left-6 h-0.5 bg-primary transition-all"
          style={{ width: filledWidth }}
        />

        {PROGRESS_STEPS.map((step, index) => {
          const isDone = index < currentIndex || status === 'delivered';
          const isCurrent = index === currentIndex && status !== 'delivered';

          return (
            <div key={step.id} className="relative z-10 flex w-20 flex-col items-center">
              <div
                className={`flex size-6 items-center justify-center rounded-full border-2 ${
                  isDone
                    ? 'border-success bg-success text-white'
                    : isCurrent
                      ? 'border-primary bg-primary text-white'
                      : 'border-gray-200 bg-background'
                }`}
              >
                {isDone ? (
                  <Check className="size-3.5" strokeWidth={3} />
                ) : isCurrent ? (
                  <span className="size-2 rounded-full bg-white" />
                ) : null}
              </div>
              <p
                className={`mt-2 text-center text-2xs font-bold tracking-label uppercase ${
                  isDone || isCurrent ? 'text-heading' : 'text-gray-400'
                }`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PublicDeliveryTrackPage({ token }: { token: string }) {
  const [track, setTrack] = useState<PublicDeliveryTrack | null>(null);
  const [courierLocation, setCourierLocation] = useState<PublicCourierLocation | null>(
    null,
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);
  const [recenterNonce, setRecenterNonce] = useState(0);
  const canGoBack = useSyncExternalStore(
    subscribeNoop,
    () => window.history.length > 1,
    () => false,
  );
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let snapshotTimeoutId: number | undefined;

    const loadSnapshot = async () => {
      if (!hasLoadedOnceRef.current) {
        setStatus('loading');
      }

      try {
        const nextTrack = await fetchPublicDeliveryTrackRequest(token);

        if (cancelled) {
          return;
        }

        setTrack(nextTrack);
        setError(null);
        setStatus('succeeded');
        hasLoadedOnceRef.current = true;
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setError(getErrorMessage(loadError));
        setStatus('failed');
      }
    };

    const scheduleSnapshotRefresh = () => {
      snapshotTimeoutId = window.setTimeout(async () => {
        await loadSnapshot();
        if (!cancelled) {
          scheduleSnapshotRefresh();
        }
      }, SNAPSHOT_POLL_MS);
    };

    void loadSnapshot().then(() => {
      if (!cancelled) {
        scheduleSnapshotRefresh();
      }
    });

    return () => {
      cancelled = true;
      if (snapshotTimeoutId !== undefined) {
        window.clearTimeout(snapshotTimeoutId);
      }
    };
  }, [token]);

  const shouldPollLocation = track ? shouldPollPublicCourierLocation(track) : false;

  useEffect(() => {
    if (!shouldPollLocation) {
      setCourierLocation(null);
      return;
    }

    let cancelled = false;
    let locationTimeoutId: number | undefined;

    const pollLocation = async () => {
      try {
        const response = await fetchPublicCourierLocationRequest(token);

        if (!cancelled) {
          setCourierLocation(response.location);
        }
      } catch {
        // Location poll failures should not wipe a valid snapshot.
      } finally {
        if (!cancelled) {
          locationTimeoutId = window.setTimeout(pollLocation, LOCATION_POLL_MS);
        }
      }
    };

    void pollLocation();

    return () => {
      cancelled = true;
      if (locationTimeoutId !== undefined) {
        window.clearTimeout(locationTimeoutId);
      }
    };
  }, [shouldPollLocation, token]);

  const waypoints = useMemo(() => {
    if (!track) {
      return [];
    }

    return [...track.pickups, track.delivery];
  }, [track]);

  const trackStatus = track ? getPublicTrackStatus(track) : null;
  const timeWindow = track ? formatTimeWindow(track.delivery) : null;
  const itemsCount = track ? getItemsCount(track) : 0;
  const addressDetails = track
    ? [
        track.delivery.entrance ? `Подъезд ${track.delivery.entrance}` : null,
        track.delivery.floor ? `Этаж ${track.delivery.floor}` : null,
        track.delivery.apartment ? `Кв. ${track.delivery.apartment}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  if (status === 'loading' || status === 'idle') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-gray-100 px-4">
        <p className="text-sm text-gray-500">Загрузка доставки...</p>
      </main>
    );
  }

  if (status === 'failed' || !track || !trackStatus) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md rounded-card-lg bg-background p-6 text-center shadow-card">
          <Package className="mx-auto size-8 text-gray-300" />
          <h1 className="mt-3 text-lg font-bold text-heading">Доставка не найдена</h1>
          <p className="mt-2 text-sm text-gray-500">
            {error ?? 'Проверьте ссылку и попробуйте снова'}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-dvh overflow-hidden bg-gray-200">
      <PublicDeliveryMap
        className="absolute inset-0 h-full w-full"
        courierLocation={courierLocation}
        recenterNonce={recenterNonce}
        waypoints={waypoints}
      />

      <header className="absolute top-0 right-0 left-0 z-20 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          {canGoBack ? (
            <button
              aria-label="Назад"
              className="flex size-10 items-center justify-center rounded-full bg-background/95 text-heading shadow-raised backdrop-blur"
              onClick={() => window.history.back()}
              type="button"
            >
              <ChevronLeft className="size-5" />
            </button>
          ) : (
            <span aria-hidden className="size-10" />
          )}
          <h1 className="text-base font-bold text-heading drop-shadow-sm">
            Отслеживание
          </h1>
          <button
            aria-label="Центрировать карту"
            className="flex size-10 items-center justify-center rounded-full bg-background/95 text-heading shadow-raised backdrop-blur"
            onClick={() => setRecenterNonce((value) => value + 1)}
            type="button"
          >
            <LocateFixed className="size-5" />
          </button>
        </div>
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex max-h-[78%] flex-col justify-end">
        <div className="pointer-events-auto mx-auto w-full max-w-lg overflow-y-auto overscroll-contain px-4 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1rem))]">
          <section className="mb-3 flex items-center gap-3 rounded-card bg-background px-3.5 py-3 shadow-raised">
            <div
              className={`flex size-11 shrink-0 items-center justify-center rounded-control text-white ${
                trackStatus === 'delivered' ? 'bg-success' : 'bg-primary'
              }`}
            >
              {trackStatus === 'delivered' ? (
                <Check className="size-5" strokeWidth={2.5} />
              ) : (
                <Truck className="size-5" strokeWidth={2.5} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-heading">
                {PUBLIC_TRACK_STATUS_TITLES[trackStatus]}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Статус: {PUBLIC_TRACK_STATUS_LABELS[trackStatus]}
              </p>
            </div>
            <span className="shrink-0 text-sm font-bold text-primary">
              {formatRouteNumber(track.routeId)}
            </span>
          </section>

          <section className="rounded-card-lg bg-background px-5 pt-5 pb-5 shadow-overlay">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-heading">
                Детали
              </h2>
              {itemsCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-3 py-1 text-xs font-bold text-success">
                  <Package className="size-3.5" strokeWidth={2.5} />
                  {formatItemsCount(itemsCount)}
                </span>
              ) : null}
            </div>

            <div className="mt-5 space-y-4">
              {timeWindow ? (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                    <Clock className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-heading">{timeWindow}</p>
                    <p className="mt-0.5 text-xs text-gray-400">Временное окно</p>
                  </div>
                </div>
              ) : null}

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                  <MapPin className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-heading">
                    {track.delivery.address}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {addressDetails || 'Адрес доставки'}
                  </p>
                  {track.delivery.comment?.trim() ? (
                    <p className="mt-1 text-xs text-gray-600">{track.delivery.comment}</p>
                  ) : null}
                </div>
              </div>
            </div>

            {track.courier ? (
              <div className="mt-5 flex items-center gap-3 rounded-card bg-midnight px-3.5 py-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gray-700 text-sm font-bold text-white">
                  {getCourierInitials(track.courier.title)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">
                    {track.courier.title || `Курьер #${track.courier.id}`}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">Ваш курьер</p>
                </div>
                <div className="flex size-9 items-center justify-center rounded-control bg-gray-700 text-gray-300">
                  <User className="size-4" />
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-card bg-gray-100 px-3.5 py-3 text-sm text-gray-500">
                Курьер ещё не назначен
              </div>
            )}

            <div className="mt-6">
              <ProgressTracker status={trackStatus} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
