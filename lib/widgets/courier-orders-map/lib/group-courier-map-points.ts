import {
  getRouteCustomerLabel,
  type Route,
  type Waypoint,
  type WaypointType,
} from '@/lib/entity/route';

export type CourierMapPointKind = 'available' | 'inProgress';

export type CourierMapPointDelivery = {
  routeId: number;
  kind: CourierMapPointKind;
  customerLabel: string;
  addresses: string[];
};

export type CourierMapPointGroup = {
  key: string;
  latitude: number;
  longitude: number;
  waypointType: WaypointType | null;
  deliveries: CourierMapPointDelivery[];
};

function roundCoord(value: number): number {
  return Math.round(value * 1e5) / 1e5;
}

function getPointKey(
  latitude: number,
  longitude: number,
  waypointType: WaypointType | null,
) {
  return `${roundCoord(latitude)}:${roundCoord(longitude)}:${waypointType ?? 'unknown'}`;
}

function getWaypointAddresses(route: Route): string[] {
  return route.waypoints.map((waypoint) => waypoint.address).filter(Boolean);
}

function pickWaypointType(
  current: WaypointType | null,
  next: Waypoint['waypointType'],
): WaypointType | null {
  if (current === 'PICKUP' || next === 'PICKUP') {
    return 'PICKUP';
  }

  if (current === 'RETURN' || next === 'RETURN') {
    return 'RETURN';
  }

  return next ?? current;
}

export function groupCourierRoutesIntoMapPoints(
  routes: Route[],
  kind: CourierMapPointKind,
): CourierMapPointGroup[] {
  const groups = new Map<string, CourierMapPointGroup>();

  for (const route of routes) {
    const delivery: CourierMapPointDelivery = {
      routeId: route.id,
      kind,
      customerLabel: getRouteCustomerLabel(route) ?? `Клиент #${route.customerId}`,
      addresses: getWaypointAddresses(route),
    };

    for (const waypoint of route.waypoints) {
      const key = getPointKey(
        waypoint.latitude,
        waypoint.longitude,
        waypoint.waypointType,
      );
      const existing = groups.get(key);

      if (!existing) {
        groups.set(key, {
          key,
          latitude: waypoint.latitude,
          longitude: waypoint.longitude,
          waypointType: waypoint.waypointType,
          deliveries: [delivery],
        });
        continue;
      }

      existing.waypointType = pickWaypointType(
        existing.waypointType,
        waypoint.waypointType,
      );

      if (!existing.deliveries.some((item) => item.routeId === delivery.routeId)) {
        existing.deliveries.push(delivery);
      }
    }
  }

  return Array.from(groups.values());
}

export function mergeCourierMapPoints(
  groups: CourierMapPointGroup[],
): CourierMapPointGroup[] {
  const merged = new Map<string, CourierMapPointGroup>();

  for (const group of groups) {
    const existing = merged.get(group.key);

    if (!existing) {
      merged.set(group.key, {
        ...group,
        deliveries: [...group.deliveries],
      });
      continue;
    }

    existing.waypointType = pickWaypointType(
      existing.waypointType,
      group.waypointType,
    );

    for (const delivery of group.deliveries) {
      if (!existing.deliveries.some((item) => item.routeId === delivery.routeId)) {
        existing.deliveries.push(delivery);
      }
    }
  }

  return Array.from(merged.values());
}
