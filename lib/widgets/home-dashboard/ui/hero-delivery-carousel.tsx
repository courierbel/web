'use client';

import Link from 'next/link';
import { createElement, useRef, useState } from 'react';
import { Footprints, Package, Search, type LucideIcon } from 'lucide-react';

import {
  computeRouteOrderStatus,
  type Route,
  type RouteOrderStatus,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

export type HeroDeliveryCarouselProps = {
  routes: Route[];
};

type HeroVariant = 'searching' | 'pickup' | 'delivery';

function resolveVariant(status: RouteOrderStatus): HeroVariant {
  if (status === 'awaiting_courier') return 'searching';
  if (status === 'in_transit') return 'delivery';
  return 'pickup';
}

function formatRouteCode(id: number): string {
  return `MN-${id}`;
}

function getPickupAddress(route: Route): string {
  return (
    route.waypoints.find((waypoint) => waypoint.waypointType === 'PICKUP')?.address ||
    'Адрес не указан'
  );
}

function getDeliveryAddress(route: Route): string {
  const delivery = route.waypoints.find((waypoint) => waypoint.waypointType === 'DELIVERY');
  return delivery?.address || 'Адрес не указан';
}

function getHeroCopy(variant: HeroVariant): {
  pill: string;
  status: string;
  addressLabel: string | null;
} {
  switch (variant) {
    case 'searching':
      return {
        pill: 'Поиск',
        status: 'Поиск ближайшего курьера…',
        addressLabel: null,
      };
    case 'pickup':
      return {
        pill: 'Забираем',
        status: 'Курьер едет забрать посылку',
        addressLabel: 'Адрес забора',
      };
    case 'delivery':
      return {
        pill: 'Доставка',
        status: 'Курьер доставляет заказ',
        addressLabel: 'Адрес доставки',
      };
  }
}

function getHeroIcon(variant: HeroVariant): LucideIcon {
  switch (variant) {
    case 'searching':
      return Search;
    case 'pickup':
      return Package;
    case 'delivery':
      return Footprints;
  }
}

function HeroCard({ route }: { route: Route }) {
  const status = computeRouteOrderStatus(route);
  const variant = resolveVariant(status);
  const copy = getHeroCopy(variant);
  const address =
    variant === 'delivery' ? getDeliveryAddress(route) : getPickupAddress(route);

  const isDark = variant === 'pickup';
  const isSolid = variant === 'delivery';
  const isOutlined = variant === 'searching';

  return (
    <Link
      aria-label={`Маршрут ${formatRouteCode(route.id)}`}
      className={`relative flex min-h-[210px] w-[min(100%,340px)] shrink-0 snap-start flex-col justify-between gap-4 overflow-hidden rounded-card-lg p-5 transition lg:w-[320px] xl:w-[360px] ${
        isDark
          ? 'bg-midnight'
          : isSolid
            ? 'bg-primary'
            : 'border-2 border-primary bg-white'
      }`}
      href={ROUTES.delivery(route.id)}
    >
      {isDark ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-12 -right-9 size-40 rounded-full bg-primary/20"
        />
      ) : null}
      {isSolid ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -bottom-12 size-44 rounded-full bg-white/12"
        />
      ) : null}

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-2.5 py-1.5 text-2xs font-bold tracking-wide uppercase ${
            isSolid
              ? 'bg-white/18 text-white'
              : isDark
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-500'
          }`}
        >
          {copy.pill}
        </span>
        <span
          className={`text-xl font-bold tracking-tight ${
            isOutlined ? 'text-midnight' : 'text-white'
          }`}
        >
          {formatRouteCode(route.id)}
        </span>
      </div>

      <div className="relative z-10 flex items-start gap-3">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-control ${
            isOutlined
              ? 'bg-primary-tint text-primary'
              : isSolid
                ? 'bg-white/14 text-white'
                : 'bg-white/8 text-primary'
          }`}
        >
          {createElement(getHeroIcon(variant), {
            className: 'size-5',
            strokeWidth: 2.25,
          })}
        </div>
        <div className="min-w-0 pt-0.5">
          <p
            className={`text-2xs font-bold tracking-label uppercase ${
              isOutlined
                ? 'text-gray-400'
                : isSolid
                  ? 'text-white/78'
                  : 'text-white/72'
            }`}
          >
            Статус
          </p>
          <p
            className={`text-sm font-bold ${
              isOutlined ? 'text-midnight' : 'text-white'
            }`}
          >
            {copy.status}
          </p>
        </div>
      </div>

      {isOutlined ? (
        <div className="relative z-10 h-1.5 overflow-hidden rounded-full bg-primary-tint">
          <div className="home-hero-shimmer h-full w-2/5 rounded-full bg-primary" />
        </div>
      ) : null}

      {copy.addressLabel ? (
        <>
          <div
            className={`relative z-10 h-px w-full ${
              isOutlined ? 'bg-gray-200' : isSolid ? 'bg-white/22' : 'bg-white/12'
            }`}
          />
          <div className="relative z-10">
            <p
              className={`text-2xs font-bold tracking-label uppercase ${
                isOutlined
                  ? 'text-gray-400'
                  : isSolid
                    ? 'text-white/72'
                    : 'text-white/55'
              }`}
            >
              {copy.addressLabel}
            </p>
            <p
              className={`mt-1 line-clamp-2 text-base font-bold ${
                isOutlined ? 'text-midnight' : 'text-white'
              }`}
            >
              {address}
            </p>
          </div>
        </>
      ) : (
        <div className="h-1" />
      )}
    </Link>
  );
}

export function HeroDeliveryCarousel({ routes }: HeroDeliveryCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (routes.length === 0) {
    return null;
  }

  const handleScroll = () => {
    const node = scrollerRef.current;
    if (!node || routes.length <= 1) {
      return;
    }

    const card = node.querySelector<HTMLElement>('[data-hero-card]');
    const cardWidth = card?.offsetWidth ?? 280;
    const gap = 12;
    const next = Math.round(node.scrollLeft / (cardWidth + gap));
    const clamped = Math.max(0, Math.min(next, routes.length - 1));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={handleScroll}
      >
        {routes.map((route) => (
          <div key={route.id} data-hero-card className="shrink-0">
            <HeroCard route={route} />
          </div>
        ))}
      </div>

      {routes.length > 1 ? (
        <div className="flex items-center justify-center gap-2 lg:justify-start">
          {routes.map((route, index) => (
            <span
              key={route.id}
              className={`h-1.5 rounded-full transition-all ${
                index === activeIndex ? 'w-6 bg-primary' : 'w-1.5 bg-gray-300'
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
