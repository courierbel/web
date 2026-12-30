'use client';

import { useMemo, type ComponentType } from 'react';
import { Package, Warehouse, Truck, type LucideProps } from 'lucide-react';

import type { RouteToZone, Waypoint } from '@/lib/entity/route';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

import {
  collectWaypointZonePaths,
  getRouteMapLocation,
  getZoneStrokeColor,
} from '../lib/get-route-map-location';
import { useCourierLocation } from '../lib/use-courier-location';

type RouteMapProps = {
  className?: string;
  courierId?: number | null;
  routeToZones?: RouteToZone[];
  waypoints: Waypoint[];
};

type MarkerIcon = ComponentType<LucideProps>;

function getWaypointMarker(waypointType: Waypoint['waypointType']): {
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

export function RouteMap({
  className,
  courierId,
  routeToZones,
  waypoints,
}: RouteMapProps) {
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();
  const courierLocation = useCourierLocation(courierId);
  const pathSegments = useMemo(
    () => collectWaypointZonePaths(waypoints),
    [waypoints],
  );
  const location = useMemo(
    () => getRouteMapLocation(waypoints, routeToZones, pathSegments),
    [waypoints, routeToZones, pathSegments],
  );

  if (!YANDEX_MAPS_API_KEY) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-50 text-sm text-gray-400 ${className ?? ''}`}
      >
        Карта недоступна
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

  const {
    YMap,
    YMapDefaultFeaturesLayer,
    YMapDefaultSchemeLayer,
    YMapFeature,
    YMapMarker,
  } = reactifiedApi;

  return (
    <div className={className}>
      <YMap key={resolvedTheme} location={location} theme={resolvedTheme}>
        <YMapDefaultSchemeLayer theme={resolvedTheme} />
        <YMapDefaultFeaturesLayer />
        {pathSegments.map((segment, index) => (
          <YMapFeature
            key={`path-${index}-${segment.zoneName}`}
            geometry={{
              type: 'LineString',
              coordinates: segment.path,
            }}
            style={{
              stroke: [
                {
                  color: getZoneStrokeColor(segment.zoneName),
                  width: 4,
                },
              ],
            }}
          />
        ))}
        {waypoints.map((waypoint) => {
          const { Icon, className: markerClassName, label } = getWaypointMarker(
            waypoint.waypointType,
          );

          return (
            <YMapMarker
              key={waypoint.id}
              coordinates={[waypoint.longitude, waypoint.latitude]}
            >
              <div
                aria-label={label}
                className={`flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-white shadow ${markerClassName}`}
                title={label}
              >
                <Icon className="size-4" strokeWidth={2.25} />
              </div>
            </YMapMarker>
          );
        })}
        {courierLocation ? (
          <YMapMarker
            key={`courier-${courierLocation.courierId}`}
            coordinates={[courierLocation.longitude, courierLocation.latitude]}
          >
            <div
              aria-label="Курьер"
              className="flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-success text-white shadow"
              title="Курьер"
            >
              <Truck className="size-4" strokeWidth={2.25} />
            </div>
          </YMapMarker>
        ) : null}
      </YMap>
    </div>
  );
}
