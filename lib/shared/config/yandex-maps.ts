export const YANDEX_MAPS_API_KEY = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY ?? '';

export const YANDEX_MAPS_LANG = 'ru_RU';

export const YANDEX_MAPS_SCRIPT_URL = YANDEX_MAPS_API_KEY
  ? `https://api-maps.yandex.ru/v3/?apikey=${YANDEX_MAPS_API_KEY}&lang=${YANDEX_MAPS_LANG}`
  : null;
