import { toApiPhone } from '@/lib/shared/lib/phone';
import type { AddressSelection } from '@/lib/shared/ui/address-field';

import type { DraftWaypointFields } from '../model/types';

export type BuildWaypointFieldsInput = {
  phoneDigits: string;
  address: AddressSelection;
  entrance: string;
  floor: string;
  apartment: string;
  comment: string;
  arrivalStart: string;
  arrivalEnd: string;
};

/** Builds the API body shared by pickup and delivery waypoint forms. */
export function buildWaypointFields(input: BuildWaypointFieldsInput): DraftWaypointFields {
  const body: DraftWaypointFields = {
    address: input.address.address,
    phone: toApiPhone(input.phoneDigits),
    latitude: input.address.coordinates.latitude,
    longitude: input.address.coordinates.longitude,
    entrance: input.entrance,
    arrivalStart: input.arrivalStart,
    arrivalEnd: input.arrivalEnd,
  };

  if (input.floor) {
    body.floor = input.floor;
  }
  if (input.apartment) {
    body.apartment = input.apartment;
  }
  if (input.comment) {
    body.comment = input.comment;
  }

  return body;
}
