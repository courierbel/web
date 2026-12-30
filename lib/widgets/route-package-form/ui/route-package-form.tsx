'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Pencil, Plus, Shield, Shirt, Trash2 } from 'lucide-react';

import {
  formatRoutePrice,
  formatRoutePriceAmount,
  routeItemsToDraftItems,
  type DeliveryItem,
  type DraftDeliveryItem,
} from '@/lib/entity/route';
import {
  bynToKopecks,
  kopecksToBynInput,
} from '@/lib/entity/route/lib/format-arrival-window';
import { Button, IconButton } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { FormField, Input } from '@/lib/shared/ui/input';
import { StickyFooter } from '@/lib/shared/ui/layout';
import { CancelWizardButton, InfoNote } from '@/lib/widgets/route-wizard-ui';

export type RoutePackageFormProps = {
  /** Real items (placeholder entries already filtered out). */
  items: DeliveryItem[];
  /** Persists the full item list; must throw on failure. */
  onPersist: (nextItems: DraftDeliveryItem[]) => Promise<void>;
  /** Called when the primary CTA is pressed after items are saved. */
  onNext?: () => void;
  /** Primary CTA label (defaults to "Проверить доставку"). */
  nextLabel?: string;
  /** External errors from the parent (e.g. an unrelated save failure). */
  errorMessage?: string | null;
  /**
   * Controls footer presentation.
   * - `sticky` — floating `StickyFooter` (mobile-first default).
   * - `inline` — inline CTA block, suitable for an accordion section.
   */
  footerMode?: 'sticky' | 'inline';
  /** Shows the "Отменить" button alongside the CTA (sticky footer only). */
  showCancel?: boolean;
};

function toPersistItems(items: DeliveryItem[]): DraftDeliveryItem[] {
  return routeItemsToDraftItems(items).map((item) => ({
    ...item,
    quantity: 1,
  }));
}

function itemsCountLabel(count: number): string {
  return `${count} предм.`;
}

export function RoutePackageForm({
  items,
  onPersist,
  onNext,
  nextLabel = 'Проверить доставку',
  errorMessage = null,
  footerMode = 'sticky',
  showCancel = true,
}: RoutePackageFormProps) {
  const [title, setTitle] = useState('');
  const [priceByn, setPriceByn] = useState('');
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriceByn, setEditPriceByn] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const totalKopecks = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items],
  );

  const cancelEdit = () => {
    setEditingItemId(null);
    setEditTitle('');
    setEditPriceByn('');
  };

  const startEdit = (item: DeliveryItem) => {
    setEditingItemId(item.id);
    setEditTitle(item.title);
    setEditPriceByn(kopecksToBynInput(item.price));
    setFormError(null);
  };

  const onAddItem = async () => {
    const trimmedTitle = title.trim();
    const kopecks = bynToKopecks(priceByn);

    if (!trimmedTitle) {
      setFormError('Укажите название');
      return;
    }
    if (kopecks == null) {
      setFormError('Укажите стоимость');
      return;
    }

    setIsLoading(true);
    setFormError(null);
    try {
      await onPersist([
        ...toPersistItems(items),
        { title: trimmedTitle, price: kopecks, quantity: 1 },
      ]);
      setTitle('');
      setPriceByn('');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось сохранить товар');
    } finally {
      setIsLoading(false);
    }
  };

  const onSaveEdit = async () => {
    if (editingItemId == null) {
      return;
    }

    const trimmedTitle = editTitle.trim();
    const kopecks = bynToKopecks(editPriceByn);

    if (!trimmedTitle) {
      setFormError('Укажите название');
      return;
    }
    if (kopecks == null) {
      setFormError('Укажите стоимость');
      return;
    }

    setIsLoading(true);
    setFormError(null);
    try {
      await onPersist(
        items.map((item) =>
          item.id === editingItemId
            ? { title: trimmedTitle, price: kopecks, quantity: 1 }
            : { title: item.title, price: item.price, quantity: 1 },
        ),
      );
      cancelEdit();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось сохранить товар');
    } finally {
      setIsLoading(false);
    }
  };

  const onRemoveItem = async (itemId: number) => {
    const remaining = items.filter((item) => item.id !== itemId);
    setIsLoading(true);
    setFormError(null);
    try {
      await onPersist(
        remaining.length > 0
          ? toPersistItems(remaining)
          : [{ title: 'Посылка', price: 0, quantity: 1 }],
      );
      if (editingItemId === itemId) {
        cancelEdit();
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Не удалось удалить товар');
    } finally {
      setIsLoading(false);
    }
  };

  const canGoNext = items.length > 0 && !isLoading;
  const message = formError ?? errorMessage;

  const primaryCta = onNext ? (
    <Button size="lg" disabled={!canGoNext} onClick={onNext}>
      {nextLabel}
      <ArrowRight className="size-4" />
    </Button>
  ) : null;

  return (
    <div className="flex flex-1 flex-col gap-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionTitle>Предметы в посылке</SectionTitle>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-2xs font-bold text-gray-600">
            {itemsCountLabel(items.length)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-gray-500">Пока нет предметов — добавьте первый ниже</p>
        ) : (
          <ul className="space-y-2">
            {items.map((item) =>
              editingItemId === item.id ? (
                <li
                  key={item.id}
                  className="space-y-3 rounded-card border-2 border-primary/20 bg-background p-4"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-control bg-primary text-white">
                      <Pencil className="size-4" />
                    </div>
                    <SectionTitle as="p">Редактирование</SectionTitle>
                  </div>

                  <FormField label="Название">
                    {({ id }) => (
                      <Input
                        id={id}
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField label="Объявленная ценность">
                    {({ id }) => (
                      <div className="relative">
                        <Input
                          id={id}
                          className="pr-14"
                          inputMode="decimal"
                          value={editPriceByn}
                          onChange={(event) => setEditPriceByn(event.target.value)}
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-gray-400">
                          BYN
                        </span>
                      </div>
                    )}
                  </FormField>

                  <div className="grid grid-cols-2 gap-2">
                    <Button disabled={isLoading} onClick={() => void onSaveEdit()}>
                      Сохранить
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={isLoading}
                      onClick={cancelEdit}
                    >
                      Отмена
                    </Button>
                  </div>
                </li>
              ) : (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-card border border-gray-200 bg-background p-3"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
                    <Shirt className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-gray-900">{item.title}</div>
                    <div className="text-sm text-gray-500">
                      {formatRoutePriceAmount(item.price)} BYN
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <IconButton
                      disabled={isLoading}
                      aria-label="Редактировать"
                      onClick={() => startEdit(item)}
                    >
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton
                      disabled={isLoading}
                      aria-label="Удалить"
                      className="text-error hover:bg-error-tint hover:text-error"
                      onClick={() => void onRemoveItem(item.id)}
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </section>

      <section className="space-y-3 rounded-card border border-gray-200 bg-background p-4">
        <FormField label="Что в посылке?" required>
          {({ id }) => (
            <Input
              id={id}
              placeholder="Напр. Документы"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          )}
        </FormField>

        <FormField label="Объявленная ценность" required>
          {({ id }) => (
            <div className="relative">
              <Input
                id={id}
                className="pr-14"
                placeholder="0.00"
                inputMode="decimal"
                value={priceByn}
                onChange={(event) => setPriceByn(event.target.value)}
              />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-gray-400">
                BYN
              </span>
            </div>
          )}
        </FormField>

        <InfoNote>
          Ценность нужна для страховки. Укажите рыночную стоимость каждого предмета. <br/><b>После заполнения, нажмите "Добавить в посылку".</b>
        </InfoNote>

        <Button
          variant="secondary"
          className="w-full"
          disabled={!title.trim() || !priceByn.trim() || isLoading}
          onClick={() => void onAddItem()}
        >
          <Plus className="size-4" />
          Добавить в посылку
        </Button>
      </section>

      <section className="flex items-center justify-between gap-3 rounded-card border border-gray-200 bg-background p-4">
        <div>
          <SectionTitle as="p" variant="eyebrow">
            Итоговая ценность
          </SectionTitle>
          <div className="text-3xl font-bold text-gray-900">
            {formatRoutePrice(totalKopecks)}
          </div>
        </div>
        <div className="flex size-12 items-center justify-center rounded-card bg-primary-tint text-primary">
          <Shield className="size-5" />
        </div>
      </section>

      {footerMode === 'sticky' ? (
        <StickyFooter note="Данные сохраняются при продолжении">
          {message ? (
            <p className="text-center text-sm text-error" role="alert">
              {message}
            </p>
          ) : null}
          {primaryCta}
          {showCancel ? <CancelWizardButton disabled={isLoading} /> : null}
        </StickyFooter>
      ) : (
        <div className="flex flex-col gap-2">
          {message ? (
            <p className="text-sm text-error" role="alert">
              {message}
            </p>
          ) : null}
          {primaryCta}
        </div>
      )}
    </div>
  );
}
