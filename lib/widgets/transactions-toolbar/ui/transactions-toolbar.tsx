'use client';

import { useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';

import { FilterButton, PageToolbar, SearchInput } from '@/lib/shared/ui';

import type { TransactionsToolbarFilters } from '../lib/transactions-filters';

type TransactionsToolbarProps = {
  backHref?: string;
  filters: TransactionsToolbarFilters;
  filtersControls?: ReactNode;
  mobileFilterPanel?: ReactNode;
  onFiltersChange: (filters: TransactionsToolbarFilters) => void;
  total?: number;
};

function hasActiveFilters(filters: TransactionsToolbarFilters) {
  return Boolean(filters.dateFrom || filters.dateTo || filters.userId);
}

export function TransactionsToolbar({
  backHref,
  filters,
  filtersControls,
  mobileFilterPanel,
  onFiltersChange,
  total,
}: TransactionsToolbarProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const filtersActive = hasActiveFilters(filters);

  return (
    <PageToolbar
      backHref={backHref}
      title="Транзакции"
      total={total}
      search={
        <>
          <div className="hidden items-center gap-2 md:contents">{filtersControls}</div>
          <SearchInput
            containerClassName="hidden min-w-0 flex-1 md:block"
            onChange={(event) => {
              onFiltersChange({ ...filters, search: event.target.value });
            }}
            placeholder="Поиск по описанию, #id..."
            value={filters.search}
          />
        </>
      }
      mobileFilters={
        <>
          <div className="flex items-center gap-2">
            <FilterButton
              active={isFiltersOpen || filtersActive}
              aria-expanded={isFiltersOpen}
              className="size-10 shrink-0 justify-center px-0"
              onClick={() => {
                setIsFiltersOpen((value) => !value);
              }}
            >
              <span className="sr-only">Фильтры</span>
              <SlidersHorizontal className="size-4" strokeWidth={2.25} />
            </FilterButton>

            <SearchInput
              containerClassName="min-w-0 flex-1"
              onChange={(event) => {
                onFiltersChange({ ...filters, search: event.target.value });
              }}
              placeholder="Поиск по описанию, #id..."
              value={filters.search}
            />
          </div>

          {isFiltersOpen ? (
            <div className="mt-3 space-y-3 border-t border-gray-100 pt-3">{mobileFilterPanel}</div>
          ) : null}
        </>
      }
    />
  );
}
