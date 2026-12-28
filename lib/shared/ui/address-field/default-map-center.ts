import type { AddressCoordinates } from './types';

export const DEFAULT_MAP_CENTER: AddressCoordinates = {
  latitude: 53.9045,
  longitude: 27.5615,
};

/** Southwest and northeast corners of Belarus, used to keep suggestions local. */
export const BELARUS_SEARCH_BOUNDS: [[number, number], [number, number]] = [
  [23.17, 51.26],
  [32.78, 56.17],
];
