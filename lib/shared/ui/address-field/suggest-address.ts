import type { SuggestResponseItem } from '@yandex/ymaps3-types';

import { BELARUS_SEARCH_BOUNDS, DEFAULT_MAP_CENTER } from './default-map-center';
import type { AddressCoordinates, AddressSelection, AddressSuggest } from './types';
import { coordinatesFromYandexUri } from './yandex-geo-uri';

const SUGGEST_LIMIT = 7;

function trimText(value: string | undefined): string {
  return value?.trim() ?? '';
}

function getBusinessAddress(item: SuggestResponseItem): string {
  const subtitle = trimText(item.subtitle?.text);
  if (!subtitle) {
    return '';
  }

  const separatorIndex = subtitle.indexOf('·');
  if (separatorIndex === -1) {
    return subtitle;
  }

  return subtitle.slice(separatorIndex + 1).trim();
}

function getSuggestSearchText(item: SuggestResponseItem): string {
  const title = trimText(item.title?.text);
  const subtitle = trimText(item.subtitle?.text);
  const value = trimText(item.value);

  if (item.type === 'business') {
    const address = getBusinessAddress(item);
    if (title && address) {
      return `${title}, ${address}`;
    }
    return address || value || title;
  }

  return value || [title, subtitle].filter(Boolean).join(', ');
}

function mapSuggestItem(item: SuggestResponseItem): AddressSuggest | null {
  const title = trimText(item.title?.text);
  const searchText = getSuggestSearchText(item);
  if (!title || !searchText) {
    return null;
  }

  return {
    title,
    subtitle: trimText(item.subtitle?.text) || undefined,
    searchText,
    uri: item.uri,
    center: coordinatesFromYandexUri(item.uri) ?? undefined,
  };
}

async function ensureYmapsReady(): Promise<boolean> {
  if (typeof ymaps3 === 'undefined') {
    return false;
  }

  await ymaps3.ready;
  return true;
}

async function requestSuggest(text: string): Promise<SuggestResponseItem[]> {
  const ready = await ensureYmapsReady();
  if (!ready) {
    return [];
  }

  return ymaps3.suggest({
    text,
    limit: SUGGEST_LIMIT,
    highlight: false,
    localOnly: 1,
    bounds: BELARUS_SEARCH_BOUNDS,
    center: [DEFAULT_MAP_CENTER.longitude, DEFAULT_MAP_CENTER.latitude],
  });
}

function coordinatesFromSearchResult(
  coordinates: ArrayLike<number | undefined> | undefined
): AddressCoordinates | null {
  if (!coordinates || coordinates.length < 2) {
    return null;
  }

  const longitude = coordinates[0];
  const latitude = coordinates[1];
  if (longitude == null || latitude == null) {
    return null;
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return { latitude, longitude };
}

async function resolveCoordinatesBySearch(
  item: AddressSuggest
): Promise<AddressCoordinates | null> {
  const ready = await ensureYmapsReady();
  if (!ready) {
    return null;
  }

  try {
    const byUri = item.uri ? await ymaps3.search({ uri: item.uri, limit: 1 }) : [];
    const fromUri = coordinatesFromSearchResult(byUri[0]?.geometry?.coordinates);
    if (fromUri) {
      return fromUri;
    }
  } catch {
    // Search/geocoder may be unavailable for the current Maps key.
  }

  try {
    const byText = await ymaps3.search({
      text: item.searchText,
      type: ['toponyms'],
      limit: 1,
    });
    return coordinatesFromSearchResult(byText[0]?.geometry?.coordinates);
  } catch {
    return null;
  }
}

async function resolveBusinessCoordinates(
  item: AddressSuggest
): Promise<AddressCoordinates | null> {
  const addressQuery = item.subtitle?.includes('·')
    ? item.subtitle.slice(item.subtitle.indexOf('·') + 1).trim()
    : item.subtitle?.trim() || item.searchText;

  if (!addressQuery) {
    return null;
  }

  const nested = await requestSuggest(addressQuery);
  for (const candidate of nested) {
    const coordinates = coordinatesFromYandexUri(candidate.uri);
    if (coordinates) {
      return coordinates;
    }
  }

  return null;
}

export async function suggestAddress(query: string): Promise<AddressSuggest[]> {
  const text = query.trim();
  if (!text) {
    return [];
  }

  const items = await requestSuggest(text);
  return items.map(mapSuggestItem).filter((item): item is AddressSuggest => item != null);
}

export async function resolveAddressSuggest(
  item: AddressSuggest
): Promise<AddressSelection | null> {
  const decoded = item.center ?? coordinatesFromYandexUri(item.uri);
  const coordinates =
    decoded ??
    (item.uri?.startsWith('ymapsbm1://org') ? await resolveBusinessCoordinates(item) : null) ??
    (await resolveCoordinatesBySearch(item));

  if (!coordinates) {
    return null;
  }

  return {
    address: item.searchText,
    coordinates,
  };
}
