import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type PhoneInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  invalid?: boolean;
  prefix?: string;
};

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  function PhoneInput({ className, invalid, prefix = '+375', ...props }, ref) {
    return (
      <div className="flex h-control overflow-hidden rounded-control border border-gray-200 bg-background focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        <span className="flex shrink-0 items-center border-r border-gray-200 bg-gray-50 px-3 text-sm text-gray-600">
          {prefix}
        </span>
        <input
          ref={ref}
          type="tel"
          className={cn(
            'min-w-0 flex-1 bg-transparent px-3 text-base text-gray-900 outline-none placeholder:text-gray-400 disabled:text-gray-500 md:text-sm',
            invalid && 'text-error',
            className,
          )}
          aria-invalid={invalid || undefined}
          {...props}
        />
      </div>
    );
  },
);
