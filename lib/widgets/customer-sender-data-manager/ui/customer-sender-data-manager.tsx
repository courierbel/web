'use client';

import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { MapPin, Plus, Star, Trash2 } from 'lucide-react';

import {
  createSenderDataRequest,
  deleteSenderDataRequest,
  listSenderDataRequest,
  updateSenderDataRequest,
  type CustomerSenderData,
  type CustomerSenderDataInput,
} from '@/lib/entity/user';
import {
  formatByPhone,
  isByPhoneComplete,
  resolvePhoneDigitsInput,
  sanitizePhoneDigits,
  toApiPhone,
} from '@/lib/shared/lib/phone';
import { AddressField, type AddressSelection } from '@/lib/shared/ui/address-field';
import { Badge } from '@/lib/shared/ui/badge';
import { Button } from '@/lib/shared/ui/button';
import { FormField, Input, PhoneInput } from '@/lib/shared/ui/input';
import { ConfirmModal, Modal } from '@/lib/shared/ui/modal';
import { PageState } from '@/lib/shared/ui/state';

type EditorMode =
  | { kind: 'closed' }
  | { kind: 'create' }
  | { kind: 'edit'; item: CustomerSenderData };

type FormState = {
  displayName: string;
  phone: string;
  address: AddressSelection | null;
  entrance: string;
  floor: string;
  flat: string;
  isDefault: boolean;
};

const EMPTY_FORM: FormState = {
  displayName: '',
  phone: '',
  address: null,
  entrance: '',
  floor: '',
  flat: '',
  isDefault: false,
};

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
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

function formFromItem(item: CustomerSenderData): FormState {
  return {
    displayName: item.displayName ?? '',
    phone: item.phone ? sanitizePhoneDigits(item.phone) : '',
    address:
      item.address && item.latitude != null && item.longitude != null
        ? {
            address: item.address,
            coordinates: {
              latitude: item.latitude,
              longitude: item.longitude,
            },
          }
        : null,
    entrance: item.entrance ?? '',
    floor: item.floor ?? '',
    flat: item.flat ?? '',
    isDefault: item.isDefault,
  };
}

function toInput(form: FormState): CustomerSenderDataInput {
  const phoneValue =
    form.phone.length > 0 && isByPhoneComplete(form.phone)
      ? toApiPhone(form.phone)
      : emptyToNull(form.phone);

  return {
    displayName: emptyToNull(form.displayName),
    phone: phoneValue,
    address: form.address?.address ?? null,
    latitude: form.address?.coordinates.latitude ?? null,
    longitude: form.address?.coordinates.longitude ?? null,
    entrance: emptyToNull(form.entrance),
    floor: emptyToNull(form.floor),
    flat: emptyToNull(form.flat),
    isDefault: form.isDefault,
  };
}

function cardTitle(item: CustomerSenderData): string {
  return item.displayName?.trim() || item.address?.trim() || `Адрес #${item.id}`;
}

export function CustomerSenderDataManager() {
  const [items, setItems] = useState<CustomerSenderData[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>(
    'idle',
  );
  const [error, setError] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorMode>({ kind: 'closed' });
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerSenderData | null>(null);

  const loadList = useCallback(async () => {
    setStatus('loading');
    setError(null);

    try {
      const nextItems = await listSenderDataRequest();
      setItems(nextItems);
      setStatus('succeeded');
    } catch (loadError: unknown) {
      setItems([]);
      setStatus('failed');
      setError(
        getErrorMessage(loadError, 'Не удалось загрузить адреса отправителя'),
      );
    }
  }, []);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (editor.kind === 'create') {
      setForm(EMPTY_FORM);
      setFormError(null);
      return;
    }

    if (editor.kind === 'edit') {
      setForm(formFromItem(editor.item));
      setFormError(null);
    }
  }, [editor]);

  const openCreate = () => setEditor({ kind: 'create' });
  const openEdit = (item: CustomerSenderData) => setEditor({ kind: 'edit', item });
  const closeEditor = () => {
    if (!isSaving) {
      setEditor({ kind: 'closed' });
    }
  };

  const onSave = async () => {
    setFormError(null);
    setIsSaving(true);
    const body = toInput(form);

    try {
      if (editor.kind === 'edit') {
        await updateSenderDataRequest(editor.item.id, body);
      } else {
        await createSenderDataRequest(body);
      }
      setEditor({ kind: 'closed' });
      await loadList();
    } catch (saveError: unknown) {
      setFormError(
        getErrorMessage(saveError, 'Не удалось сохранить адрес отправителя'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const onSetDefault = async (item: CustomerSenderData) => {
    if (item.isDefault) {
      return;
    }

    setActionError(null);
    setBusyId(item.id);
    try {
      await updateSenderDataRequest(item.id, { isDefault: true });
      await loadList();
    } catch (updateError: unknown) {
      setActionError(
        getErrorMessage(updateError, 'Не удалось назначить адрес по умолчанию'),
      );
    } finally {
      setBusyId(null);
    }
  };

  const onConfirmDelete = async () => {
    const item = deleteTarget;
    if (!item) {
      return;
    }

    setActionError(null);
    setBusyId(item.id);
    try {
      await deleteSenderDataRequest(item.id);
      setDeleteTarget(null);
      await loadList();
    } catch (deleteError: unknown) {
      setDeleteTarget(null);
      setActionError(getErrorMessage(deleteError, 'Не удалось удалить адрес'));
    } finally {
      setBusyId(null);
    }
  };

  const phoneDisplay =
    form.phone.length > 0 ? formatByPhone(form.phone).replace('+375 ', '') : '';

  if (status === 'loading' || status === 'idle') {
    return <p className="text-sm text-gray-500">Загрузка адресов...</p>;
  }

  if (status === 'failed') {
    return (
      <PageState className="py-6" onRetry={() => void loadList()} tone="error">
        {error}
      </PageState>
    );
  }

  const deleteLabel =
    deleteTarget?.displayName || deleteTarget?.address || 'Сохранённый адрес отправителя';

  return (
    <div className="space-y-4">
      {actionError ? (
        <p className="text-sm text-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center">
          <p className="text-base font-bold text-gray-900">Пока нет адресов</p>
          <p className="mt-1 text-sm text-gray-500">
            Сохраните адреса отправителя, чтобы быстрее создавать доставки
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const title = cardTitle(item);
            const phone = item.phone ? formatByPhone(item.phone) : null;
            const isBusy = busyId === item.id;

            return (
              <li key={item.id}>
                <div className="rounded-card border border-border bg-background p-4 shadow-card">
                  <button
                    className="flex w-full items-start gap-3 text-left"
                    onClick={() => openEdit(item)}
                    type="button"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
                      <MapPin className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <p className="min-w-0 truncate text-sm font-bold text-gray-900">
                          {title}
                        </p>
                        {item.isDefault ? <Badge tone="primary">По умолчанию</Badge> : null}
                      </div>
                      {item.displayName && item.address ? (
                        <p className="mt-1 text-sm break-words text-gray-500">{item.address}</p>
                      ) : null}
                      {phone ? (
                        <p className="mt-1 text-sm text-gray-500">{phone}</p>
                      ) : null}
                    </div>
                  </button>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {!item.isDefault ? (
                      <Button
                        disabled={isBusy}
                        onClick={() => void onSetDefault(item)}
                        size="sm"
                        variant="secondary"
                      >
                        <Star className="size-3.5" />
                        Сделать основным
                      </Button>
                    ) : null}
                    <Button
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(item)}
                      size="sm"
                      variant="danger"
                    >
                      <Trash2 className="size-3.5" />
                      Удалить
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Button onClick={openCreate}>
        <Plus className="size-4" />
        Добавить адрес
      </Button>

      <Modal
        footer={
          <>
            <Button disabled={isSaving} onClick={closeEditor} size="sm" variant="secondary">
              Отмена
            </Button>
            <Button disabled={isSaving} onClick={() => void onSave()} size="sm">
              {isSaving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </>
        }
        mobile="sheet"
        onClose={closeEditor}
        open={editor.kind !== 'closed'}
        size="lg"
        title={editor.kind === 'edit' ? 'Редактировать адрес' : 'Новый адрес'}
      >
        <div className="space-y-4">
          <FormField label="Название (необязательно)">
            {({ id }) => (
              <Input
                id={id}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, displayName: event.target.value }))
                }
                placeholder="Офис, склад…"
                type="text"
                value={form.displayName}
              />
            )}
          </FormField>

          <AddressField
            label="Адрес"
            onChange={(address) => setForm((prev) => ({ ...prev, address }))}
            placeholder="Улица и номер дома"
            value={form.address}
          />

          <FormField label="Телефон (необязательно)">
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

          <div className="grid grid-cols-3 gap-3">
            <FormField label="Подъезд">
              {({ id }) => (
                <Input
                  id={id}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, entrance: event.target.value }))
                  }
                  placeholder="—"
                  value={form.entrance}
                />
              )}
            </FormField>
            <FormField label="Этаж">
              {({ id }) => (
                <Input
                  id={id}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, floor: event.target.value }))
                  }
                  placeholder="—"
                  value={form.floor}
                />
              )}
            </FormField>
            <FormField label="Кв.">
              {({ id }) => (
                <Input
                  id={id}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, flat: event.target.value }))
                  }
                  placeholder="—"
                  value={form.flat}
                />
              )}
            </FormField>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-control border border-gray-200 bg-gray-50 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900">По умолчанию</p>
              <p className="text-xs text-gray-500">
                Подставлять этот адрес при создании доставки
              </p>
            </div>
            <input
              checked={form.isDefault}
              className="size-4 shrink-0 accent-primary"
              onChange={(event) =>
                setForm((prev) => ({ ...prev, isDefault: event.target.checked }))
              }
              type="checkbox"
            />
          </label>

          {formError ? <p className="text-sm text-error">{formError}</p> : null}
        </div>
      </Modal>

      <ConfirmModal
        confirmLabel="Удалить"
        danger
        description={deleteLabel}
        loading={busyId != null && deleteTarget != null && busyId === deleteTarget.id}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void onConfirmDelete()}
        open={deleteTarget != null}
        title="Удалить адрес?"
      />
    </div>
  );
}
