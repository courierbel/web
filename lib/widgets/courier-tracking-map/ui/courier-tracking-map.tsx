'use client';

import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Package, Truck, Warehouse, type LucideProps } from 'lucide-react';
import type { YMapLocationRequest } from '@yandex/ymaps3-types';

import type { CourierLocationPoint } from '@/lib/entity/courier-tracking';
import type { Route, WaypointType } from '@/lib/entity/route';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

import { getTrackingMapLocation } from '../lib/get-tracking-map-location';
import { groupRoutesIntoMapPoints } from '../lib/group-routes-into-map-points';
import { MapPointTooltip } from './map-point-tooltip';

export type CourierLabelById = Record<number, string>;

type CourierTrackingMapProps = {
  className?: string;
  labelsByCourierId?: CourierLabelById;
  locations: CourierLocationPoint[];
  routes?: Route[];
};

type MarkerIcon = ComponentType<LucideProps>;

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

export function CourierTrackingMap({
  className,
  labelsByCourierId,
  locations,
  routes = [],
}: CourierTrackingMapProps) {
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();
  const mapPoints = useMemo(() => groupRoutesIntoMapPoints(routes), [routes]);
  const [mapLocation, setMapLocation] = useState<YMapLocationRequest>(() =>
    getTrackingMapLocation([], []),
  );
  const [activePointKey, setActivePointKey] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);
  const hasFittedRef = useRef(false);

  useEffect(() => {
    if (hasFittedRef.current) {
      return;
    }

    if (locations.length === 0 && mapPoints.length === 0) {
      return;
    }

    setMapLocation(getTrackingMapLocation(locations, mapPoints));
    hasFittedRef.current = true;
  }, [locations, mapPoints]);

  useEffect(() => {
    setSelectedRouteId(null);
  }, [activePointKey]);

  if (!YANDEX_MAPS_API_KEY) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-50 text-sm text-gray-400 ${className ?? ''}`}
      >
        Укажите NEXT_PUBLIC_YANDEX_MAPS_API_KEY
      </div>
    );
  }

  if (!reactifiedApi) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-50 text-sm text-gray-400 ${className ?? ''}`}
      >
        Загрузка карты...
      </div>
    );
  }

  const { YMap, YMapDefaultFeaturesLayer, YMapDefaultSchemeLayer, YMapMarker } =
    reactifiedApi;

  return (
    <div className={className}>
      <YMap key={resolvedTheme} location={mapLocation} theme={resolvedTheme}>
        <YMapDefaultSchemeLayer theme={resolvedTheme} />
        <YMapDefaultFeaturesLayer />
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
                  <MapPointTooltip
                    deliveries={point.deliveries}
                    onClose={() => setActivePointKey(null)}
                    onSelectDelivery={setSelectedRouteId}
                    selectedRouteId={selectedRouteId}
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
        {locations.map((point) => {
          const label =
            labelsByCourierId?.[point.courierId] ?? `Курьер #${point.courierId}`;

          return (
            <YMapMarker
              key={`courier-${point.courierId}`}
              coordinates={[point.longitude, point.latitude]}
              zIndex={2}
            >
              <div
                aria-label={label}
                className="flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-success text-white shadow"
                title={label}
              >
                <Truck className="size-4" strokeWidth={2.25} />
              </div>
            </YMapMarker>
          );
        })}
      </YMap>
    </div>
  );
}
