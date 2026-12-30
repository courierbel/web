'use client';

import { Monitor, Moon, Sun } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';
import { useTheme, type ThemePreference } from '@/lib/shared/lib/theme';

const OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}> = [
  { value: 'light', label: 'Светлая', icon: Sun },
  { value: 'dark', label: 'Тёмная', icon: Moon },
  { value: 'system', label: 'Системная', icon: Monitor },
];

type ThemePreferenceControlProps = {
  className?: string;
};

export function ThemePreferenceControl({ className }: ThemePreferenceControlProps) {
  const { preference, setPreference } = useTheme();

  return (
    <div
      aria-label="Оформление"
      className={cn(
        'flex flex-wrap items-center gap-1 rounded-control border border-gray-200 bg-background p-1',
        className,
      )}
      role="radiogroup"
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const selected = preference === option.value;

        return (
          <button
            key={option.value}
            aria-checked={selected}
            className={cn(
              'inline-flex h-control min-w-0 flex-1 items-center justify-center gap-1.5 rounded-control px-2.5 text-xs font-bold transition md:h-control-sm sm:px-3 sm:text-sm',
              selected
                ? 'bg-primary-tint text-primary'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700',
            )}
            onClick={() => setPreference(option.value)}
            role="radio"
            type="button"
          >
            <Icon className="size-3.5 shrink-0" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
