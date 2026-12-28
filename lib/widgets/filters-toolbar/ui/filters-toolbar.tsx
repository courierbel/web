'use client';

import { useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';

import { FilterButton, PageToolbar, SearchInput } from '@/lib/shared/ui';

import { DEFAULT_TOOLBAR_FILTERS, type ToolbarFilters } from '../lib/filters';

type FiltersToolbarProps = {
  alwaysOpenFilters?: boolean;
  backHref?: string;
  filters: ToolbarFilters;
  filtersControls?: ReactNode;
  mobileFilterPanel?: ReactNode;
  onFiltersChange: (filters: ToolbarFilters) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;
  title: string;
  total?: number;
};

function hasActiveFilters(filters: ToolbarFilters) {
  return Boolean(
    filters.dateFrom ||
      filters.dateTo ||
      filters.dateFilterBy !== DEFAULT_TOOLBAR_FILTERS.dateFilterBy ||
      filters.customerId ||
      filters.courierId,
  );
}

export function FiltersToolbar({
  alwaysOpenFilters = false,
  backHref,
  filters,
  filtersControls,
  mobileFilterPanel,
  onFiltersChange,
  searchPlaceholder = 'Поиск по адресу, #id...',
  showSearch = true,
  title,
  total,
}: FiltersToolbarProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const filtersActive = hasActiveFilters(filters);

  return (
    <PageToolbar
      backHref={backHref}
      title={title}
      total={total}
      search={
        <>
          <div
            className={
              alwaysOpenFilters
                ? 'hidden w-[17.5rem] md:block'
                : 'hidden min-w-0 items-center gap-2 md:contents'
            }
          >
            {filtersControls}
          </div>
          {showSearch ? (
            <SearchInput
              containerClassName="hidden min-w-[10rem] flex-1 basis-[10rem] md:block"
              onChange={(event) => {
                onFiltersChange({ ...filters, search: event.target.value });
              }}
              placeholder={searchPlaceholder}
              value={filters.search}
            />
          ) : null}
        </>
      }
      mobileFilters={
        alwaysOpenFilters ? (
          mobileFilterPanel
        ) : (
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

              {showSearch ? (
                <SearchInput
                  containerClassName="min-w-0 flex-1"
                  onChange={(event) => {
                    onFiltersChange({ ...filters, search: event.target.value });
                  }}
                  placeholder={searchPlaceholder}
                  value={filters.search}
                />
              ) : null}
            </div>

            {isFiltersOpen ? (
              <div className="mt-3 space-y-3 border-t border-gray-100 pt-3">{mobileFilterPanel}</div>
            ) : null}
          </>
        )
      }
    />
  );
}
