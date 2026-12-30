'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  LoaderCircle,
  Package,
  RefreshCw,
} from 'lucide-react';

import { useAppSelector } from '@/lib/app/store/hooks';
import {
  buildWaypointFields,
  getDeliveryWindowMinutes,
  getDeliveryWindowPriceKopecks,
  isExactWaypointArrival,
  selectActiveDeliveryNumber,
  selectDeliveryWaypoints,
  selectPickupWaypoint,
  type DraftWaypointFields,
  type Waypoint,
} from '@/lib/entity/route';
import {
  combineDateAndMinutes,
  formatDateOptionLabel,
  formatTimeLabel,
  getMinutesOfDay,
  minutesToSelectOptions,
  toDateKey,
  toIsoString,
} from '@/lib/shared/lib/arrival-window';
import {
  formatByPhone,
  isByPhoneComplete,
  resolvePhoneDigitsInput,
  sanitizePhoneDigits,
} from '@/lib/shared/lib/phone';
import { AddressField, type AddressSelection } from '@/lib/shared/ui/address-field';
import { AddressMapPreview } from '@/lib/shared/ui/address-map-preview';
import { Button } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { FormField, PhoneInput, Select } from '@/lib/shared/ui/input';
import { StickyFooter } from '@/lib/shared/ui/layout';
import {
  AddressDetailsGrid,
  CancelWizardButton,
  CommentField,
  getDeliveryArrivalBounds,
  InfoNote,
  listConstrainedDeliveryEnds,
  listDeliveryStartMinutes,
  OptionChipGroup,
  resolveConstrainedDateKey,
  resolveMinutesFromSlots,
  StepContextCard,
  WizardTitle,
  buildConstrainedDateOptions,
  type OptionChipItem,
} from '@/lib/widgets/route-wizard-ui';

export type RouteDeliveryFormProps = {
  initialWaypoint?: Waypoint | null;
  submitting?: boolean;
  errorMessage?: string | null;
  onSubmit: (body: DraftWaypointFields) => Promise<void>;
  /**
   * Controls footer presentation.
   * - `sticky` — floating `StickyFooter` (mobile-first default).
   * - `inline` — inline CTA block, suitable for an accordion section.
   */
  footerMode?: 'sticky' | 'inline';
  /** Primary CTA label (defaults to "К составу посылки"). */
  submitLabel?: string;
  /** Shows the "Отменить" button alongside the CTA (sticky footer only). */
  showCancel?: boolean;
  /** When true, hides the StepContextCard header (useful when rendered inside an accordion that already has context). */
  hideStepHeader?: boolean;
};

type ArrivalTimeMode = 'interval' | 'exact';

type FormDefaults = {
  phone: string;
  address: AddressSelection | null;
  entrance: string;
  floor: string;
  apartment: string;
  comment: string;
  dateKey: string;
  arrivalStartMinutes: number | null;
  arrivalEndMinutes: number | null;
  arrivalTimeMode: ArrivalTimeMode;
};

const MAX_DELIVERIES = 3;

const ARRIVAL_MODE_OPTIONS: readonly OptionChipItem<ArrivalTimeMode>[] = [
  { value: 'interval', label: 'Интервал', icon: RefreshCw },
  { value: 'exact', label: 'Точное время', icon: Clock },
];

function isExactArrivalWindow(startMinutes: number | null, endMinutes: number | null): boolean {
  return startMinutes != null && endMinutes != null && startMinutes === endMinutes;
}

function deliveryOrdinalTitle(number: number): string {
  switch (number) {
    case 1:
      return 'Первая доставка';
    case 2:
      return 'Вторая доставка';
    case 3:
      return 'Третья доставка';
    default:
      return `Доставка #${number}`;
  }
}

function remainingDeliveriesHint(remaining: number): string {
  if (remaining <= 0) {
    return 'Это последняя доставка в маршруте';
  }
  if (remaining === 1) {
    return 'Вы можете добавить ещё 1 доставку позже';
  }
  return `Вы можете добавить ещё до ${remaining}-х доставок позже`;
}

function formatConstraintDateTime(value: Date): string {
  return `${formatDateOptionLabel(value)}, ${formatTimeLabel(getMinutesOfDay(value))}`;
}

function previousWindowHint(previous: Waypoint | null): string | null {
  if (!previous?.arrivalStart) {
    return null;
  }

  const minStart = getDeliveryArrivalBounds({
    previous,
    next: null,
    exact: false,
  }).minStartAt;
  if (!minStart) {
    return null;
  }

  if (isExactWaypointArrival(previous)) {
    return `Начало не раньше ${formatConstraintDateTime(minStart)} — минимум через час после точного времени предыдущей точки.`;
  }

  return `Окно не раньше ${formatConstraintDateTime(minStart)} — после завершения предыдущей точки.`;
}

function formatWindowPriceByn(windowMinutes: number): string {
  return `${getDeliveryWindowPriceKopecks(windowMinutes) / 100} BYN`;
}

function neighborWaypoints(
  initialWaypoint: Waypoint | null | undefined,
  pickup: Waypoint | null,
  deliveries: Waypoint[]
): { previous: Waypoint | null; next: Waypoint | null } {
  if (!initialWaypoint) {
    return {
      previous: deliveries[deliveries.length - 1] ?? pickup,
      next: null,
    };
  }

  const index = deliveries.findIndex((delivery) => delivery.id === initialWaypoint.id);
  if (index < 0) {
    return {
      previous: deliveries[deliveries.length - 1] ?? pickup,
      next: null,
    };
  }

  return {
    previous: index === 0 ? pickup : (deliveries[index - 1] ?? pickup),
    next: deliveries[index + 1] ?? null,
  };
}

function buildFormDefaults(
  waypoint: Waypoint | null | undefined,
  previous: Waypoint | null,
  next: Waypoint | null
): FormDefaults {
  const waypointStartPreferred = waypoint?.arrivalStart
    ? getMinutesOfDay(new Date(waypoint.arrivalStart))
    : null;
  const waypointEndPreferred = waypoint?.arrivalEnd
    ? getMinutesOfDay(new Date(waypoint.arrivalEnd))
    : null;
  const exact = isExactArrivalWindow(waypointStartPreferred, waypointEndPreferred);
  const bounds = getDeliveryArrivalBounds({ previous, next, exact });
  const hasSlots = (dateKey: string, now: Date) =>
    listDeliveryStartMinutes(dateKey, bounds, exact, now).length > 0;
  const preferredDateKey = waypoint?.arrivalStart
    ? toDateKey(new Date(waypoint.arrivalStart))
    : null;
  const dateKey = resolveConstrainedDateKey(preferredDateKey, hasSlots);
  const startSlots = listDeliveryStartMinutes(dateKey, bounds, exact);
  const resolvedStart = resolveMinutesFromSlots(startSlots, waypointStartPreferred);
  const endSlots = exact
    ? resolvedStart != null
      ? [resolvedStart]
      : []
    : listConstrainedDeliveryEnds(dateKey, resolvedStart, bounds);
  const resolvedEnd = exact
    ? resolvedStart
    : resolveMinutesFromSlots(endSlots, waypointEndPreferred);

  if (waypoint) {
    return {
      phone: waypoint.phone ? sanitizePhoneDigits(waypoint.phone) : '',
      address: {
        address: waypoint.address,
        coordinates: {
          latitude: waypoint.latitude,
          longitude: waypoint.longitude,
        },
      },
      entrance: waypoint.entrance ?? '',
      floor: waypoint.floor ?? '',
      apartment: waypoint.apartment ?? '',
      comment: waypoint.comment ?? '',
      dateKey,
      arrivalStartMinutes: resolvedStart,
      arrivalEndMinutes: resolvedEnd,
      arrivalTimeMode: exact ? 'exact' : 'interval',
    };
  }

  return {
    phone: '',
    address: null,
    entrance: '',
    floor: '',
    apartment: '',
    comment: '',
    dateKey,
    arrivalStartMinutes: resolvedStart,
    arrivalEndMinutes: resolvedEnd,
    arrivalTimeMode: 'interval',
  };
}

export function RouteDeliveryForm({
  initialWaypoint = null,
  submitting = false,
  errorMessage = null,
  onSubmit,
  footerMode = 'sticky',
  submitLabel,
  showCancel = true,
  hideStepHeader = false,
}: RouteDeliveryFormProps) {
  const pickup = useAppSelector(selectPickupWaypoint);
  const deliveries = useAppSelector(selectDeliveryWaypoints);
  const activeDeliveryNumber = useAppSelector(selectActiveDeliveryNumber);

  const deliveryNumber = activeDeliveryNumber > 0 ? activeDeliveryNumber : deliveries.length + 1;
  const remainingDeliveries = Math.max(0, MAX_DELIVERIES - deliveryNumber);
  const neighbors = neighborWaypoints(initialWaypoint, pickup, deliveries);

  const [defaults] = useState<FormDefaults>(() =>
    buildFormDefaults(initialWaypoint, neighbors.previous, neighbors.next)
  );

  const [phone, setPhone] = useState(defaults.phone);
  const [address, setAddress] = useState<AddressSelection | null>(defaults.address);
  const [entrance, setEntrance] = useState(defaults.entrance);
  const [floor, setFloor] = useState(defaults.floor);
  const [apartment, setApartment] = useState(defaults.apartment);
  const [comment, setComment] = useState(defaults.comment);
  const [dateKey, setDateKey] = useState(defaults.dateKey);
  const [arrivalStartMinutes, setArrivalStartMinutes] = useState<number | null>(
    defaults.arrivalStartMinutes
  );
  const [arrivalEndMinutes, setArrivalEndMinutes] = useState<number | null>(
    defaults.arrivalEndMinutes
  );
  const [arrivalTimeMode, setArrivalTimeMode] = useState<ArrivalTimeMode>(defaults.arrivalTimeMode);
  const [formError, setFormError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const isBusy = submitting || isSaving;
  const isExact = arrivalTimeMode === 'exact';
  const bounds = useMemo(
    () =>
      getDeliveryArrivalBounds({
        previous: neighbors.previous,
        next: neighbors.next,
        exact: isExact,
      }),
    [isExact, neighbors.next, neighbors.previous]
  );

  const dateOptions = useMemo(
    () =>
      buildConstrainedDateOptions(
        (nextDateKey, now) => listDeliveryStartMinutes(nextDateKey, bounds, isExact, now).length > 0
      ),
    [bounds, isExact]
  );
  const selectedDateKey = dateOptions.some((option) => option.value === dateKey)
    ? dateKey
    : (dateOptions[0]?.value ?? dateKey);
  const startSlots = useMemo(
    () => listDeliveryStartMinutes(selectedDateKey, bounds, isExact),
    [bounds, isExact, selectedDateKey]
  );
  const startOptions = useMemo(() => minutesToSelectOptions(startSlots), [startSlots]);
  const selectedStartMinutes = resolveMinutesFromSlots(startSlots, arrivalStartMinutes);
  const selectedEndSlots = useMemo(
    () =>
      isExact
        ? selectedStartMinutes != null
          ? [selectedStartMinutes]
          : []
        : listConstrainedDeliveryEnds(selectedDateKey, selectedStartMinutes, bounds),
    [bounds, isExact, selectedDateKey, selectedStartMinutes]
  );
  const selectedEndMinutes = isExact
    ? selectedStartMinutes
    : resolveMinutesFromSlots(selectedEndSlots, arrivalEndMinutes);
  const endOptions = useMemo(() => minutesToSelectOptions(selectedEndSlots), [selectedEndSlots]);

  const applyArrivalMode = (mode: ArrivalTimeMode) => {
    const nextExact = mode === 'exact';
    const nextBounds = getDeliveryArrivalBounds({
      previous: neighbors.previous,
      next: neighbors.next,
      exact: nextExact,
    });
    const nextStartSlots = listDeliveryStartMinutes(selectedDateKey, nextBounds, nextExact);
    const nextStart = resolveMinutesFromSlots(nextStartSlots, selectedStartMinutes);
    setArrivalTimeMode(mode);
    setArrivalStartMinutes(nextStart);
    setArrivalEndMinutes(
      nextExact
        ? nextStart
        : resolveMinutesFromSlots(
            listConstrainedDeliveryEnds(selectedDateKey, nextStart, nextBounds),
            selectedEndMinutes
          )
    );
  };

  const setStartMinutes = (nextStart: number | null) => {
    setArrivalStartMinutes(nextStart);
    if (arrivalTimeMode === 'exact') {
      setArrivalEndMinutes(nextStart);
      return;
    }
    setArrivalEndMinutes(
      resolveMinutesFromSlots(
        listConstrainedDeliveryEnds(selectedDateKey, nextStart, bounds),
        selectedEndMinutes
      )
    );
  };

  const selectedWindowMinutes =
    selectedStartMinutes != null && selectedEndMinutes != null
      ? getDeliveryWindowMinutes(selectedStartMinutes, selectedEndMinutes)
      : null;

  const canSubmit =
    address != null &&
    address.address.trim().length > 0 &&
    isByPhoneComplete(phone) &&
    entrance.trim().length > 0 &&
    floor.trim().length > 0 &&
    apartment.trim().length > 0 &&
    selectedStartMinutes != null &&
    selectedEndMinutes != null &&
    !isBusy &&
    !isCancelling;

  const handleSubmit = async () => {
    if (address == null || selectedStartMinutes == null || selectedEndMinutes == null) {
      return;
    }

    const endMinutes = selectedEndMinutes;

    setFormError(null);
    setSavedNotice(false);
    setIsSaving(true);
    try {
      await onSubmit(
        buildWaypointFields({
          phoneDigits: phone,
          address,
          entrance: entrance.trim(),
          floor: floor.trim(),
          apartment: apartment.trim(),
          comment: comment.trim(),
          arrivalStart: toIsoString(combineDateAndMinutes(selectedDateKey, selectedStartMinutes)),
          arrivalEnd: toIsoString(combineDateAndMinutes(selectedDateKey, endMinutes)),
        })
      );
      setSavedNotice(true);
    } catch (error) {
      if (error instanceof Error && error.message) {
        setFormError(error.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const submitMessage = formError ?? errorMessage;
  const mapTitle = address?.address || 'Адрес доставки';
  const phoneDisplay = phone.length > 0 ? formatByPhone(phone).replace('+375 ', '') : '';
  const constraintHint = previousWindowHint(neighbors.previous);
  const nextStart = neighbors.next?.arrivalStart ? new Date(neighbors.next.arrivalStart) : null;

  return (
    <div className="flex flex-1 flex-col gap-6">
      {hideStepHeader ? null : (
        <>
          <WizardTitle
            badge="Доставка посылок"
            badgeIcon={Package}
            description="Укажите, куда и когда курьер должен привезти посылку по этому маршруту."
          >
            Детали доставки
          </WizardTitle>

          <StepContextCard
            marker={deliveryNumber}
            eyebrow="Шаг создания"
            title={deliveryOrdinalTitle(deliveryNumber)}
            aside={
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-2xs font-bold text-gray-600">
                Точка #{deliveryNumber}
              </span>
            }
          >
            <div className="flex items-center gap-3 px-1">
              <div className="flex flex-col items-center gap-1">
                <div className="flex size-8 items-center justify-center rounded-full bg-midnight text-white">
                  <Building2 className="size-4" />
                </div>
                <span className="text-2xs text-gray-500">Забор</span>
              </div>
              <div className="h-px flex-1 bg-gray-200" />
              <div className="flex flex-col items-center gap-1">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {deliveryNumber}
                </div>
                <span className="text-2xs text-primary">Доставка</span>
              </div>
            </div>

            <InfoNote tone="neutral">{remainingDeliveriesHint(remainingDeliveries)}</InfoNote>
          </StepContextCard>
        </>
      )}

      <section className="space-y-3">
        <SectionTitle>Адрес доставки</SectionTitle>

        <AddressField
          label="Адрес доставки"
          hideLabel
          placeholder="Введите адрес доставки..."
          value={address}
          onChange={setAddress}
        />

        <AddressDetailsGrid
          entrance={entrance}
          floor={floor}
          apartment={apartment}
          onEntranceChange={setEntrance}
          onFloorChange={setFloor}
          onApartmentChange={setApartment}
        />

        <CommentField value={comment} onChange={setComment} />

        {address ? <AddressMapPreview address={address} title={mapTitle} icon={Package} /> : null}
      </section>

      <section className="space-y-3">
        <SectionTitle>Контакт получателя</SectionTitle>
        <FormField label="Телефон" required hint="Курьер позвонит по этому номеру при доставке">
          {({ id, describedBy }) => (
            <PhoneInput
              id={id}
              aria-describedby={describedBy}
              placeholder="(xx) xxx-xx-xx"
              value={phoneDisplay}
              onChange={(event) =>
                setPhone(resolvePhoneDigitsInput(phone, `+375 ${event.target.value}`))
              }
            />
          )}
        </FormField>
      </section>

      <section className="space-y-3">
        <SectionTitle>Окно времени доставки</SectionTitle>

        <OptionChipGroup
          ariaLabel="Тип времени доставки"
          options={ARRIVAL_MODE_OPTIONS}
          value={arrivalTimeMode}
          onChange={applyArrivalMode}
        />

        <FormField label="Дата">
          {({ id }) => (
            <Select
              id={id}
              icon={<Calendar className="size-4" />}
              value={selectedDateKey}
              onChange={(event) => {
                const nextDateKey = event.target.value;
                const nextStartSlots = listDeliveryStartMinutes(nextDateKey, bounds, isExact);
                const nextStart = resolveMinutesFromSlots(nextStartSlots, selectedStartMinutes);
                setDateKey(nextDateKey);
                setArrivalStartMinutes(nextStart);
                setArrivalEndMinutes(
                  isExact
                    ? nextStart
                    : resolveMinutesFromSlots(
                        listConstrainedDeliveryEnds(nextDateKey, nextStart, bounds),
                        selectedEndMinutes
                      )
                );
              }}
            >
              {dateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        {arrivalTimeMode === 'exact' ? (
          <FormField label="Время">
            {({ id }) => (
              <Select
                id={id}
                icon={<Clock className="size-4" />}
                value={selectedStartMinutes ?? ''}
                onChange={(event) => setStartMinutes(Number(event.target.value))}
              >
                {startOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <FormField label="с">
              {({ id }) => (
                <Select
                  id={id}
                  icon={<Clock className="size-4" />}
                  value={selectedStartMinutes ?? ''}
                  onChange={(event) => setStartMinutes(Number(event.target.value))}
                >
                  {startOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <FormField label="по">
              {({ id }) => (
                <Select
                  id={id}
                  icon={<Clock className="size-4" />}
                  value={selectedEndMinutes ?? ''}
                  disabled={selectedStartMinutes == null}
                  onChange={(event) => setArrivalEndMinutes(Number(event.target.value))}
                >
                  {endOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
          </div>
        )}

        {constraintHint ? <InfoNote>{constraintHint}</InfoNote> : null}
        {nextStart ? (
          <InfoNote>
            {arrivalTimeMode === 'exact'
              ? `Точное время должно быть минимум за час до следующей точки (${formatConstraintDateTime(nextStart)}).`
              : `Окно должно завершиться не позже ${formatConstraintDateTime(nextStart)} — до начала следующей точки.`}
          </InfoNote>
        ) : null}

        <InfoNote icon={null} className="flex-col gap-1.5 py-3">
          <div className="text-xs font-bold tracking-label text-gray-900 uppercase">
            Тариф по окну
          </div>
          <p className="text-sm text-gray-600">
            Точное время или окно до 59 минут: базовая стоимость 30 BYN + доп. услуги
          </p>
          <p className="text-sm text-gray-600">
            Временное окно 60–119 минут: базовая стоимость 25 BYN + доп. услуги
          </p>
          <p className="text-sm text-gray-600">
            Временное окно 120–179 минут: базовая стоимость 20 BYN + доп. услуги
          </p>
          <p className="text-sm text-gray-600">
            Временное окно от 180 минут: базовая стоимость 15 BYN + доп. услуги
          </p>
          {selectedWindowMinutes != null ? (
            <p className="pt-1 text-sm font-bold text-primary">
              Стоимость этого окна: {formatWindowPriceByn(selectedWindowMinutes)} + доп. услуги
            </p>
          ) : null}
        </InfoNote>
      </section>

      {footerMode === 'sticky' ? (
        <StickyFooter note="Данные сохраняются при продолжении">
          {submitMessage ? (
            <p className="text-center text-sm text-error" role="alert">
              {submitMessage}
            </p>
          ) : null}

          <Button
            size="lg"
            disabled={!canSubmit}
            aria-busy={isBusy}
            onClick={() => void handleSubmit()}
          >
            {isBusy ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Сохраняем…
              </>
            ) : (
              <>
                {submitLabel ?? 'К составу посылки'}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          {showCancel ? (
            <CancelWizardButton disabled={isBusy} onCancellingChange={setIsCancelling} />
          ) : null}
        </StickyFooter>
      ) : (
        <div className="flex flex-col gap-2">
          {submitMessage ? (
            <p className="text-sm text-error" role="alert">
              {submitMessage}
            </p>
          ) : savedNotice ? (
            <p className="text-sm text-success" role="status">
              Адрес сохранён
            </p>
          ) : null}
          <Button
            size="lg"
            disabled={!canSubmit}
            aria-busy={isBusy}
            onClick={() => void handleSubmit()}
          >
            {isBusy ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Сохраняем…
              </>
            ) : (
              <>
                {submitLabel ?? 'Сохранить и продолжить'}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
