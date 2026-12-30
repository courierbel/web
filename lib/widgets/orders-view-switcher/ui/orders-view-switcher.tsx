'use client';

import { List, Route } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';

export type OrdersViewMode = 'timeline' | 'list';

type OrdersViewSwitcherProps = {
  value: OrdersViewMode;
  onChange: (value: OrdersViewMode) => void;
  className?: string;
};

const OPTIONS = [
  { value: 'timeline', label: 'Таймлайн', icon: Route },
  { value: 'list', label: 'Список', icon: List },
] as const;

export function OrdersViewSwitcher({
  value,
  onChange,
  className,
}: OrdersViewSwitcherProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Вид заказов"
      className={cn(
        'grid min-w-0 flex-1 grid-cols-2 gap-2 rounded-card border border-gray-200 bg-background p-1.5',
        className,
      )}
    >
      {OPTIONS.map((option) => {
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
            <Icon className="size-4" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
