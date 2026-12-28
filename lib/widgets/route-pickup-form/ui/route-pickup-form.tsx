'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Building2, Calendar, Clock, MapPin, Warehouse } from 'lucide-react';

import {
  buildWaypointFields,
  type DraftWaypointFields,
  type Waypoint,
} from '@/lib/entity/route';
import type { CustomerSenderData } from '@/lib/entity/user';
import {
  buildArrivalEndMinutes,
  buildArrivalStartMinutes,
  buildDateOptions,
  combineDateAndMinutes,
  formatTimeLabel,
  getMinutesOfDay,
  minutesToSelectOptions,
  resolveEndMinutes,
  resolveInitialDateKey,
  resolveStartMinutes,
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
  InfoNote,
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

function applySenderToFields(item: CustomerSenderData): Pick<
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

function buildFormDefaults(waypoint: Waypoint | null | undefined): FormDefaults {
  const dateKey = resolveInitialDateKey();
  const startMinutes = resolveStartMinutes(dateKey, null);
  const endMinutes = resolveEndMinutes(startMinutes, null);

  if (waypoint) {
    const waypointDateKey = waypoint.arrivalStart
      ? toDateKey(new Date(waypoint.arrivalStart))
      : dateKey;
    const startPreferred = waypoint.arrivalStart
      ? getMinutesOfDay(new Date(waypoint.arrivalStart))
      : null;
    const endPreferred = waypoint.arrivalEnd
      ? getMinutesOfDay(new Date(waypoint.arrivalEnd))
      : null;
    const resolvedStart = resolveStartMinutes(waypointDateKey, startPreferred);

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
      displayName: '',
      isDefault: false,
      selectedSenderId: null,
      dateKey: waypointDateKey,
      arrivalStartMinutes: resolvedStart,
      arrivalEndMinutes: resolveEndMinutes(resolvedStart, endPreferred),
    };
  }

  return {
    phone: '',
    address: null,
    entrance: '',
    floor: '',
    apartment: '',
    displayName: '',
    isDefault: false,
    selectedSenderId: null,
    dateKey,
    arrivalStartMinutes: startMinutes,
    arrivalEndMinutes: endMinutes,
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
  const [defaults] = useState<FormDefaults>(() => buildFormDefaults(initialWaypoint));

  const [phone, setPhone] = useState(defaults.phone);
  const [address, setAddress] = useState<AddressSelection | null>(defaults.address);
  const [entrance, setEntrance] = useState(defaults.entrance);
  const [floor, setFloor] = useState(defaults.floor);
  const [apartment, setApartment] = useState(defaults.apartment);
  const [displayName, setDisplayName] = useState(defaults.displayName);
  const [isDefaultAddress, setIsDefaultAddress] = useState(defaults.isDefault);
  const [selectedSenderId, setSelectedSenderId] = useState<string | null>(
    defaults.selectedSenderId,
  );
  const [dateKey, setDateKey] = useState(defaults.dateKey);
  const [arrivalStartMinutes, setArrivalStartMinutes] = useState<number | null>(
    defaults.arrivalStartMinutes,
  );
  const [arrivalEndMinutes, setArrivalEndMinutes] = useState<number | null>(
    defaults.arrivalEndMinutes,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const senderOptions = useMemo(
    () =>
      senderList.map((item) => ({
        value: String(item.id),
        label: senderLabel(item),
      })),
    [senderList],
  );

  const dateOptions = useMemo(() => buildDateOptions(), []);
  const startOptions = useMemo(
    () => minutesToSelectOptions(buildArrivalStartMinutes(dateKey)),
    [dateKey],
  );
  const endOptions = useMemo(
    () =>
      arrivalStartMinutes == null
        ? []
        : minutesToSelectOptions(buildArrivalEndMinutes(arrivalStartMinutes)),
    [arrivalStartMinutes],
  );

  useEffect(() => {
    if (initialWaypoint || selectedSenderId != null || senderList.length === 0) {
      return;
    }

    const preferred =
      senderList.find((item) => item.isDefault) ?? senderList[0] ?? null;
    if (!preferred) {
      return;
    }

    if (address != null && phone.length > 0) {
      const match = senderList.find(
        (item) =>
          item.address === address.address &&
          item.latitude === address.coordinates.latitude &&
          item.longitude === address.coordinates.longitude,
      );
      if (match) {
        setSelectedSenderId(String(match.id));
        setDisplayName(senderLabel(match));
        setIsDefaultAddress(match.isDefault);
        return;
      }
    }

    if (address == null) {
      const next = applySenderToFields(preferred);
      setSelectedSenderId(String(preferred.id));
      setPhone(next.phone);
      setAddress(next.address);
      setEntrance(next.entrance);
      setFloor(next.floor);
      setApartment(next.apartment);
      setDisplayName(next.displayName);
      setIsDefaultAddress(next.isDefault);
    }
  }, [address, initialWaypoint, phone.length, selectedSenderId, senderList]);

  const setStartMinutes = (nextStart: number | null) => {
    setArrivalStartMinutes(nextStart);
    setArrivalEndMinutes(resolveEndMinutes(nextStart, arrivalEndMinutes));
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
    arrivalStartMinutes != null &&
    arrivalEndMinutes != null &&
    !submitting &&
    !isCancelling;

  const handleSubmit = async () => {
    if (
      address == null ||
      arrivalStartMinutes == null ||
      arrivalEndMinutes == null
    ) {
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
          arrivalStart: toIsoString(combineDateAndMinutes(dateKey, arrivalStartMinutes)),
          arrivalEnd: toIsoString(combineDateAndMinutes(dateKey, arrivalEndMinutes)),
        }),
      );
    } catch (error) {
      if (error instanceof Error && error.message) {
        setFormError(error.message);
      }
    }
  };

  const submitMessage = formError ?? errorMessage;
  const mapTitle = displayName.trim() || address?.address || 'Адрес забора';
  const phoneDisplay =
    phone.length > 0 ? formatByPhone(phone).replace('+375 ', '') : '';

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
        <FormField
          label="Телефон"
          required
          hint="Курьер позвонит по этому номеру при заезде"
        >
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
              value={dateKey}
              onChange={(event) => {
                const nextDateKey = event.target.value;
                setDateKey(nextDateKey);
                setStartMinutes(resolveStartMinutes(nextDateKey, arrivalStartMinutes));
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
                value={arrivalStartMinutes ?? ''}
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
                value={arrivalEndMinutes ?? ''}
                disabled={arrivalStartMinutes == null}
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
          Курьер приедет один раз в этом интервале. Минимальное окно — 2 часа.
          {arrivalStartMinutes != null && arrivalEndMinutes != null
            ? ` Сейчас: ${formatTimeLabel(arrivalStartMinutes)}–${formatTimeLabel(arrivalEndMinutes)}.`
            : null}
        </InfoNote>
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
            <CancelWizardButton
              disabled={submitting}
              onCancellingChange={setIsCancelling}
            />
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
