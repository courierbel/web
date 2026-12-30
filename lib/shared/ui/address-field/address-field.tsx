'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { FormField, Input } from '@/lib/shared/ui/input';

import { resolveAddressSuggest, suggestAddress } from './suggest-address';
import type { AddressSelection, AddressSuggest } from './types';

const SUGGEST_DEBOUNCE_MS = 300;

export type AddressFieldProps = {
  value?: AddressSelection | null;
  onChange?: (value: AddressSelection) => void;
  placeholder?: string;
  label?: string;
  hideLabel?: boolean;
  error?: string | null;
  className?: string;
};

export function AddressField({
  value,
  onChange,
  placeholder = 'Введите адрес',
  label = 'Адрес',
  hideLabel = false,
  error,
  className,
}: AddressFieldProps) {
  const listboxId = useId();
  const suggestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestRequestIdRef = useRef(0);
  const onChangeRef = useRef(onChange);
  const selectedAddressRef = useRef<string | undefined>(value?.address);

  const [query, setQuery] = useState(value?.address ?? '');
  const [suggests, setSuggests] = useState<AddressSuggest[]>([]);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const [hasSuggestResponse, setHasSuggestResponse] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<string | undefined>(value?.address);
  const [selectedCoordinates, setSelectedCoordinates] = useState(value?.coordinates);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    selectedAddressRef.current = selectedAddress;
  }, [selectedAddress]);

  useEffect(() => {
    if (!value) {
      return;
    }

    if (
      value.address === selectedAddress &&
      value.coordinates?.latitude === selectedCoordinates?.latitude &&
      value.coordinates?.longitude === selectedCoordinates?.longitude
    ) {
      return;
    }

    selectedAddressRef.current = value.address;
    setSelectedAddress(value.address);
    setSelectedCoordinates(value.coordinates);
    setQuery(value.address);
    setSuggests([]);
    setSuggestError(null);
    setHasSuggestResponse(false);
  }, [value, selectedAddress, selectedCoordinates]);

  useEffect(() => {
    return () => {
      if (suggestTimerRef.current) {
        clearTimeout(suggestTimerRef.current);
      }
    };
  }, []);

  const applySelection = (next: AddressSelection) => {
    selectedAddressRef.current = next.address;
    setSelectedAddress(next.address);
    setSelectedCoordinates(next.coordinates);
    setSuggests([]);
    setIsSuggestLoading(false);
    setSuggestError(null);
    setHasSuggestResponse(false);
    setQuery(next.address);
    onChangeRef.current?.(next);
  };

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setSuggestError(null);

    if (suggestTimerRef.current) {
      clearTimeout(suggestTimerRef.current);
    }

    const requestId = suggestRequestIdRef.current + 1;
    suggestRequestIdRef.current = requestId;

    if (!text.trim()) {
      setSuggests([]);
      setIsSuggestLoading(false);
      setHasSuggestResponse(false);
      return;
    }

    setIsSuggestLoading(true);
    setHasSuggestResponse(false);
    suggestTimerRef.current = setTimeout(async () => {
      try {
        const results = await suggestAddress(text);
        if (requestId !== suggestRequestIdRef.current) {
          return;
        }
        setSuggests(results);
        setHasSuggestResponse(true);
      } catch {
        if (requestId !== suggestRequestIdRef.current) {
          return;
        }
        setSuggests([]);
        setHasSuggestResponse(true);
        setSuggestError('Не удалось загрузить подсказки');
      } finally {
        if (requestId === suggestRequestIdRef.current) {
          setIsSuggestLoading(false);
        }
      }
    }, SUGGEST_DEBOUNCE_MS);
  };

  const handleSuggestSelect = async (item: AddressSuggest) => {
    if (item.center) {
      applySelection({
        address: item.searchText,
        coordinates: item.center,
      });
      return;
    }

    const requestId = suggestRequestIdRef.current + 1;
    suggestRequestIdRef.current = requestId;
    setIsSuggestLoading(true);
    setSuggestError(null);

    try {
      const resolved = await resolveAddressSuggest(item);
      if (requestId !== suggestRequestIdRef.current) {
        return;
      }
      if (!resolved) {
        setSuggestError('Не удалось определить точку. Уточните адрес.');
        return;
      }
      applySelection(resolved);
    } catch {
      if (requestId !== suggestRequestIdRef.current) {
        return;
      }
      setSuggestError('Не удалось определить точку. Уточните адрес.');
    } finally {
      if (requestId === suggestRequestIdRef.current) {
        setIsSuggestLoading(false);
      }
    }
  };

  const showOverlay =
    isSuggestLoading || suggests.length > 0 || hasSuggestResponse || Boolean(suggestError);

  return (
    <div className={cn('relative', showOverlay ? 'z-dropdown' : 'z-0', className)}>
      <FormField label={label} hideLabel={hideLabel} error={error}>
        {({ id, describedBy }) => (
          <div className="relative">
            <Input
              id={id}
              type="text"
              role="combobox"
              aria-expanded={showOverlay}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-describedby={describedBy}
              invalid={Boolean(error)}
              placeholder={placeholder}
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              autoComplete="off"
            />

            {showOverlay ? (
              <div
                id={listboxId}
                role="listbox"
                aria-label="Подсказки адресов"
                className="absolute top-full right-0 left-0 z-dropdown mt-1 overflow-hidden rounded-control border border-gray-200 bg-background shadow-raised"
              >
                {isSuggestLoading ? (
                  <div className="px-3 py-3 text-sm text-gray-500">Ищем адреса…</div>
                ) : suggestError ? (
                  <div className="px-3 py-3 text-sm text-gray-500">{suggestError}</div>
                ) : suggests.length === 0 ? (
                  <div className="px-3 py-3 text-sm text-gray-500">Адреса не найдены</div>
                ) : (
                  suggests.map((item) => (
                    <button
                      key={item.uri ?? item.searchText}
                      type="button"
                      role="option"
                      aria-selected={false}
                      className="block w-full border-b border-gray-100 px-3 py-2.5 text-left last:border-b-0 hover:bg-gray-50"
                      onClick={() => {
                        void handleSuggestSelect(item);
                      }}
                    >
                      <div className="text-sm text-gray-900">{item.title}</div>
                      {item.subtitle ? (
                        <div className="text-xs text-gray-500">{item.subtitle}</div>
                      ) : null}
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>
        )}
      </FormField>
    </div>
  );
}
