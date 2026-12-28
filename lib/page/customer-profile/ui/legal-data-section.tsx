'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';

import { useAppDispatch } from '@/lib/app/store/hooks';
import {
  createLegalDataRequest,
  fetchProfile,
  updateLegalDataRequest,
  type CustomerLegalData,
  type CustomerLegalDataInput,
} from '@/lib/entity/user';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import {
  formatByPhone,
  isByPhoneComplete,
  resolvePhoneDigitsInput,
  sanitizePhoneDigits,
  toApiPhone,
} from '@/lib/shared/lib/phone';
import { Button } from '@/lib/shared/ui/button';
import { InfoRow } from '@/lib/shared/ui/card';
import { FormField, Input, PhoneInput } from '@/lib/shared/ui/input';

type LegalFormState = {
  organizationName: string;
  unp: string;
  address: string;
  phone: string;
  email: string;
  postcode: string;
  responsiblePerson: string;
  basedOn: string;
  currentAccount: string;
  bankName: string;
  bankBin: string;
  bankAddress: string;
  bankPostcode: string;
};

const EMPTY_FORM: LegalFormState = {
  organizationName: '',
  unp: '',
  address: '',
  phone: '',
  email: '',
  postcode: '',
  responsiblePerson: '',
  basedOn: '',
  currentAccount: '',
  bankName: '',
  bankBin: '',
  bankAddress: '',
  bankPostcode: '',
};

const LEGAL_FIELDS: Array<{
  key: keyof Omit<LegalFormState, 'phone'>;
  label: string;
  type?: 'email' | 'text';
}> = [
  { key: 'organizationName', label: 'Организация' },
  { key: 'unp', label: 'УНП' },
  { key: 'address', label: 'Адрес' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'postcode', label: 'Индекс' },
  { key: 'responsiblePerson', label: 'Ответственное лицо' },
  { key: 'basedOn', label: 'На основании' },
  { key: 'currentAccount', label: 'Расчётный счёт' },
  { key: 'bankName', label: 'Банк' },
  { key: 'bankBin', label: 'БИК' },
  { key: 'bankAddress', label: 'Адрес банка' },
  { key: 'bankPostcode', label: 'Индекс банка' },
];

function formFromLegal(legal: CustomerLegalData | null | undefined): LegalFormState {
  if (!legal) {
    return EMPTY_FORM;
  }

  return {
    organizationName: legal.organizationName ?? '',
    unp: legal.unp ?? '',
    address: legal.address ?? '',
    phone: legal.phone ? sanitizePhoneDigits(legal.phone) : '',
    email: legal.email ?? '',
    postcode: legal.postcode ?? '',
    responsiblePerson: legal.responsiblePerson ?? '',
    basedOn: legal.basedOn ?? '',
    currentAccount: legal.currentAccount ?? '',
    bankName: legal.bankName ?? '',
    bankBin: legal.bankBin ?? '',
    bankAddress: legal.bankAddress ?? '',
    bankPostcode: legal.bankPostcode ?? '',
  };
}

function toInput(form: LegalFormState): CustomerLegalDataInput {
  const body: CustomerLegalDataInput = {};

  for (const field of LEGAL_FIELDS) {
    const value = form[field.key].trim();
    if (value.length > 0) {
      body[field.key] = value;
    }
  }

  if (form.phone.length > 0 && isByPhoneComplete(form.phone)) {
    body.phone = toApiPhone(form.phone);
  }

  return body;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
    if (Array.isArray(message) && message.length > 0) {
      return String(message[0]);
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

type LegalDataSectionProps = {
  legal: CustomerLegalData | null | undefined;
};

export function LegalDataSection({ legal }: LegalDataSectionProps) {
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(!legal);
  const [form, setForm] = useState<LegalFormState>(() => formFromLegal(legal));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(formFromLegal(legal));
    setIsEditing(!legal);
    setError(null);
  }, [legal]);

  const phoneDisplay =
    form.phone.length > 0 ? formatByPhone(form.phone).replace('+375 ', '') : '';

  const onSave = async () => {
    setError(null);
    setIsSaving(true);
    const body = toInput(form);

    try {
      if (legal) {
        await updateLegalDataRequest(body);
      } else {
        await createLegalDataRequest(body);
      }
      await dispatch(fetchProfile()).unwrap();
      setIsEditing(false);
    } catch (saveError: unknown) {
      setError(getErrorMessage(saveError, 'Не удалось сохранить юридические данные'));
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditing && legal) {
    return (
      <div className="space-y-4">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow
            label="Организация"
            missingNote="нет"
            value={legal.organizationName}
          />
          <InfoRow label="УНП" missingNote="нет" value={legal.unp} />
          <InfoRow label="Адрес" missingNote="нет" value={legal.address} />
          <InfoRow
            label="Телефон"
            missingNote="нет"
            value={legal.phone ? formatPhone(legal.phone) : null}
          />
          <InfoRow label="Email" missingNote="нет" value={legal.email} />
          <InfoRow label="Индекс" missingNote="нет" value={legal.postcode} />
          <InfoRow
            label="Ответственное лицо"
            missingNote="нет"
            value={legal.responsiblePerson}
          />
          <InfoRow label="На основании" missingNote="нет" value={legal.basedOn} />
          <InfoRow
            label="Расчётный счёт"
            missingNote="нет"
            value={legal.currentAccount}
          />
          <InfoRow label="Банк" missingNote="нет" value={legal.bankName} />
          <InfoRow label="БИК" missingNote="нет" value={legal.bankBin} />
          <InfoRow label="Адрес банка" missingNote="нет" value={legal.bankAddress} />
          <InfoRow
            label="Индекс банка"
            missingNote="нет"
            value={legal.bankPostcode}
          />
        </dl>

        <Button onClick={() => setIsEditing(true)} variant="secondary">
          Редактировать
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!legal ? (
        <p className="text-sm text-gray-500">
          Юридические данные ещё не заполнены. Добавьте информацию организации.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {LEGAL_FIELDS.map((field) => (
          <FormField key={field.key} label={field.label}>
            {({ id }) => (
              <Input
                id={id}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, [field.key]: event.target.value }))
                }
                type={field.type ?? 'text'}
                value={form[field.key]}
              />
            )}
          </FormField>
        ))}

        <FormField className="sm:col-span-2" label="Телефон">
          {({ id }) => (
            <PhoneInput
              id={id}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  phone: resolvePhoneDigitsInput(prev.phone, `+375 ${event.target.value}`),
                }))
              }
              placeholder="(xx) xxx-xx-xx"
              value={phoneDisplay}
            />
          )}
        </FormField>
      </div>

      {error ? <p className="text-sm text-error">{error}</p> : null}

      <div className="flex flex-wrap gap-2">
        <Button disabled={isSaving} onClick={() => void onSave()}>
          {isSaving ? 'Сохранение...' : 'Сохранить'}
        </Button>
        {legal ? (
          <Button
            disabled={isSaving}
            onClick={() => {
              setForm(formFromLegal(legal));
              setIsEditing(false);
              setError(null);
            }}
            variant="secondary"
          >
            Отмена
          </Button>
        ) : null}
      </div>
    </div>
  );
}
