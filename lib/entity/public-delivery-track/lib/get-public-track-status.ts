import type { PublicDeliveryTrack, PublicTrackStatus } from '../model/types';

/** Courier GPS is shown only after every PICKUP has actualArrivalTime. */
export function areAllPickupsVisited(track: PublicDeliveryTrack): boolean {
  return (
    track.pickups.length > 0 &&
    track.pickups.every((pickup) => Boolean(pickup.actualArrivalTime))
  );
}

export function shouldPollPublicCourierLocation(track: PublicDeliveryTrack): boolean {
  return areAllPickupsVisited(track) && !track.delivery.actualArrivalTime;
}

export function getPublicTrackStatus(track: PublicDeliveryTrack): PublicTrackStatus {
  if (track.delivery.actualArrivalTime) {
    return 'delivered';
  }

  if (areAllPickupsVisited(track)) {
    return 'in_transit';
  }

  if (track.courier) {
    return 'going_to_pickup';
  }

  return 'waiting_courier';
}

export const PUBLIC_TRACK_STATUS_TITLES: Record<PublicTrackStatus, string> = {
  waiting_courier: 'Ожидаем курьера',
  going_to_pickup: 'Курьер едет на забор',
  in_transit: 'Курьер почти у вас',
  delivered: 'Заказ доставлен',
};

export const PUBLIC_TRACK_STATUS_LABELS: Record<PublicTrackStatus, string> = {
  waiting_courier: 'Ожидание',
  going_to_pickup: 'Забор',
  in_transit: 'В пути',
  delivered: 'Доставлено',
};

/** @deprecated use PUBLIC_TRACK_STATUS_TITLES */
export const PUBLIC_TRACK_STATUS_HINTS = PUBLIC_TRACK_STATUS_TITLES;
