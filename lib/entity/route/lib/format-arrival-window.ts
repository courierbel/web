import {
  formatDateOptionLabel,
  formatTimeLabel,
  getMinutesOfDay,
} from '@/lib/shared/lib/arrival-window';
import { formatByPhone, sanitizePhoneDigits } from '@/lib/shared/lib/phone';

export function formatArrivalWindow(
  arrivalStart: string | null | undefined,
  arrivalEnd: string | null | undefined,
  now = new Date(),
): string {
  if (!arrivalStart || !arrivalEnd) {
    return '';
  }

  const start = new Date(arrivalStart);
  const end = new Date(arrivalEnd);
  const dayLabel = formatDateOptionLabel(start, now).split(',')[0] ?? '';
  const startLabel = formatTimeLabel(getMinutesOfDay(start));
  const endLabel = formatTimeLabel(getMinutesOfDay(end));
  if (startLabel === endLabel) {
    return `${dayLabel}, ${startLabel}`;
  }
  return `${dayLabel}, ${startLabel} – ${endLabel}`;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function formatClock(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) {
    return null;
  }
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
}

/** Short HH:MM – HH:MM window for list cards. */
export function formatArrivalWindowShort(
  arrivalStart: string | null | undefined,
  arrivalEnd: string | null | undefined,
): string | null {
  const start = formatClock(arrivalStart);
  const end = formatClock(arrivalEnd);
  if (start && end) {
    return `${start} – ${end}`;
  }
  return start ?? end ?? null;
}

export function formatWaypointPhone(phone: string | null | undefined): string {
  if (!phone) {
    return '';
  }
  return formatByPhone(sanitizePhoneDigits(phone));
}

export function bynToKopecks(bynText: string): number | null {
  const normalized = bynText.replace(',', '.').trim();
  if (!normalized) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100);
}

export function kopecksToBynInput(kopecks: number): string {
  return (kopecks / 100).toFixed(2);
}
