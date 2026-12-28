import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { MissingValue } from '@/lib/shared/ui/MissingValue';

type InfoRowProps = {
  label: string;
  value?: ReactNode;
  className?: string;
  bold?: boolean;
  /** Shown in parentheses next to the placeholder when the value is empty. */
  missingNote?: string;
};

export function InfoRow({ label, value, className, bold, missingNote }: InfoRowProps) {
  return (
    <div className={cn(className)}>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd
        className={cn(
          'mt-1 text-sm text-gray-900',
          bold ? 'font-bold' : 'font-normal',
        )}
      >
        {value == null || value === '' ? (
          missingNote ? <MissingValue missingNote={missingNote} /> : <span>—</span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

type PriceRowProps = {
  label: string;
  value: ReactNode;
  className?: string;
  emphasis?: boolean;
};

export function PriceRow({ label, value, className, emphasis }: PriceRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3 text-sm', className)}>
      <span className="text-gray-500">{label}</span>
      <span
        className={cn(
          'shrink-0 text-gray-900',
          emphasis ? 'font-bold text-base' : 'font-bold',
        )}
      >
        {value}
      </span>
    </div>
  );
}
