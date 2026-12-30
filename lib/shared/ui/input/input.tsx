import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-control w-full rounded-control border border-gray-200 bg-background px-3 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50 disabled:text-gray-500 md:text-sm',
        invalid && 'border-error focus:border-error focus:ring-error/20',
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});
