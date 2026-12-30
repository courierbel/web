'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Building2, Calendar, Clock, MapPin, Warehouse } from 'lucide-react';

import { useAppSelector } from '@/lib/app/store/hooks';
import {
  buildWaypointFields,
  selectDeliveryWaypoints,
  type DraftWaypointFields,
  type Waypoint,
} from '@/lib/entity/route';
import type { CustomerSenderData } from '@/lib/entity/user';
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
  buildConstrainedDateOptions,
  CancelWizardButton,
  CommentField,
  getPickupArrivalBounds,
  InfoNote,
  listConstrainedPickupEnds,
  listPickupStartMinutes,
  resolveConstrainedDateKey,
  resolveMinutesFromSlots,
  StepContextCard,
  WizardTitle,
} from '@/lib/widgets/route-wizard-ui';

export type RoutePickupFormProps = {
  initialWaypoint?: Waypoint | null;
  senderList?: CustomerSenderData[];
  submitting?: boolean;
  errorMessage?: string | null;
  onSubmit: (body: DraftWaypointFields) => Promise<void>;
  /**
   * Controls footer presentation.
   * - `sticky` — floating `StickyFooter` (mobile-first default).
   * - `inline` — inline CTA block, suitable for an accordion section.
   */
  footerMode?: 'sticky' | 'inline';
  /** Primary CTA label (defaults to "К деталям доставки"). */
  submitLabel?: string;
  /** Shows the "Отменить" button alongside the CTA (sticky footer only). */
  showCancel?: boolean;
  /** When true, hides the `WizardTitle` + `StepContextCard` header (desktop accordion provides its own). */
  hideStepHeader?: boolean;
};

type FormDefaults = {
  phone: string;
  address: AddressSelection | null;
  entrance: string;
  floor: string;
  apartment: string;
  comment: string;
  displayName: string;
  isDefault: boolean;
  selectedSenderId: string | null;
  dateKey: string;
  arrivalStartMinutes: number | null;
  arrivalEndMinutes: number | null;
};

function senderLabel(item: CustomerSenderData): string {
  return item.displayName?.trim() || item.address?.trim() || `Адрес #${item.id}`;
}

function applySenderToFields(
  item: CustomerSenderData
): Pick<
  FormDefaults,
  'phone' | 'address' | 'entrance' | 'floor' | 'apartment' | 'displayName' | 'isDefault'
> {
  const hasCoords =
    item.address != null &&
    item.address.length > 0 &&
    item.latitude != null &&
    item.longitude != null;

  return {
    phone: item.phone ? sanitizePhoneDigits(item.phone) : '',
    address: hasCoords
      ? {
          address: item.address!,
          coordinates: {
            latitude: item.latitude!,
            longitude: item.longitude!,
          },
        }
      : null,
    entrance: item.entrance ?? '',
    floor: item.floor ?? '',
    apartment: item.flat ?? '',
    displayName: item.displayName?.trim() || senderLabel(item),
    isDefault: item.isDefault,
  };
}

function formatConstraintDateTime(value: Date): string {
  return `${formatDateOptionLabel(value)}, ${formatTimeLabel(getMinutesOfDay(value))}`;
}

function findMatchingSender(
  senderList: CustomerSenderData[],
  address: AddressSelection | null
): CustomerSenderData | null {
  if (!address) {
    return null;
  }

  return (
    senderList.find(
      (item) =>
        item.address === address.address &&
        item.latitude === address.coordinates.latitude &&
        item.longitude === address.coordinates.longitude
    ) ?? null
  );
}

function buildFormDefaults(
  waypoint: Waypoint | null | undefined,
  nextDelivery: Waypoint | null,
  senderList: CustomerSenderData[]
): FormDefaults {
  const bounds = getPickupArrivalBounds(nextDelivery);
  const hasSlots = (dateKey: string, now: Date) =>
    listPickupStartMinutes(dateKey, bounds, now).length > 0;
  const preferredDateKey = waypoint?.arrivalStart
    ? toDateKey(new Date(waypoint.arrivalStart))
    : null;
  const dateKey = resolveConstrainedDateKey(preferredDateKey, hasSlots);
  const startPreferred = waypoint?.arrivalStart
    ? getMinutesOfDay(new Date(waypoint.arrivalStart))
    : null;
  const endPreferred = waypoint?.arrivalEnd ? getMinutesOfDay(new Date(waypoint.arrivalEnd)) : null;
  const startSlots = listPickupStartMinutes(dateKey, bounds);
  const resolvedStart = resolveMinutesFromSlots(startSlots, startPreferred);
  const endSlots = listConstrainedPickupEnds(dateKey, resolvedStart, bounds);
  const resolvedEnd = resolveMinutesFromSlots(endSlots, endPreferred);

  if (waypoint) {
    const address = {
      address: waypoint.address,
      coordinates: {
        latitude: waypoint.latitude,
        longitude: waypoint.longitude,
      },
    };
    const matchedSender = findMatchingSender(senderList, address);

    return {
      phone: waypoint.phone ? sanitizePhoneDigits(waypoint.phone) : '',
      address,
      entrance: waypoint.entrance ?? '',
      floor: waypoint.floor ?? '',
      apartment: waypoint.apartment ?? '',
      comment: waypoint.comment ?? '',
      displayName: matchedSender ? senderLabel(matchedSender) : '',
      isDefault: matchedSender?.isDefault ?? false,
      selectedSenderId: matchedSender ? String(matchedSender.id) : null,
      dateKey,
      arrivalStartMinutes: resolvedStart,
      arrivalEndMinutes: resolvedEnd,
    };
  }

  const preferredSender = senderList.find((item) => item.isDefault) ?? senderList[0] ?? null;
  const senderFields = preferredSender ? applySenderToFields(preferredSender) : null;

  return {
    phone: senderFields?.phone ?? '',
    address: senderFields?.address ?? null,
    entrance: senderFields?.entrance ?? '',
    floor: senderFields?.floor ?? '',
    apartment: senderFields?.apartment ?? '',
    comment: '',
    displayName: senderFields?.displayName ?? '',
    isDefault: senderFields?.isDefault ?? false,
    selectedSenderId: preferredSender ? String(preferredSender.id) : null,
    dateKey,
    arrivalStartMinutes: resolvedStart,
    arrivalEndMinutes: resolvedEnd,
  };
}

export function RoutePickupForm({
  initialWaypoint = null,
  senderList = [],
  submitting = false,
  errorMessage = null,
  onSubmit,
  footerMode = 'sticky',
  submitLabel,
  showCancel = true,
  hideStepHeader = false,
}: RoutePickupFormProps) {
  const deliveries = useAppSelector(selectDeliveryWaypoints);
  const nextDelivery = deliveries[0] ?? null;
  const bounds = useMemo(() => getPickupArrivalBounds(nextDelivery), [nextDelivery]);

  const [defaults] = useState<FormDefaults>(() =>
    buildFormDefaults(initialWaypoint, nextDelivery, senderList)
  );

  const [phone, setPhone] = useState(defaults.phone);
  const [address, setAddress] = useState<AddressSelection | null>(defaults.address);
  const [entrance, setEntrance] = useState(defaults.entrance);
  const [floor, setFloor] = useState(defaults.floor);
  const [apartment, setApartment] = useState(defaults.apartment);
  const [comment, setComment] = useState(defaults.comment);
  const [displayName, setDisplayName] = useState(defaults.displayName);
  const [isDefaultAddress, setIsDefaultAddress] = useState(defaults.isDefault);
  const [selectedSenderId, setSelectedSenderId] = useState<string | null>(
    defaults.selectedSenderId
  );
  const [dateKey, setDateKey] = useState(defaults.dateKey);
  const [arrivalStartMinutes, setArrivalStartMinutes] = useState<number | null>(
    defaults.arrivalStartMinutes
  );
  const [arrivalEndMinutes, setArrivalEndMinutes] = useState<number | null>(
    defaults.arrivalEndMinutes
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const senderOptions = useMemo(
    () =>
      senderList.map((item) => ({
        value: String(item.id),
        label: senderLabel(item),
      })),
    [senderList]
  );

  const dateOptions = useMemo(
    () =>
      buildConstrainedDateOptions(
        (nextDateKey, now) => listPickupStartMinutes(nextDateKey, bounds, now).length > 0
      ),
    [bounds]
  );
  const selectedDateKey = dateOptions.some((option) => option.value === dateKey)
    ? dateKey
    : (dateOptions[0]?.value ?? dateKey);
  const startSlots = useMemo(
    () => listPickupStartMinutes(selectedDateKey, bounds),
    [bounds, selectedDateKey]
  );
  const selectedStartMinutes = resolveMinutesFromSlots(startSlots, arrivalStartMinutes);
  const endSlots = useMemo(
    () => listConstrainedPickupEnds(selectedDateKey, selectedStartMinutes, bounds),
    [bounds, selectedDateKey, selectedStartMinutes]
  );
  const selectedEndMinutes = resolveMinutesFromSlots(endSlots, arrivalEndMinutes);
  const startOptions = useMemo(() => minutesToSelectOptions(startSlots), [startSlots]);
  const endOptions = useMemo(() => minutesToSelectOptions(endSlots), [endSlots]);

  const setStartMinutes = (nextStart: number | null) => {
    setArrivalStartMinutes(nextStart);
    setArrivalEndMinutes(
      resolveMinutesFromSlots(
        listConstrainedPickupEnds(selectedDateKey, nextStart, bounds),
        selectedEndMinutes
      )
    );
  };

  const onSelectSavedAddress = (id: string) => {
    const item = senderList.find((entry) => String(entry.id) === id);
    if (!item) {
      return;
    }
    const next = applySenderToFields(item);
    setSelectedSenderId(id);
    setPhone(next.phone);
    setAddress(next.address);
    setEntrance(next.entrance);
    setFloor(next.floor);
    setApartment(next.apartment);
    setDisplayName(next.displayName);
    setIsDefaultAddress(next.isDefault);
  };

  const canSubmit =
    address != null &&
    address.address.trim().length > 0 &&
    isByPhoneComplete(phone) &&
    entrance.trim().length > 0 &&
    floor.trim().length > 0 &&
    apartment.trim().length > 0 &&
    selectedStartMinutes != null &&
    selectedEndMinutes != null &&
    !submitting &&
    !isCancelling;

  const handleSubmit = async () => {
    if (address == null || selectedStartMinutes == null || selectedEndMinutes == null) {
      return;
    }

    setFormError(null);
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
          arrivalEnd: toIsoString(combineDateAndMinutes(selectedDateKey, selectedEndMinutes)),
        })
      );
    } catch (error) {
      if (error instanceof Error && error.message) {
        setFormError(error.message);
      }
    }
  };

  const submitMessage = formError ?? errorMessage;
  const mapTitle = displayName.trim() || address?.address || 'Адрес забора';
  const phoneDisplay = phone.length > 0 ? formatByPhone(phone).replace('+375 ', '') : '';
  const nextStart = nextDelivery?.arrivalStart ? new Date(nextDelivery.arrivalStart) : null;

  return (
    <div className="flex flex-1 flex-col gap-6">
      {hideStepHeader ? null : (
        <>
          <WizardTitle
            badge="Забор посылок"
            badgeIcon={MapPin}
            description="Укажите, где и когда курьер должен забрать посылки для этого маршрута."
          >
            Детали забора
          </WizardTitle>

          <StepContextCard
            marker={<Building2 className="size-5" />}
            title="Один забор на все доставки"
            description="Настраивается один раз — все посылки (до 3) забираются одновременно."
          />
        </>
      )}

      <section className="space-y-3">
        <SectionTitle>Адрес забора</SectionTitle>

        {senderOptions.length > 0 ? (
          <FormField label="Сохранённый адрес">
            {({ id }) => (
              <Select
                id={id}
                icon={<Building2 className="size-4 text-primary" />}
                value={selectedSenderId ?? ''}
                onChange={(event) => onSelectSavedAddress(event.target.value)}
              >
                <option value="" disabled>
                  Сохранённый адрес
                </option>
                {senderOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        ) : null}

        <AddressField
          label="Адрес забора"
          hideLabel
          placeholder="Введите адрес для забора..."
          value={address}
          onChange={(next) => {
            setAddress(next);
            setSelectedSenderId(null);
            setDisplayName('');
            setIsDefaultAddress(false);
          }}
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

        {address ? (
          <AddressMapPreview
            address={address}
            title={mapTitle}
            icon={Warehouse}
            isDefault={isDefaultAddress}
          />
        ) : null}
      </section>

      <section className="space-y-3">
        <SectionTitle>Контакт отправителя</SectionTitle>
        <FormField label="Телефон" required hint="Курьер позвонит по этому номеру при заезде">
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
        <SectionTitle>Окно времени забора</SectionTitle>

        <FormField label="Дата">
          {({ id }) => (
            <Select
              id={id}
              icon={<Calendar className="size-4" />}
              value={selectedDateKey}
              onChange={(event) => {
                const nextDateKey = event.target.value;
                const nextStartSlots = listPickupStartMinutes(nextDateKey, bounds);
                const nextStart = resolveMinutesFromSlots(nextStartSlots, selectedStartMinutes);
                setDateKey(nextDateKey);
                setArrivalStartMinutes(nextStart);
                setArrivalEndMinutes(
                  resolveMinutesFromSlots(
                    listConstrainedPickupEnds(nextDateKey, nextStart, bounds),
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

        <InfoNote>
          Курьер приедет один раз в этом интервале. Минимальное окно — 30 минут.
          {selectedStartMinutes != null && selectedEndMinutes != null
            ? ` Сейчас: ${formatTimeLabel(selectedStartMinutes)}–${formatTimeLabel(selectedEndMinutes)}.`
            : null}
        </InfoNote>
        {nextStart ? (
          <InfoNote>
            Окно забора должно завершиться не позже {formatConstraintDateTime(nextStart)} — до
            начала первой доставки.
          </InfoNote>
        ) : null}
      </section>

      {footerMode === 'sticky' ? (
        <StickyFooter note="Данные сохраняются при продолжении">
          {submitMessage ? (
            <p className="text-center text-sm text-error" role="alert">
              {submitMessage}
            </p>
          ) : null}

          <Button size="lg" disabled={!canSubmit} onClick={() => void handleSubmit()}>
            {submitting ? (
              'Сохраняем…'
            ) : (
              <>
                {submitLabel ?? 'К деталям доставки'}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          {showCancel ? (
            <CancelWizardButton disabled={submitting} onCancellingChange={setIsCancelling} />
          ) : null}
        </StickyFooter>
      ) : (
        <div className="flex flex-col gap-2">
          {submitMessage ? (
            <p className="text-sm text-error" role="alert">
              {submitMessage}
            </p>
          ) : null}
          <Button size="lg" disabled={!canSubmit} onClick={() => void handleSubmit()}>
            {submitting ? (
              'Сохраняем…'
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
