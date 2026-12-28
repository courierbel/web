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
  selectActiveDeliveryNumber,
  selectDeliveryWaypoints,
  type DraftWaypointFields,
  type Waypoint,
} from '@/lib/entity/route';
import {
  buildArrivalStartMinutes,
  buildDateOptions,
  buildFlexibleArrivalEndMinutes,
  combineDateAndMinutes,
  formatTimeLabel,
  getMinutesOfDay,
  minutesToSelectOptions,
  resolveFlexibleEndMinutes,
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
  OptionChipGroup,
  StepContextCard,
  WizardTitle,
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

function isExactArrivalWindow(
  startMinutes: number | null,
  endMinutes: number | null,
): boolean {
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

function buildFormDefaults(waypoint: Waypoint | null | undefined): FormDefaults {
  const dateKey = resolveInitialDateKey();
  const startMinutes = resolveStartMinutes(dateKey, null);
  const endMinutes = resolveFlexibleEndMinutes(startMinutes, null);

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
    const exact = isExactArrivalWindow(startPreferred, endPreferred);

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
      dateKey: waypointDateKey,
      arrivalStartMinutes: resolvedStart,
      arrivalEndMinutes: exact
        ? resolvedStart
        : resolveFlexibleEndMinutes(resolvedStart, endPreferred),
      arrivalTimeMode: exact ? 'exact' : 'interval',
    };
  }

  return {
    phone: '',
    address: null,
    entrance: '',
    floor: '',
    apartment: '',
    dateKey,
    arrivalStartMinutes: startMinutes,
    arrivalEndMinutes: endMinutes,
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
  const deliveries = useAppSelector(selectDeliveryWaypoints);
  const activeDeliveryNumber = useAppSelector(selectActiveDeliveryNumber);

  const deliveryNumber =
    activeDeliveryNumber > 0 ? activeDeliveryNumber : deliveries.length + 1;
  const remainingDeliveries = Math.max(0, MAX_DELIVERIES - deliveryNumber);

  const [defaults] = useState<FormDefaults>(() => buildFormDefaults(initialWaypoint));

  const [phone, setPhone] = useState(defaults.phone);
  const [address, setAddress] = useState<AddressSelection | null>(defaults.address);
  const [entrance, setEntrance] = useState(defaults.entrance);
  const [floor, setFloor] = useState(defaults.floor);
  const [apartment, setApartment] = useState(defaults.apartment);
  const [dateKey, setDateKey] = useState(defaults.dateKey);
  const [arrivalStartMinutes, setArrivalStartMinutes] = useState<number | null>(
    defaults.arrivalStartMinutes,
  );
  const [arrivalEndMinutes, setArrivalEndMinutes] = useState<number | null>(
    defaults.arrivalEndMinutes,
  );
  const [arrivalTimeMode, setArrivalTimeMode] = useState<ArrivalTimeMode>(
    defaults.arrivalTimeMode,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const isBusy = submitting || isSaving;

  const dateOptions = useMemo(() => buildDateOptions(), []);
  const startOptions = useMemo(
    () => minutesToSelectOptions(buildArrivalStartMinutes(dateKey)),
    [dateKey],
  );
  const endOptions = useMemo(
    () =>
      arrivalStartMinutes == null
        ? []
        : minutesToSelectOptions(buildFlexibleArrivalEndMinutes(arrivalStartMinutes)),
    [arrivalStartMinutes],
  );

  const applyArrivalMode = (mode: ArrivalTimeMode) => {
    setArrivalTimeMode(mode);
    if (mode === 'exact') {
      if (arrivalStartMinutes != null) {
        setArrivalEndMinutes(arrivalStartMinutes);
      }
      return;
    }
    setArrivalEndMinutes(resolveFlexibleEndMinutes(arrivalStartMinutes, null));
  };

  const setStartMinutes = (nextStart: number | null) => {
    setArrivalStartMinutes(nextStart);
    if (arrivalTimeMode === 'exact') {
      setArrivalEndMinutes(nextStart);
      return;
    }
    setArrivalEndMinutes(resolveFlexibleEndMinutes(nextStart, arrivalEndMinutes));
  };

  const canSubmit =
    address != null &&
    address.address.trim().length > 0 &&
    isByPhoneComplete(phone) &&
    entrance.trim().length > 0 &&
    arrivalStartMinutes != null &&
    arrivalEndMinutes != null &&
    !isBusy &&
    !isCancelling;

  const handleSubmit = async () => {
    if (
      address == null ||
      arrivalStartMinutes == null ||
      arrivalEndMinutes == null
    ) {
      return;
    }

    const endMinutes =
      arrivalTimeMode === 'exact' ? arrivalStartMinutes : arrivalEndMinutes;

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
          arrivalStart: toIsoString(combineDateAndMinutes(dateKey, arrivalStartMinutes)),
          arrivalEnd: toIsoString(combineDateAndMinutes(dateKey, endMinutes)),
        }),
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
  const phoneDisplay =
    phone.length > 0 ? formatByPhone(phone).replace('+375 ', '') : '';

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

        {address ? (
          <AddressMapPreview address={address} title={mapTitle} icon={Package} />
        ) : null}
      </section>

      <section className="space-y-3">
        <SectionTitle>Контакт получателя</SectionTitle>
        <FormField
          label="Телефон"
          required
          hint="Курьер позвонит по этому номеру при доставке"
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

        {arrivalTimeMode === 'exact' ? (
          <FormField label="Время">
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
        ) : (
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
        )}

        <InfoNote icon={null} className="flex-col gap-1.5 py-3">
          <div className="text-xs font-bold tracking-label text-gray-900 uppercase">
            Тариф по окну
          </div>
          <p className="text-sm text-gray-600">
            Временное окно 0 (0–59) минут: базовая стоимость 30 BYN + доп. услуги
          </p>
          <p className="text-sm text-gray-600">
            Временное окно 60 (60–120) минут: базовая стоимость 20 BYN + доп. услуги
          </p>
          <p className="text-sm text-gray-600">
            Временное окно 120 (120–любое) минут: базовая стоимость 15 BYN + доп. услуги
          </p>
          {arrivalStartMinutes != null && arrivalEndMinutes != null ? (
            <p className="pt-1 text-sm font-bold text-primary">
              Выбрано:{' '}
              {arrivalTimeMode === 'exact'
                ? formatTimeLabel(arrivalStartMinutes)
                : `${formatTimeLabel(arrivalStartMinutes)}–${formatTimeLabel(arrivalEndMinutes)}`}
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
            <CancelWizardButton
              disabled={isBusy}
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
