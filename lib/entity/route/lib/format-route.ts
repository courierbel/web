import type { Route, Waypoint } from '../model/types';

export function formatDateTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDateTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRoutePaymentLegs(route: Route) {
  return Object.values(route.paymentComponents?.legs ?? {});
}

export function formatWindowHint(windowMinutes: number | null | undefined): string {
  if (windowMinutes == null) {
    return 'стандарт';
  }

  return `${windowMinutes} мин`;
}

export function getRouteWindowPriceKopecks(route: Route): number | null {
  const legs = getRoutePaymentLegs(route);

  if (legs.length === 0) {
    return null;
  }

  return legs.reduce((sum, leg) => sum + leg.windowPrice, 0);
}

export function getRouteOutsideKm(route: Route): number | null {
  const legs = getRoutePaymentLegs(route);

  if (legs.length === 0) {
    return null;
  }

  const outsideKm = legs.reduce((sum, leg) => sum + leg.outsideKm, 0);
  return outsideKm > 0 ? outsideKm : null;
}

export function getRouteOutsidePriceKopecks(route: Route): number | null {
  const legs = getRoutePaymentLegs(route);

  if (legs.length === 0) {
    return null;
  }

  return legs.reduce(
    (sum, leg) => sum + leg.outsideKmPrice + leg.outsideExitFee,
    0,
  );
}

export function getRouteDistanceMeters(route: Route): number | null {
  if (route.routeToZones?.length) {
    return route.routeToZones.reduce((sum, zone) => sum + zone.distance, 0);
  }

  const legs = getRoutePaymentLegs(route);

  if (legs.length > 0) {
    const outsideMeters = legs.reduce((sum, leg) => sum + leg.outsideMeters, 0);

    if (outsideMeters > 0) {
      return outsideMeters;
    }
  }

  return null;
}

export function formatRouteDistance(route: Route): string | null {
  const meters = getRouteDistanceMeters(route);

  if (meters == null) {
    return null;
  }

  const km = meters / 1000;

  return `${km.toLocaleString('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} км`;
}

export function formatEstimatedTime(seconds: number | null | undefined): string | null {
  if (seconds == null) {
    return null;
  }

  return `${Math.round(seconds / 60)} мин`;
}

export function getRouteItemsTotalKopecks(route: Route): number | null {
  let total = 0;
  let hasItems = false;

  for (const waypoint of route.waypoints) {
    for (const waypointDelivery of waypoint.deliveries) {
      for (const item of waypointDelivery.delivery.items) {
        hasItems = true;
        total += item.price * item.quantity;
      }
    }
  }

  return hasItems ? total : null;
}

export function formatWaypointAddressDetails(waypoint: Waypoint): string | null {
  const parts = [
    waypoint.entrance ? `Подъезд ${waypoint.entrance}` : null,
    waypoint.floor ? `Этаж ${waypoint.floor}` : null,
    waypoint.apartment ? `Квартира ${waypoint.apartment}` : null,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(' · ') : null;
}

export function getWaypointTypeLabel(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'ЗАБОР ПОСЫЛКИ';
    case 'DELIVERY':
      return 'ВРУЧЕНИЕ ПОСЫЛКИ';
    case 'RETURN':
      return 'ВОЗВРАТ';
    default:
      return 'ТОЧКА МАРШРУТА';
  }
}

export function getWaypointTypeLabelClass(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'text-blue-600';
    case 'DELIVERY':
      return 'text-violet-600';
    case 'RETURN':
      return 'text-gray-500';
    default:
      return 'text-gray-500';
  }
}

export function getWaypointTimelineDotClass(type: Waypoint['waypointType']): string {
  switch (type) {
    case 'PICKUP':
      return 'bg-blue-500';
    case 'DELIVERY':
      return 'bg-violet-500';
    case 'RETURN':
      return 'bg-gray-400';
    default:
      return 'bg-gray-400';
  }
}

export function formatWaypointCompletionLabel(waypoint: Waypoint): string | null {
  if (!waypoint.actualArrivalTime) {
    return null;
  }

  const time = new Date(waypoint.actualArrivalTime).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  switch (waypoint.waypointType) {
    case 'PICKUP':
      return `Забрано в ${time}`;
    case 'DELIVERY':
      return `Доставлено в ${time}`;
    case 'RETURN':
      return `Возвращено в ${time}`;
    default:
      return `Посещено в ${time}`;
  }
}

export function formatWaypointExpectedArrivalLabel(waypoint: Waypoint): string | null {
  if (waypoint.actualArrivalTime || !waypoint.arrivalStart) {
    return null;
  }

  const start = new Date(waypoint.arrivalStart);
  const now = new Date();
  const diffMinutes = Math.round((start.getTime() - now.getTime()) / 60000);

  if (diffMinutes > 0) {
    return `Ожидаемое прибытие через ${diffMinutes} мин`;
  }

  if (waypoint.arrivalEnd) {
    const end = new Date(waypoint.arrivalEnd);

    if (now < end) {
      return 'В окне доставки';
    }
  }

  return null;
}

export function formatWaypointTimeRange(waypoint: Waypoint): string | null {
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

export function getRouteDeliveryWaypoints(route: Route): Waypoint[] {
  return route.waypoints.filter((waypoint) => waypoint.waypointType !== 'PICKUP');
}

export function getWaypointItemTitles(waypoint: Waypoint): string {
  const titles = new Set<string>();

  for (const waypointDelivery of waypoint.deliveries) {
    for (const item of waypointDelivery.delivery.items) {
      titles.add(item.title);
    }
  }

  return Array.from(titles).join(', ');
}

export function getRouteItemTitles(route: Route): string {
  const titles = new Set<string>();

  for (const waypoint of route.waypoints) {
    for (const title of getWaypointItemTitles(waypoint).split(', ').filter(Boolean)) {
      titles.add(title);
    }
  }

  return Array.from(titles).join(', ');
}

export function formatRoutePriceAmount(amountInKopecks: number): string {
  return (amountInKopecks / 100).toFixed(2);
}

export function formatRoutePrice(amountInKopecks: number): string {
  return `${formatRoutePriceAmount(amountInKopecks)} BYN`;
}

export function getRouteCourierLabel(route: Route): string {
  if (!route.courierId) {
    return 'Не назначен';
  }

  return route.courier?.title ?? `Курьер #${route.courierId}`;
}

export function getRouteCustomerLabel(route: Route): string | null {
  return route.customer?.legalData?.organizationName ?? route.customer?.title ?? null;
}
