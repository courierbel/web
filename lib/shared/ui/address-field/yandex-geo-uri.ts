import type { AddressCoordinates } from './types';

const COORD_TAG_LONGITUDE = 0x0d;
const COORD_TAG_LATITUDE = 0x15;

function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180 &&
    (Math.abs(latitude) >= 1 || Math.abs(longitude) >= 1)
  );
}

function decodeYandexGeoData(data: string): Uint8Array | null {
  const cleaned = data.trim().replace(/,+$/g, '').replace(/\s+/g, '');
  if (!cleaned) {
    return null;
  }

  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  const normalized = padded.replace(/-/g, '+').replace(/_/g, '/');

  try {
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch {
    return null;
  }
}

function readFloat32LE(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getFloat32(offset, true);
}

function findLonLat(bytes: Uint8Array): AddressCoordinates | null {
  for (let index = 0; index + 10 <= bytes.length; index += 1) {
    if (bytes[index] !== COORD_TAG_LONGITUDE || bytes[index + 5] !== COORD_TAG_LATITUDE) {
      continue;
    }

    const longitude = readFloat32LE(bytes, index + 1);
    const latitude = readFloat32LE(bytes, index + 6);
    if (isValidCoordinates(latitude, longitude)) {
      return { latitude, longitude };
    }
  }

  return null;
}

function parseLlParam(value: string | null): AddressCoordinates | null {
  if (!value) {
    return null;
  }

  const [longitudeRaw, latitudeRaw] = value.split(',');
  const longitude = Number(longitudeRaw);
  const latitude = Number(latitudeRaw);
  if (!isValidCoordinates(latitude, longitude)) {
    return null;
  }

  return { latitude, longitude };
}

/** Extracts WGS84 coordinates from a Yandex Geosuggest `uri`. */
export function coordinatesFromYandexUri(uri: string | undefined): AddressCoordinates | null {
  if (!uri) {
    return null;
  }

  try {
    const parsed = new URL(uri);
    const fromLl = parseLlParam(parsed.searchParams.get('ll'));
    if (fromLl) {
      return fromLl;
    }

    const data = parsed.searchParams.get('data');
    if (!data) {
      return null;
    }

    const bytes = decodeYandexGeoData(data);
    return bytes ? findLonLat(bytes) : null;
  } catch {
    return null;
  }
}
