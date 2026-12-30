'use client';

import { useMemo, useRef, useState, type ComponentType } from 'react';
import {
  Layers,
  Minus,
  Navigation,
  Package,
  Plus,
  Warehouse,
  type LucideProps,
} from 'lucide-react';
import type { LngLat, YMapLocationRequest } from '@yandex/ymaps3-types';

import type { Route, WaypointType } from '@/lib/entity/route';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { Dropdown } from '@/lib/shared/ui/dropdown';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

import { getCourierMapLocation } from '../lib/get-courier-map-location';
import {
  groupCourierRoutesIntoMapPoints,
  mergeCourierMapPoints,
  type CourierMapPointGroup,
} from '../lib/group-courier-map-points';
import { useCourierGeolocation } from '../lib/use-courier-geolocation';
import { CourierMapPointTooltip } from './courier-map-point-tooltip';

export type CourierMapLayer = 'available' | 'inProgress' | 'all';

type CourierOrdersMapProps = {
  availableRoutes: Route[];
  inProgressRoutes: Route[];
  layer: CourierMapLayer;
  onLayerChange: (layer: CourierMapLayer) => void;
};

type MarkerIcon = ComponentType<LucideProps>;

const MIN_ZOOM = 3;
const MAX_ZOOM = 21;

const LAYER_OPTIONS: { value: CourierMapLayer; label: string }[] = [
  { value: 'available', label: 'Доступные' },
  { value: 'inProgress', label: 'В работе' },
  { value: 'all', label: 'Все' },
];

function getWaypointMarker(waypointType: WaypointType | null): {
  Icon: MarkerIcon;
  className: string;
  label: string;
} {
  switch (waypointType) {
    case 'PICKUP':
    case 'RETURN':
      return {
        Icon: Warehouse,
        className: 'bg-waypoint-pickup',
        label: waypointType === 'RETURN' ? 'Возврат' : 'Забор',
      };
    case 'DELIVERY':
      return {
        Icon: Package,
        className: 'bg-waypoint-delivery',
        label: 'Доставка',
      };
    default:
      return {
        Icon: Package,
        className: 'bg-gray-400',
        label: 'Точка',
      };
  }
}

function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function CourierOrdersMap({
  availableRoutes,
  inProgressRoutes,
  layer,
  onLayerChange,
}: CourierOrdersMapProps) {
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();
  const courierPosition = useCourierGeolocation();
  const mapPoints = useMemo<CourierMapPointGroup[]>(() => {
    const groups: CourierMapPointGroup[] = [];

    if (layer === 'available' || layer === 'all') {
      groups.push(
        ...groupCourierRoutesIntoMapPoints(availableRoutes, 'available'),
      );
    }

    if (layer === 'inProgress' || layer === 'all') {
      groups.push(
        ...groupCourierRoutesIntoMapPoints(inProgressRoutes, 'inProgress'),
      );
    }

    return mergeCourierMapPoints(groups);
  }, [availableRoutes, inProgressRoutes, layer]);

  const [userLocation, setUserLocation] = useState<YMapLocationRequest | null>(
    null,
  );
  const [fitState, setFitState] = useState<{
    location: YMapLocationRequest;
    withPoints: boolean;
  } | null>(null);
  const [activePointKey, setActivePointKey] = useState<string | null>(null);
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const currentCenterRef = useRef<LngLat>([27.561831, 53.902284]);
  const currentZoomRef = useRef(11);

  if (!userLocation && mapPoints.length > 0 && !fitState?.withPoints) {
    setFitState({
      location: getCourierMapLocation(mapPoints, courierPosition),
      withPoints: true,
    });
  } else if (!userLocation && !fitState && courierPosition) {
    setFitState({
      location: getCourierMapLocation([], courierPosition),
      withPoints: false,
    });
  }

  const mapLocation =
    userLocation ?? fitState?.location ?? getCourierMapLocation([], null);

  const changeZoom = (delta: number) => {
    const nextZoom = clampZoom(currentZoomRef.current + delta);
    currentZoomRef.current = nextZoom;
    setUserLocation({
      center: currentCenterRef.current,
      zoom: nextZoom,
      duration: 200,
    });
  };

  if (!YANDEX_MAPS_API_KEY) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-50 text-sm text-gray-400">
        Укажите NEXT_PUBLIC_YANDEX_MAPS_API_KEY
      </div>
    );
  }

  if (!reactifiedApi) {
    return (
      <div className="flex h-full items-center justify-center bg-gray-50 text-sm text-gray-400">
        Загрузка карты...
      </div>
    );
  }

  const {
    YMap,
    YMapDefaultFeaturesLayer,
    YMapDefaultSchemeLayer,
    YMapListener,
    YMapMarker,
  } = reactifiedApi;

  return (
    <div className="relative h-full w-full">
      <YMap
        key={resolvedTheme}
        className="h-full w-full"
        location={mapLocation}
        theme={resolvedTheme}
      >
        <YMapDefaultSchemeLayer theme={resolvedTheme} />
        <YMapDefaultFeaturesLayer />
        <YMapListener
          onUpdate={({ location }) => {
            currentCenterRef.current = location.center;
            currentZoomRef.current = location.zoom;
          }}
        />
        {mapPoints.map((point) => {
          const { Icon, className: markerClassName, label } = getWaypointMarker(
            point.waypointType,
          );
          const isActive = activePointKey === point.key;
          const hasMultiple = point.deliveries.length > 1;

          return (
            <YMapMarker
              key={point.key}
              coordinates={[point.longitude, point.latitude]}
              zIndex={isActive ? 1000 : 1}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                {isActive ? (
                  <CourierMapPointTooltip
                    deliveries={point.deliveries}
                    onClose={() => setActivePointKey(null)}
                  />
                ) : null}
                <button
                  aria-label={
                    hasMultiple ? `${label} · ${point.deliveries.length}` : label
                  }
                  className={`relative flex size-7 items-center justify-center rounded-full border-2 border-white text-white shadow transition hover:scale-105 ${markerClassName}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setActivePointKey((current) =>
                      current === point.key ? null : point.key,
                    );
                  }}
                  onPointerDown={(event) => event.stopPropagation()}
                  title={label}
                  type="button"
                >
                  <Icon className="size-3.5" strokeWidth={2.25} />
                  {hasMultiple ? (
                    <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-heading text-2xs font-bold text-background">
                      {point.deliveries.length}
                    </span>
                  ) : null}
                </button>
              </div>
            </YMapMarker>
          );
        })}
        {courierPosition ? (
          <YMapMarker
            coordinates={[courierPosition.longitude, courierPosition.latitude]}
            zIndex={2}
          >
            <div
              aria-label="Моё местоположение"
              className="flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-info text-white shadow"
              title="Моё местоположение"
            >
              <Navigation className="size-4" strokeWidth={2.25} />
            </div>
          </YMapMarker>
        ) : null}
      </YMap>

      <div className="absolute top-4 right-4 z-dropdown flex flex-col items-end gap-2">
        <Dropdown
          align="right"
          onClose={() => setIsLayersOpen(false)}
          open={isLayersOpen}
          panelClassName="min-w-[168px]"
          trigger={
            <button
              aria-expanded={isLayersOpen}
              aria-label="Слои"
              className="inline-flex h-10 items-center gap-1.5 rounded-control border border-gray-200 bg-background px-3 text-xs font-bold text-gray-700 shadow-raised transition hover:bg-gray-50"
              onClick={() => setIsLayersOpen((value) => !value)}
              type="button"
            >
              <Layers className="size-4" />
              Слои
            </button>
          }
        >
          <div className="space-y-0.5 p-1.5">
            {LAYER_OPTIONS.map((option) => {
              const isSelected = layer === option.value;

              return (
                <button
                  key={option.value}
                  className={`flex w-full items-center rounded-control px-2.5 py-2 text-left text-sm transition ${
                    isSelected
                      ? 'bg-primary-tint font-bold text-primary'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    onLayerChange(option.value);
                    setIsLayersOpen(false);
                  }}
                  type="button"
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </Dropdown>

        <div className="overflow-hidden rounded-control border border-gray-200 bg-background shadow-raised">
          <button
            aria-label="Приблизить"
            className="flex size-10 items-center justify-center text-gray-700 transition hover:bg-gray-50"
            onClick={() => changeZoom(1)}
            type="button"
          >
            <Plus className="size-4" />
          </button>
          <button
            aria-label="Отдалить"
            className="flex size-10 items-center justify-center border-t border-gray-200 text-gray-700 transition hover:bg-gray-50"
            onClick={() => changeZoom(-1)}
            type="button"
          >
            <Minus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
