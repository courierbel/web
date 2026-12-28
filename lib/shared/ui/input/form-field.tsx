import { useId, type ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type FormFieldProps = {
  label: string;
  required?: boolean;
  error?: string | null;
  hint?: string;
  hideLabel?: boolean;
  className?: string;
  children: (ids: { id: string; describedBy?: string }) => ReactNode;
};

export function FormField({
  label,
  required,
  error,
  hint,
  hideLabel,
  className,
  children,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={cn('block space-y-1.5', className)}>
      <label
        htmlFor={id}
        className={cn(
          'text-xs font-bold tracking-label text-gray-500 uppercase',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required ? <span className="text-error"> *</span> : null}
      </label>
      {children({ id, describedBy })}
      {error ? (
        <p id={errorId} className="text-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-gray-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
