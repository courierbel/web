import axios from 'axios';

export function getCourierRouteActionErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const status = error.response?.status;
  if (status === 409) {
    return 'Этот заказ уже занят другим курьером.';
  }
  if (status === 403) {
    return 'Нет доступа к этому заказу.';
  }
  if (status === 404) {
    return 'Заказ не найден.';
  }
  if (status === 400) {
    return 'Заказ недоступен для этого действия.';
  }

  const message = error.response?.data?.message;
  if (typeof message === 'string' && message.trim()) {
    return message;
  }

  return fallback;
}
