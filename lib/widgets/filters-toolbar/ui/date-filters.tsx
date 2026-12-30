'use client';

import { useState } from 'react';
import { Calendar, ChevronDown, SlidersHorizontal } from 'lucide-react';

import { DateRangeFields, Dropdown, FilterButton, IconButton } from '@/lib/shared/ui';

import {
  applyDatePreset,
  DATE_FILTER_BY_LABELS,
  type DateFilterBy,
  type ToolbarFilters,
  formatDateRangeLabel,
} from '../lib/filters';

const DATE_PRESETS = [
  { id: 'today' as const, label: 'Сегодня' },
  { id: 'yesterday' as const, label: 'Вчера' },
  { id: 'all' as const, label: 'Все даты' },
];

const DATE_FILTER_OPTIONS: DateFilterBy[] = [
  'completed',
  'pickup',
  'deliver',
  'created',
];

const presetButtonClassName =
  'rounded-control border border-gray-200 px-2 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-50';

const dropdownItemClassName =
  'flex w-full items-center px-3 py-2 text-left text-xs text-gray-700 transition hover:bg-gray-50';

type DateFiltersProps = {
  filters: ToolbarFilters;
  layout?: 'dropdown' | 'inline';
  onFiltersChange: (filters: ToolbarFilters) => void;
  showDateFilterBy?: boolean;
  showPresets?: boolean;
};

function DatePresetsAndRange({
  filters,
  onUpdate,
  showPresets = true,
}: {
  filters: ToolbarFilters;
  onUpdate: (patch: Partial<ToolbarFilters>) => void;
  showPresets?: boolean;
}) {
  return (
    <div className="space-y-3">
      {showPresets ? (
        <div className="grid grid-cols-3 gap-1.5">
          {DATE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              className={presetButtonClassName}
              onClick={() => {
                onUpdate(applyDatePreset(preset.id));
              }}
              type="button"
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}

      <DateRangeFields
        from={filters.dateFrom ?? ''}
        to={filters.dateTo ?? ''}
        onFromChange={(value) => {
          onUpdate({ dateFrom: value || null });
        }}
        onToChange={(value) => {
          onUpdate({ dateTo: value || null });
        }}
      />
    </div>
  );
}

export function DateFilters({
  filters,
  layout = 'dropdown',
  onFiltersChange,
  showDateFilterBy = true,
  showPresets = true,
}: DateFiltersProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const updateFilters = (patch: Partial<ToolbarFilters>) => {
    onFiltersChange({ ...filters, ...patch });
  };

  const hasCustomDateFilter = filters.dateFilterBy !== 'completed';
  const hasDateRange = Boolean(filters.dateFrom || filters.dateTo);

  if (layout === 'inline') {
    return (
      <div className="space-y-3">
        <div>
          {showPresets ? (
            <p className="mb-1.5 text-xs font-bold tracking-wide text-gray-400 uppercase">Период</p>
          ) : null}
          <DatePresetsAndRange
            filters={filters}
            onUpdate={updateFilters}
            showPresets={showPresets}
          />
        </div>

        {showDateFilterBy ? (
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold tracking-wide text-gray-400 uppercase">
              Фильтр по дате
            </span>
            <select
              className="h-control w-full rounded-control border border-gray-200 bg-background px-3 text-base text-gray-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 md:h-control-sm md:text-xs"
              onChange={(event) => {
                updateFilters({
                  dateFilterBy: event.target.value as DateFilterBy,
                });
              }}
              value={filters.dateFilterBy}
            >
              {DATE_FILTER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {DATE_FILTER_BY_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <Dropdown
        open={isCalendarOpen}
        onClose={() => {
          setIsCalendarOpen(false);
        }}
        panelClassName="min-w-[280px]"
        trigger={
          <FilterButton
            active={hasDateRange}
            aria-expanded={isCalendarOpen}
            onClick={() => {
              setIsCalendarOpen((value) => !value);
              setIsFiltersOpen(false);
            }}
          >
            <Calendar className="size-3.5 text-current" />
            {formatDateRangeLabel(filters.dateFrom, filters.dateTo)}
            <ChevronDown className="size-3.5 text-gray-400" />
          </FilterButton>
        }
      >
        <div className="p-3">
          <DatePresetsAndRange filters={filters} onUpdate={updateFilters} />
        </div>
      </Dropdown>

      {showDateFilterBy ? (
        <Dropdown
          open={isFiltersOpen}
          onClose={() => {
            setIsFiltersOpen(false);
          }}
          panelClassName="min-w-[200px]"
          trigger={
            <IconButton
              aria-label="Фильтры"
              className={
                hasCustomDateFilter
                  ? 'border-primary/20 bg-primary-tint text-primary'
                  : undefined
              }
              onClick={() => {
                setIsFiltersOpen((value) => !value);
                setIsCalendarOpen(false);
              }}
            >
              <SlidersHorizontal className="size-4" />
            </IconButton>
          }
        >
          <p className="px-3 py-2 text-xs font-bold tracking-wide text-gray-400 uppercase">
            Фильтр по дате
          </p>
          {DATE_FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              className={`${dropdownItemClassName} ${
                filters.dateFilterBy === option
                  ? 'bg-primary-tint font-bold text-primary'
                  : ''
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
        </Dropdown>
      ) : null}
    </>
  );
}
