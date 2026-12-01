import type { CourierProfile, CustomerProfile } from '@/lib/entity/user';

export type WaypointType = 'DELIVERY' | 'PICKUP' | 'RETURN';

export type DeliveryType = 'EXPRESS' | 'STANDARD' | 'ECO' | 'SCHEDULED';

export type CreateDeliveryItem = {
  title: string;
  price: number;
  quantity?: number;
  isPrepared?: boolean;
  isReturned?: boolean;
};

export type CreateDelivery = {
  items: CreateDeliveryItem[];
};

export type CreateWaypoint = {
  address: string;
  latitude: number;
  longitude: number;
  entrance: string;
  floor?: string;
  apartment?: string;
  waypointType: WaypointType;
  arrivalStart?: string;
  arrivalEnd?: string;
  comment?: string;
  deliveryIndexes: number[];
};

export type CreateRouteRequest = {
  paymentAmount?: number;
  distance?: number;
  deliveryType: DeliveryType;
  deliveries: CreateDelivery[];
  waypoints: CreateWaypoint[];
};

export type DeliveryItem = {
  id: number;
  title: string;
  price: number;
  quantity: number;
  isPrepared: boolean;
  isReturned: boolean;
  deliveryId: number;
};

export type Delivery = {
  id: number;
  items: DeliveryItem[];
};

/** Junction returned by GET /routes under waypoint.deliveries */
export type WaypointDelivery = {
  id: number;
  deliveryId: number;
  waypointId: number;
  delivery: Delivery;
};

export type Waypoint = {
  id: number;
  address: string;
  latitude: number;
  longitude: number;
  entrance: string;
  floor: string | null;
  apartment: string | null;
  waypointType: WaypointType | null;
  arrivalStart: string | null;
  arrivalEnd: string | null;
  actualArrivalTime: string | null;
  comment: string | null;
  routeId: number;
  deliveries: WaypointDelivery[];
};

/** [longitude, latitude] — GeoJSON */
export type LonLat = readonly [number, number];

export type RouteToZone = {
  distance: number;
  path?: LonLat[];
  zone: {
    name: string;
  }
};

export type RoutePaymentLegComponent = {
  pickupWaypointId: number;
  deliveryWaypointId: number;
  windowPrice: number;
  windowMinutes: number | null;
  outsideExitFee: number;
  outsideKm: number;
  outsideKmPrice: number;
  outsideMeters: number;
  duration: number;
  totalPrice: number;
};

export type RoutePaymentComponents = {
  totalPrice: number;
  legs: Record<string, RoutePaymentLegComponent>;
};

export type Route = {
  id: number;
  estimatedTime: number; // in seconds
  paymentAmount: number;
  paymentComponents?: RoutePaymentComponents;
  customerId: number;
  courierId: number | null;
  waypoints: Waypoint[];
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  routeToZones?: RouteToZone[];
  courier?: CourierProfile;
  customer?: CustomerProfile;
};

export type RouteStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type SearchRoutesQuery = {
  page?: number;
  limit?: number;
  /** Поиск по адресу, номеру заказа и т.п. */
  searchStr?: string;
  /** Фильтр по Route.createdAt (начало диапазона, включительно). */
  createdFrom?: Date | string;
  /** Фильтр по Route.createdAt (конец диапазона, включительно). */
  createdTo?: Date | string;
  /** Фильтр по Waypoint.arrivalStart с типом DELIVERY (начало диапазона). */
  deliveryArrivalStartFrom?: Date | string;
  /** Фильтр по Waypoint.arrivalStart с типом DELIVERY (конец диапазона). */
  deliveryArrivalStartTo?: Date | string;
  /** Фильтр по Waypoint.arrivalStart с типом PICKUP (начало диапазона). */
  pickupArrivalStartFrom?: Date | string;
  /** Фильтр по Waypoint.arrivalStart с типом PICKUP (конец диапазона). */
  pickupArrivalStartTo?: Date | string;
};

export type RouteState = {
  routes: Route[];
  currentRoute: Route | null;
  status: RouteStatus;
  listStatus: RouteStatus;
  error: string | null;
  detailError: string | null;
};
