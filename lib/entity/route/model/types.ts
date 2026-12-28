import type { CourierProfile, CustomerProfile } from '@/lib/entity/user';

export type WaypointType = 'DELIVERY' | 'PICKUP' | 'RETURN';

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
  phone?: string | null;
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
  waypointToZones?: WaypointToZone[];
};

/** [longitude, latitude] — GeoJSON */
export type LonLat = [number, number];

export type RouteToZone = {
  distance: number;
  path?: LonLat[];
  zone: {
    name: string;
  };
};

export type WaypointToZone = {
  distance: number;
  path?: LonLat[];
  zone: {
    name: string;
  };
};

export type RoutePaymentWindowComponent = {
  deliveryWaypointId: number;
  windowPrice: number;
  windowMinutes: number | null;
};

export type RoutePaymentDistanceComponent = {
  outsideExitFee: number;
  outsideKm: number;
  outsideKmPrice: number;
  outsideMeters: number;
  duration: number;
};

export type RoutePaymentComponents = {
  totalPrice: number;
  distance: RoutePaymentDistanceComponent;
  windows: Record<string, RoutePaymentWindowComponent>;
};

export type Route = {
  id: number;
  estimatedTime: number; // in seconds
  paymentAmount: number;
  paymentComponents?: RoutePaymentComponents | null;
  courierRewardAmount?: number | null;
  published?: boolean;
  customerId: number;
  courierId: number | null;
  waypoints: Waypoint[];
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  routeToZones?: RouteToZone[];
  courier?: CourierProfile | null;
  customer?: CustomerProfile | null;
};

/** Товар в посылке. Цены — в копейках (1 BYN = 100). */
export type DraftDeliveryItem = {
  title: string;
  price: number;
  quantity?: number;
  isPrepared?: boolean;
  isReturned?: boolean;
};

/** Общие поля вейпоинта. */
export type DraftWaypointFields = {
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  entrance: string;
  floor?: string;
  apartment?: string;
  comment?: string;
  /** ISO-8601, напр. "2026-09-18T14:00:00.000Z" */
  arrivalStart?: string;
  arrivalEnd?: string;
};

export type CreateDraftPickupBody = DraftWaypointFields;

export type CreateDraftDeliveryBody = DraftWaypointFields & {
  delivery: {
    items: DraftDeliveryItem[];
  };
};

/** PATCH: хотя бы одно поле обязательно. */
export type UpdateDraftWaypointBody = Partial<DraftWaypointFields>;

/** Полная замена items у DELIVERY. */
export type UpdateDraftWaypointItemsBody = {
  items: DraftDeliveryItem[];
};

export type DraftIdResponse = {
  id: number;
};

export type DraftMutationResponse = {
  id: number;
  paymentAmount: number;
  estimatedTime: number;
  paymentComponents: RoutePaymentComponents;
};

export type DraftRouteState = {
  draft: Route | null;
  /** Which DELIVERY the delivery step is editing (many can exist on a draft). */
  activeDeliveryWaypointId: number | null;
  /** True after unpublish — wizard is editing a previously published route. */
  isEditing: boolean;
  status: RouteStatus;
  error: string | null;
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
  /** Окно завершения маршрута (начало, с точным временем). */
  courierShiftStartFrom?: Date | string;
  /** Окно завершения маршрута (конец, с точным временем). */
  courierShiftStartTo?: Date | string;
};

export type ListCompleteRoutesParams = SearchRoutesQuery & {
  customerId?: number;
  courierId?: number;
};

export type PaginatedRoutes = {
  items: Route[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type FetchCompleteHistoryMode = 'replace' | 'append';

export type FetchCompleteHistoryArg = {
  mode: FetchCompleteHistoryMode;
  query?: ListCompleteRoutesParams;
  scope: 'mine' | 'all';
};

export type CompleteHistoryState = {
  items: Route[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  listStatus: RouteStatus;
  loadMoreStatus: RouteStatus;
  error: string | null;
  loadMoreError: string | null;
};

export type CourierRoutesState = {
  available: Route[];
  inProgress: Route[];
  completed: Route[];
  availableStatus: RouteStatus;
  inProgressStatus: RouteStatus;
  completedStatus: RouteStatus;
  availableError: string | null;
  inProgressError: string | null;
  completedError: string | null;
  mutationStatus: RouteStatus;
  mutationError: string | null;
};

export type RouteState = {
  routes: Route[];
  currentRoute: Route | null;
  status: RouteStatus;
  listStatus: RouteStatus;
  error: string | null;
  detailError: string | null;
  completeHistory: CompleteHistoryState;
  courier: CourierRoutesState;
};
