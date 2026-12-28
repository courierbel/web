'use client';

import { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

import { DateRangeFields, Dropdown, FilterButton } from '@/lib/shared/ui';

import {
  applyDatePreset,
  formatDateRangeLabel,
  type TransactionsToolbarFilters,
} from '../lib/transactions-filters';

const DATE_PRESETS = [
  { id: 'today' as const, label: 'Сегодня' },
  { id: 'yesterday' as const, label: 'Вчера' },
  { id: 'all' as const, label: 'Все даты' },
];

const presetButtonClassName =
  'rounded-control border border-gray-200 px-2 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-50';

type TransactionsDateFiltersProps = {
  filters: TransactionsToolbarFilters;
  layout?: 'dropdown' | 'inline';
  onFiltersChange: (filters: TransactionsToolbarFilters) => void;
};

function DatePresetsAndRange({
  filters,
  onUpdate,
}: {
  filters: TransactionsToolbarFilters;
  onUpdate: (patch: Partial<TransactionsToolbarFilters>) => void;
}) {
  return (
    <div className="space-y-3">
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

export function TransactionsDateFilters({
  filters,
  layout = 'dropdown',
  onFiltersChange,
}: TransactionsDateFiltersProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const updateFilters = (patch: Partial<TransactionsToolbarFilters>) => {
    onFiltersChange({ ...filters, ...patch });
  };

  if (layout === 'inline') {
    return (
      <div>
        <p className="mb-1.5 text-xs font-bold tracking-wide text-gray-400 uppercase">Период</p>
        <DatePresetsAndRange filters={filters} onUpdate={updateFilters} />
      </div>
    );
  }

  const hasDateRange = Boolean(filters.dateFrom || filters.dateTo);

  return (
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
  );
}
