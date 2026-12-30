'use client';

import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';

export type OptionChipItem<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type OptionChipGroupProps<T extends string> = {
  options: readonly OptionChipItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
};

export function OptionChipGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: OptionChipGroupProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'grid gap-2 rounded-card border border-gray-200 bg-background p-1.5',
        options.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex h-control items-center justify-center gap-2 rounded-control text-sm font-bold transition focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none',
              selected ? 'bg-primary-tint text-primary' : 'text-gray-500 hover:bg-gray-50',
            )}
          >
            {Icon ? <Icon className="size-4" /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
