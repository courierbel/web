export function firstNameFromTitle(title: string | null | undefined): string {
  const first = title?.trim().split(/\s+/).filter(Boolean)[0];
  return first || 'курьер';
}

export function initialsFromTitle(title: string | null | undefined): string {
  const parts = title?.trim().split(/\s+/).filter(Boolean).slice(0, 2) ?? [];
  if (parts.length === 0) {
    return '?';
  }
  return parts.map((part) => part.charAt(0).toUpperCase()).join('');
}

export function formatDeliveriesCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} доставка`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} доставки`;
  }
  return `${count} доставок`;
}

export function formatOrdersCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} заказ`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} заказа`;
  }
  return `${count} заказов`;
}

export function formatElapsedShift(startedAt: string, nowMs: number): string {
  const start = new Date(startedAt).getTime();
  if (!Number.isFinite(start)) {
    return '—';
  }

  const totalMinutes = Math.max(0, Math.floor((nowMs - start) / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours <= 0) {
    return `${minutes} мин`;
  }

  return `${hours} ч ${minutes} мин`;
}

export function formatShiftDuration(
  startAt: string,
  endAt: string | null,
  nowMs = Date.now(),
): string {
  const start = new Date(startAt).getTime();
  const end = endAt ? new Date(endAt).getTime() : nowMs;
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return '—';
  }

  const totalMinutes = Math.floor((end - start) / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return `${minutes} мин`;
  }
  return `${hours} ч ${minutes} мин`;
}
