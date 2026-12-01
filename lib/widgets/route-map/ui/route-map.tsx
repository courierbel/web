'use client';

import { useMemo, type ComponentType } from 'react';
import { Package, Warehouse, Truck, type LucideProps } from 'lucide-react';

import type { RouteToZone, Waypoint } from '@/lib/entity/route';
import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

import { getRouteMapLocation } from '../lib/get-route-map-location';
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
        className: 'bg-blue-500',
        label: waypointType === 'RETURN' ? 'Возврат' : 'Забор',
      };
    case 'DELIVERY':
      return {
        Icon: Package,
        className: 'bg-violet-500',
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
  const courierLocation = useCourierLocation(courierId);
  const location = useMemo(
    () => getRouteMapLocation(waypoints, routeToZones),
    [waypoints, routeToZones],
  );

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
      <YMap location={location}>
        <YMapDefaultSchemeLayer />
        <YMapDefaultFeaturesLayer />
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
              className="flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow"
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
