'use client';

import { MapPin, type LucideIcon } from 'lucide-react';

import { YANDEX_MAPS_API_KEY } from '@/lib/shared/config/yandex-maps';
import { useResolvedTheme } from '@/lib/shared/lib/theme';
import { Badge } from '@/lib/shared/ui/badge';
import type { AddressSelection } from '@/lib/shared/ui/address-field';
import { useYmapsReactify } from '@/lib/shared/ui/yandex-map';

type AddressMapPreviewProps = {
  address: AddressSelection;
  title: string;
  /** Icon shown next to the title (warehouse for pickup, package for delivery). */
  icon: LucideIcon;
  isDefault?: boolean;
};

export function AddressMapPreview({
  address,
  title,
  icon: Icon,
  isDefault = false,
}: AddressMapPreviewProps) {
  const reactifiedApi = useYmapsReactify();
  const resolvedTheme = useResolvedTheme();

  return (
    <div className="overflow-hidden rounded-card border border-gray-200 bg-background">
      <div className="h-map-sm bg-gray-50">
        {!YANDEX_MAPS_API_KEY || !reactifiedApi ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-gray-400">
            {YANDEX_MAPS_API_KEY ? 'Загрузка карты…' : 'Карта недоступна'}
          </div>
        ) : (
          (() => {
            const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker } =
              reactifiedApi;
            return (
              <YMap
                key={resolvedTheme}
                className="h-full w-full"
                location={{
                  center: [address.coordinates.longitude, address.coordinates.latitude],
                  zoom: 16,
                }}
                theme={resolvedTheme}
              >
                <YMapDefaultSchemeLayer theme={resolvedTheme} />
                <YMapDefaultFeaturesLayer />
                <YMapMarker
                  coordinates={[address.coordinates.longitude, address.coordinates.latitude]}
                >
                  <div className="-translate-x-1/2 -translate-y-full text-primary">
                    <MapPin className="size-9 fill-primary text-primary" />
                  </div>
                </YMapMarker>
              </YMap>
            );
          })()
        )}
      </div>
      <div className="flex items-start gap-3 px-3 py-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-gray-900">{title}</div>
          <div className="line-clamp-2 text-sm text-gray-500">{address.address}</div>
        </div>
        {isDefault ? (
          <Badge tone="neutral" className="shrink-0">
            По умолчанию
          </Badge>
        ) : null}
      </div>
    </div>
  );
}
