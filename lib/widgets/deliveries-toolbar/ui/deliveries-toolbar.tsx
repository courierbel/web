'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  LayoutGrid,
  Plus,
  Search,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';

import {
  applyDatePreset,
  DATE_FILTER_BY_LABELS,
  type DeliveriesDateFilterBy,
  type DeliveriesToolbarFilters,
  formatDateRangeLabel,
} from '../lib/deliveries-filters';
import type { DeliveriesViewMode } from '../lib/deliveries-view-mode';

const iconButtonClassName =
  'flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700';

const calendarButtonClassName =
  'inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50';

const dropdownClassName =
  'absolute top-[calc(100%+4px)] left-0 z-20 min-w-[280px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg';

const dropdownItemClassName =
  'flex w-full items-center px-3 py-2 text-left text-xs text-gray-700 transition hover:bg-gray-50';

const dropdownItemActiveClassName = 'bg-blue-50 font-medium text-blue-700';

const dateInputClassName =
  'h-8 w-full rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20';

type DeliveriesToolbarProps = {
  filters: DeliveriesToolbarFilters;
  onFiltersChange: (filters: DeliveriesToolbarFilters) => void;
  onViewModeChange: (viewMode: DeliveriesViewMode) => void;
  viewMode: DeliveriesViewMode;
};

const DATE_PRESETS = [
  { id: 'today' as const, label: 'Сегодня' },
  { id: 'yesterday' as const, label: 'Вчера' },
  { id: 'all' as const, label: 'Все даты' },
];
const DATE_FILTER_OPTIONS: DeliveriesDateFilterBy[] = ['pickup', 'deliver', 'created'];

function useCloseOnOutsideClick(isOpen: boolean, onClose: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isOpen, onClose]);

  return containerRef;
}

export function DeliveriesToolbar({
  filters,
  onFiltersChange,
  onViewModeChange,
  viewMode,
}: DeliveriesToolbarProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const calendarRef = useCloseOnOutsideClick(isCalendarOpen, () => {
    setIsCalendarOpen(false);
  });
  const filtersRef = useCloseOnOutsideClick(isFiltersOpen, () => {
    setIsFiltersOpen(false);
  });

  const updateFilters = (patch: Partial<DeliveriesToolbarFilters>) => {
    onFiltersChange({ ...filters, ...patch });
  };

  const hasCustomDateFilter = filters.dateFilterBy !== 'created';

  return (
    <section className="border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <h1 className="mr-1 text-lg font-bold text-gray-900">Доставки</h1>

        <div ref={calendarRef} className="relative">
          <button
            className={`${calendarButtonClassName} ${
              filters.dateFrom || filters.dateTo ? 'border-blue-200 bg-blue-50 text-blue-700' : ''
            }`}
            onClick={() => {
              setIsCalendarOpen((value) => !value);
              setIsFiltersOpen(false);
            }}
            type="button"
          >
            <Calendar className="size-3.5 text-current" />
            {formatDateRangeLabel(filters.dateFrom, filters.dateTo)}
            <ChevronDown className="size-3.5 text-gray-400" />
          </button>

          {isCalendarOpen ? (
            <div className={dropdownClassName}>
              <div className="grid grid-cols-3 gap-1 border-b border-gray-100 p-2">
                {DATE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                    onClick={() => {
                      updateFilters(applyDatePreset(preset.id));
                    }}
                    type="button"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 p-3">
                <label className="block">
                  <span className="mb-1 block text-xs text-gray-500">От</span>
                  <input
                    className={dateInputClassName}
                    onChange={(event) => {
                      updateFilters({ dateFrom: event.target.value || null });
                    }}
                    type="date"
                    value={filters.dateFrom ?? ''}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs text-gray-500">До</span>
                  <input
                    className={dateInputClassName}
                    min={filters.dateFrom ?? undefined}
                    onChange={(event) => {
                      updateFilters({ dateTo: event.target.value || null });
                    }}
                    type="date"
                    value={filters.dateTo ?? ''}
                  />
                </label>
              </div>
            </div>
          ) : null}
        </div>

        <div ref={filtersRef} className="relative">
          <button
            aria-label="Фильтры"
            className={`${iconButtonClassName} ${
              hasCustomDateFilter ? 'border-blue-200 bg-blue-50 text-blue-700' : ''
            }`}
            onClick={() => {
              setIsFiltersOpen((value) => !value);
              setIsCalendarOpen(false);
            }}
            type="button"
          >
            <SlidersHorizontal className="size-4" />
          </button>

          {isFiltersOpen ? (
            <div className={dropdownClassName}>
              <p className="px-3 py-2 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Фильтр по дате
              </p>
              {DATE_FILTER_OPTIONS.map((option) => (
                <button
                  key={option}
                  className={`${dropdownItemClassName} ${
                    filters.dateFilterBy === option ? dropdownItemActiveClassName : ''
                  }`}
                  onClick={() => {
                    updateFilters({ dateFilterBy: option });
                    setIsFiltersOpen(false);
                  }}
                  type="button"
                >
                  {DATE_FILTER_BY_LABELS[option]}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-[200px] flex-1 basis-full items-center gap-2 sm:ml-auto sm:basis-auto lg:max-w-md">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
            <input
              className="h-8 w-full rounded-full border border-gray-200 bg-white pr-3 pl-9 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              onChange={(event) => {
                updateFilters({ search: event.target.value });
              }}
              placeholder="Поиск по адресу, номеру заказа.."
              type="search"
              value={filters.search}
            />
          </label>

          <button
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500"
            type="button"
          >
            <Plus className="size-3.5" />
            Новая доставка
          </button>

          <div className="flex shrink-0 items-center rounded-lg border border-gray-200 bg-white p-0.5">
            <button
              aria-label="Канбан"
              aria-pressed={viewMode === 'kanban'}
              className={`flex size-7 items-center justify-center rounded-md transition ${
                viewMode === 'kanban'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
              onClick={() => {
                onViewModeChange('kanban');
              }}
              type="button"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              aria-label="Таблица"
              aria-pressed={viewMode === 'table'}
              className={`flex size-7 items-center justify-center rounded-md transition ${
                viewMode === 'table'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
              onClick={() => {
                onViewModeChange('table');
              }}
              type="button"
            >
              <Table2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
