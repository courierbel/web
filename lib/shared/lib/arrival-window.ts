export type SelectOption = {
  value: string;
  label: string;
};

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const ARRIVAL_SLOT_MINUTES = 15;
export const ARRIVAL_MIN_WINDOW_MINUTES = 30;
export const ARRIVAL_MIN_WINDOW_MS = ARRIVAL_MIN_WINDOW_MINUTES * MINUTE_MS;
export const ARRIVAL_DAY_START_MINUTES = 8 * 60; // 08:00
export const ARRIVAL_DAY_END_MINUTES = 20 * 60; // 20:00
export const ARRIVAL_END_CAP_MINUTES = 22 * 60; // 22:00
export const ARRIVAL_DATE_OPTIONS_COUNT = 14;

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] as const;

/** Calendar day key `YYYY-MM-DD` in local timezone. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

export function formatTimeLabel(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatDateOptionLabel(date: Date, now = new Date()): string {
  const month = MONTHS_GENITIVE[date.getMonth()];
  const monthLabel = month.charAt(0).toUpperCase() + month.slice(1);
  const dayMonth = `${date.getDate()} ${monthLabel}`;

  if (isSameLocalDay(date, now)) {
    return `Сегодня, ${dayMonth}`;
  }

  const tomorrow = new Date(now.getTime() + DAY_MS);
  if (isSameLocalDay(date, tomorrow)) {
    return `Завтра, ${dayMonth}`;
  }

  return `${WEEKDAYS_SHORT[date.getDay()]}, ${dayMonth}`;
}

export function isDateTimeWithinBounds(
  value: Date,
  minAt?: Date | null,
  maxAt?: Date | null
): boolean {
  const time = value.getTime();
  if (minAt && time < minAt.getTime()) {
    return false;
  }
  if (maxAt && time > maxAt.getTime()) {
    return false;
  }
  return true;
}

/** Keep slots whose local datetime on `dateKey` is inside `[minAt, maxAt]`. */
export function filterSlotMinutes(
  dateKey: string,
  minutesList: number[],
  minAt?: Date | null,
  maxAt?: Date | null
): number[] {
  if (!minAt && !maxAt) {
    return minutesList;
  }

  return minutesList.filter((minutes) =>
    isDateTimeWithinBounds(combineDateAndMinutes(dateKey, minutes), minAt, maxAt)
  );
}

export function resolveMinutesFromSlots(slots: number[], preferred: number | null): number | null {
  if (slots.length === 0) {
    return null;
  }
  if (preferred != null && slots.includes(preferred)) {
    return preferred;
  }
  return slots[0] ?? null;
}

export function buildDateOptions(
  now = new Date(),
  count = ARRIVAL_DATE_OPTIONS_COUNT,
  hasSlots?: (dateKey: string, now: Date) => boolean
): SelectOption[] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const options: SelectOption[] = [];
  const maxScanDays = count + 7;
  const dateHasSlots =
    hasSlots ??
    ((dateKey: string, currentNow: Date) =>
      buildArrivalStartMinutes(dateKey, currentNow).length > 0);

  for (let index = 0; index < maxScanDays && options.length < count; index += 1) {
    const date = new Date(start.getTime() + index * DAY_MS);
    const value = toDateKey(date);
    if (!dateHasSlots(value, now)) {
      continue;
    }
    options.push({
      value,
      label: formatDateOptionLabel(date, now),
    });
  }

  return options;
}

function ceilToSlotMinutes(totalMinutes: number, slot = ARRIVAL_SLOT_MINUTES): number {
  return Math.ceil(totalMinutes / slot) * slot;
}

function floorToSlotMinutes(totalMinutes: number, slot = ARRIVAL_SLOT_MINUTES): number {
  return Math.floor(totalMinutes / slot) * slot;
}

/** Minutes from local midnight for `date`. */
export function getMinutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Start slots (minutes from midnight), 15‑min step.
 * Today: not earlier than now, up to 20:00.
 * Future day: 08:00–20:00.
 */
export function buildArrivalStartMinutes(dateKey: string, now = new Date()): number[] {
  const day = parseDateKey(dateKey);
  const isToday = isSameLocalDay(day, now);

  const minMinutes = isToday ? ceilToSlotMinutes(getMinutesOfDay(now)) : ARRIVAL_DAY_START_MINUTES;

  const slots: number[] = [];
  for (
    let minutes = minMinutes;
    minutes <= ARRIVAL_DAY_END_MINUTES;
    minutes += ARRIVAL_SLOT_MINUTES
  ) {
    slots.push(minutes);
  }
  return slots;
}

/**
 * End slots: not earlier than start + 30 min, 15‑min step, up to 22:00
 * (or exactly start+30 min if that is later).
 */
export function buildArrivalEndMinutes(startMinutes: number): number[] {
  const minEnd = startMinutes + ARRIVAL_MIN_WINDOW_MINUTES;
  const first = ceilToSlotMinutes(minEnd);
  const last = Math.max(first, floorToSlotMinutes(ARRIVAL_END_CAP_MINUTES));

  const slots: number[] = [];
  for (let minutes = first; minutes <= last; minutes += ARRIVAL_SLOT_MINUTES) {
    slots.push(minutes);
  }

  if (slots.length === 0) {
    slots.push(first);
  }

  return slots;
}

/**
 * End slots for delivery windows of any length:
 * from `start + minGapMinutes` (default one 15‑min slot) up to 22:00.
 */
export function buildFlexibleArrivalEndMinutes(
  startMinutes: number,
  minGapMinutes = ARRIVAL_SLOT_MINUTES
): number[] {
  const minEnd = startMinutes + Math.max(minGapMinutes, 0);
  const first = ceilToSlotMinutes(minEnd);
  const last = Math.max(first, floorToSlotMinutes(ARRIVAL_END_CAP_MINUTES));

  const slots: number[] = [];
  for (let minutes = first; minutes <= last; minutes += ARRIVAL_SLOT_MINUTES) {
    slots.push(minutes);
  }

  if (slots.length === 0) {
    slots.push(first);
  }

  return slots;
}

export function minutesToSelectOptions(minutesList: number[]): SelectOption[] {
  return minutesList.map((minutes) => ({
    value: String(minutes),
    label: formatTimeLabel(minutes),
  }));
}

export function combineDateAndMinutes(dateKey: string, totalMinutes: number): Date {
  const date = parseDateKey(dateKey);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function toIsoString(date: Date): string {
  return date.toISOString();
}

export function resolveStartMinutes(
  dateKey: string,
  preferred: number | null,
  now = new Date()
): number | null {
  const slots = buildArrivalStartMinutes(dateKey, now);
  if (slots.length === 0) {
    return null;
  }
  if (preferred != null && slots.includes(preferred)) {
    return preferred;
  }
  return slots[0] ?? null;
}

export function resolveEndMinutes(
  startMinutes: number | null,
  preferred: number | null
): number | null {
  if (startMinutes == null) {
    return null;
  }

  const slots = buildArrivalEndMinutes(startMinutes);
  if (slots.length === 0) {
    return null;
  }
  if (preferred != null && slots.includes(preferred)) {
    return preferred;
  }
  return slots[0] ?? null;
}

export function resolveFlexibleEndMinutes(
  startMinutes: number | null,
  preferred: number | null,
  minGapMinutes = ARRIVAL_SLOT_MINUTES
): number | null {
  if (startMinutes == null) {
    return null;
  }

  const slots = buildFlexibleArrivalEndMinutes(startMinutes, minGapMinutes);
  if (slots.length === 0) {
    return null;
  }
  if (preferred != null && slots.includes(preferred)) {
    return preferred;
  }
  return slots[0] ?? null;
}

/** First day that still has start slots. */
export function resolveInitialDateKey(
  now = new Date(),
  hasSlots?: (dateKey: string, now: Date) => boolean
): string {
  return buildDateOptions(now, 1, hasSlots)[0]?.value ?? toDateKey(now);
}
