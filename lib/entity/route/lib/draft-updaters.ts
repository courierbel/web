import type {
  DeliveryItem,
  DraftDeliveryItem,
  DraftMutationResponse,
  DraftWaypointFields,
  Route,
  UpdateDraftWaypointBody,
  Waypoint,
  WaypointType,
} from '../model/types';

export function createEmptyDraft(id: number): Route {
  const now = new Date().toISOString();

  return {
    id,
    paymentAmount: 0,
    paymentComponents: {
      totalPrice: 0,
      distance: {
        outsideExitFee: 0,
        outsideKm: 0,
        outsideKmPrice: 0,
        outsideMeters: 0,
        duration: 0,
      },
      windows: {},
    },
    estimatedTime: 0,
    published: false,
    customerId: 0,
    courierId: null,
    createdAt: now,
    updatedAt: now,
    waypoints: [],
    customer: null,
    courier: null,
  };
}

export function applyDraftMutationPayment(draft: Route, mutation: DraftMutationResponse): void {
  draft.paymentAmount = mutation.paymentAmount;
  draft.estimatedTime = mutation.estimatedTime;
  draft.paymentComponents = mutation.paymentComponents;
  draft.updatedAt = new Date().toISOString();
}

export function waypointFromFields(
  id: number,
  routeId: number,
  fields: DraftWaypointFields,
  waypointType: WaypointType,
  deliveryItems?: DraftDeliveryItem[],
): Waypoint {
  const items = (deliveryItems ?? []).map((item, index) =>
    draftItemToRouteItem(item, index + 1, 0),
  );

  return {
    id,
    routeId,
    phone: fields.phone ?? null,
    address: fields.address,
    latitude: fields.latitude,
    longitude: fields.longitude,
    entrance: fields.entrance,
    floor: fields.floor ?? null,
    apartment: fields.apartment ?? null,
    waypointType,
    arrivalStart: fields.arrivalStart ?? null,
    arrivalEnd: fields.arrivalEnd ?? null,
    actualArrivalTime: null,
    comment: fields.comment ?? null,
    deliveries:
      waypointType === 'DELIVERY'
        ? [
            {
              id: 0,
              deliveryId: 0,
              waypointId: id,
              delivery: {
                id: 0,
                items,
              },
            },
          ]
        : [],
  };
}

export function draftItemToRouteItem(
  item: DraftDeliveryItem,
  id: number,
  deliveryId: number,
): DeliveryItem {
  return {
    id,
    title: item.title,
    price: item.price,
    quantity: item.quantity ?? 1,
    isPrepared: item.isPrepared ?? false,
    isReturned: item.isReturned ?? false,
    deliveryId,
  };
}

export function getDeliveryItems(waypoint: Waypoint | null): DeliveryItem[] {
  if (!waypoint) {
    return [];
  }

  return waypoint.deliveries[0]?.delivery.items ?? [];
}

export function applyDeliveryItems(waypoint: Waypoint, items: DraftDeliveryItem[]): void {
  const deliveryId = waypoint.deliveries[0]?.deliveryId ?? 0;
  const mapped = items.map((item, index) => draftItemToRouteItem(item, index + 1, deliveryId));

  if (waypoint.deliveries.length === 0) {
    waypoint.deliveries.push({
      id: 0,
      deliveryId,
      waypointId: waypoint.id,
      delivery: {
        id: deliveryId,
        items: mapped,
      },
    });
    return;
  }

  waypoint.deliveries[0].delivery.items = mapped;
}

export function routeItemsToDraftItems(items: DeliveryItem[]): DraftDeliveryItem[] {
  return items.map((item) => ({
    title: item.title,
    price: item.price,
    quantity: item.quantity,
    ...(item.isPrepared ? { isPrepared: item.isPrepared } : {}),
    ...(item.isReturned ? { isReturned: item.isReturned } : {}),
  }));
}

export function applyWaypointPatch(waypoint: Waypoint, body: UpdateDraftWaypointBody): void {
  if (body.address !== undefined) {
    waypoint.address = body.address;
  }
  if (body.phone !== undefined) {
    waypoint.phone = body.phone;
  }
  if (body.latitude !== undefined) {
    waypoint.latitude = body.latitude;
  }
  if (body.longitude !== undefined) {
    waypoint.longitude = body.longitude;
  }
  if (body.entrance !== undefined) {
    waypoint.entrance = body.entrance;
  }
  if (body.floor !== undefined) {
    waypoint.floor = body.floor;
  }
  if (body.apartment !== undefined) {
    waypoint.apartment = body.apartment;
  }
  if (body.comment !== undefined) {
    waypoint.comment = body.comment;
  }
  if (body.arrivalStart !== undefined) {
    waypoint.arrivalStart = body.arrivalStart;
  }
  if (body.arrivalEnd !== undefined) {
    waypoint.arrivalEnd = body.arrivalEnd;
  }
}

export function findPickupWaypoint(draft: Route | null): Waypoint | null {
  if (!draft) {
    return null;
  }

  return draft.waypoints.find((waypoint) => waypoint.waypointType === 'PICKUP') ?? null;
}

export function findDeliveryWaypoints(draft: Route | null): Waypoint[] {
  if (!draft) {
    return [];
  }

  return draft.waypoints.filter((waypoint) => waypoint.waypointType === 'DELIVERY');
}

export function findDeliveryWaypointById(
  draft: Route | null,
  waypointId: number | null,
): Waypoint | null {
  if (!draft || waypointId == null) {
    return null;
  }

  return (
    draft.waypoints.find(
      (waypoint) => waypoint.waypointType === 'DELIVERY' && waypoint.id === waypointId,
    ) ?? null
  );
}
