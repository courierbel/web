export type CourierLocationPoint = {
  courierId: number;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  sentAt: string;
  receivedAt: string;
};

export type FetchLocationsParams = {
  courierIds?: number[];
};
