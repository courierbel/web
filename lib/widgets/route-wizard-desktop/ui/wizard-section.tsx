'use client';

import type { ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';

type WizardSectionProps = {
  /** Step order marker shown in the header circle. */
  stepLabel: string;
  title: string;
  /** Short description below title when collapsed. */
  subtitle?: ReactNode;
  /** Condensed data readout (address, phone, window) shown when collapsed. */
  summary?: ReactNode;
  /** Shown as right-side chip in the header (both states). */
  aside?: ReactNode;
  /** Tone for the step marker circle (primary = active, success = completed, muted = pending). */
  tone?: 'primary' | 'success' | 'muted';
  isExpanded: boolean;
  isComplete?: boolean;
  isDisabled?: boolean;
  disabledReason?: string;
  onToggle: () => void;
  children: ReactNode;
};

const TONE_CLASS: Record<NonNullable<WizardSectionProps['tone']>, string> = {
  primary: 'bg-primary text-white',
  success: 'bg-success text-white',
  muted: 'bg-gray-200 text-gray-500',
};

export function WizardSection({
  stepLabel,
  title,
  subtitle,
  summary,
  aside,
  tone,
  isExpanded,
  isComplete = false,
  isDisabled = false,
  disabledReason,
  onToggle,
  children,
}: WizardSectionProps) {
  const effectiveTone: NonNullable<WizardSectionProps['tone']> =
    tone ?? (isComplete ? 'success' : isExpanded ? 'primary' : 'muted');

  return (
    <section
      className={cn(
        'overflow-hidden rounded-card-lg border bg-background transition',
        isExpanded ? 'border-primary shadow-card' : 'border-gray-200',
        isDisabled ? 'opacity-60' : null,
      )}
    >
      <div
        className={cn(
          'flex items-stretch gap-0',
          isExpanded ? 'bg-primary-tint/40' : 'bg-background',
        )}
      >
        <button
          type="button"
          disabled={isDisabled}
          onClick={onToggle}
          aria-expanded={isExpanded}
          className={cn(
            'flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left transition md:px-5',
            isExpanded ? 'hover:bg-primary-tint/60' : 'hover:bg-gray-50',
            isDisabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold',
              TONE_CLASS[effectiveTone],
            )}
          >
            {isComplete ? <Check className="size-4" /> : stepLabel}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-base font-bold text-gray-900">{title}</h3>
              {isComplete ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-2xs font-bold tracking-label text-success uppercase">
                  Готово
                </span>
              ) : null}
            </div>
            {!isExpanded && summary ? (
              <div className="text-sm text-gray-600">{summary}</div>
            ) : subtitle ? (
              <div className="text-sm text-gray-500">{subtitle}</div>
            ) : null}
            {isDisabled && disabledReason ? (
              <div className="text-xs text-gray-400">{disabledReason}</div>
            ) : null}
          </div>

          <ChevronDown
            className={cn(
              'size-5 shrink-0 text-gray-400 transition-transform',
              isExpanded ? 'rotate-180' : 'rotate-0',
            )}
          />
        </button>

        {aside ? (
          <div className="flex shrink-0 items-center gap-2 pr-3 md:pr-4">
            {aside}
          </div>
        ) : null}
      </div>

      {isExpanded ? (
        <div className="border-t border-gray-100 px-4 py-5 md:px-5">{children}</div>
      ) : null}
    </section>
  );
}
