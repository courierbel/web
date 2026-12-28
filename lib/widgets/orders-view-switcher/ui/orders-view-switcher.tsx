'use client';

import { cn } from '@/lib/shared/lib/cn';

export type OrdersViewMode = 'timeline' | 'list';

type OrdersViewSwitcherProps = {
  value: OrdersViewMode;
  onChange: (value: OrdersViewMode) => void;
  className?: string;
};

const OPTIONS: Array<{ id: OrdersViewMode; label: string }> = [
  { id: 'timeline', label: 'Таймлайн' },
  { id: 'list', label: 'Список' },
];

export function OrdersViewSwitcher({
  value,
  onChange,
  className,
}: OrdersViewSwitcherProps) {
  return (
    <div
      className={cn(
        'inline-flex h-10 items-center rounded-control border border-gray-200 bg-white p-1 md:h-8',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            className={cn(
              'h-full rounded-control px-3 text-xs font-bold transition md:text-sm',
              isActive
                ? 'bg-primary-tint text-primary'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700',
            )}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
