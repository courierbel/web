export type PublicTrackWaypointType = 'PICKUP' | 'DELIVERY' | 'RETURN';

export type PublicTrackDeliveryItem = {
  id: number;
  title: string;
  price: number;
  quantity: number;
  isPrepared: boolean;
  isReturned: boolean;
};

export type PublicTrackWaypoint = {
  id: number;
  phone: string | null;
  address: string;
  latitude: number;
  longitude: number;
  entrance: string | null;
  floor: string | null;
  apartment: string | null;
  waypointType: PublicTrackWaypointType | null;
  arrivalStart: string | null;
  arrivalEnd: string | null;
  actualArrivalTime: string | null;
  comment: string | null;
  deliveries: Array<{
    delivery: {
      id: number;
      items: PublicTrackDeliveryItem[];
    };
  }>;
  waypointToZones: Array<{
    distance: number;
    path: unknown;
    zone: { id: number; name: string | null };
  }>;
};

export type PublicDeliveryTrack = {
  routeId: number;
  estimatedTime: number;
  courier: { id: number; title: string | null } | null;
  pickups: PublicTrackWaypoint[];
  delivery: PublicTrackWaypoint;
};

export type PublicCourierLocation = {
  courierId: number;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  sentAt: string;
  receivedAt: string;
};

export type PublicCourierLocationResponse = {
  location: PublicCourierLocation | null;
};

export type PublicTrackStatus =
  | 'waiting_courier'
  | 'going_to_pickup'
  | 'in_transit'
  | 'delivered';
