'use client';

import { useState, type ReactNode } from 'react';
import { LayoutGrid, SlidersHorizontal, Table2 } from 'lucide-react';

import { FilterButton, PageToolbar, SearchInput } from '@/lib/shared/ui';

import type { DeliveriesToolbarFilters } from '../lib/deliveries-filters';
import type { DeliveriesViewMode } from '../lib/deliveries-view-mode';

type DeliveriesToolbarProps = {
  actions?: ReactNode;
  filters: DeliveriesToolbarFilters;
  filtersControls?: ReactNode;
  mobileFilterPanel?: ReactNode;
  onFiltersChange: (filters: DeliveriesToolbarFilters) => void;
  onViewModeChange: (viewMode: DeliveriesViewMode) => void;
  viewMode: DeliveriesViewMode;
};

function hasActiveFilters(filters: DeliveriesToolbarFilters) {
  return Boolean(filters.dateFrom || filters.dateTo || filters.dateFilterBy !== 'created');
}

export function DeliveriesToolbar({
  actions,
  filters,
  filtersControls,
  mobileFilterPanel,
  onFiltersChange,
  onViewModeChange,
  viewMode,
}: DeliveriesToolbarProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const filtersActive = hasActiveFilters(filters);
  const showMobileFilters = Boolean(mobileFilterPanel);

  return (
    <PageToolbar
      title="Доставки"
      search={
        <>
          <div className="hidden items-center gap-2 md:contents">{filtersControls}</div>
          <SearchInput
            containerClassName="min-w-0 flex-1"
            onChange={(event) => {
              onFiltersChange({ ...filters, search: event.target.value });
            }}
            placeholder="Поиск по адресу, номеру заказа.."
            value={filters.search}
          />
          {actions}
          <div className="hidden shrink-0 items-center rounded-control border border-gray-200 bg-background p-0.5 md:flex">
            <button
              aria-label="Канбан"
              aria-pressed={viewMode === 'kanban'}
              className={`flex size-7 items-center justify-center rounded-md transition ${
                viewMode === 'kanban'
                  ? 'bg-primary-tint text-primary'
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
                  ? 'bg-primary-tint text-primary'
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
        </>
      }
      mobileFilters={
        showMobileFilters ? (
          <>
            <FilterButton
              active={isFiltersOpen || filtersActive}
              aria-expanded={isFiltersOpen}
              onClick={() => {
                setIsFiltersOpen((value) => !value);
              }}
            >
              <SlidersHorizontal className="size-4" strokeWidth={2.25} />
              Фильтры
            </FilterButton>

            {isFiltersOpen ? (
              <div className="mt-3 space-y-3 border-t border-gray-100 pt-3">
                {mobileFilterPanel}
              </div>
            ) : null}
          </>
        ) : null
      }
    />
  );
}
