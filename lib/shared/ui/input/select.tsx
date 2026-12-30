import { ChevronDown } from 'lucide-react';
import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
  icon?: ReactNode;
  containerClassName?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, containerClassName, invalid, icon, children, ...props },
  ref,
) {
  return (
    <div className={cn('relative', containerClassName)}>
      {icon ? (
        <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-gray-400">
          {icon}
        </span>
      ) : null}
      <select
        ref={ref}
        className={cn(
          'h-control w-full appearance-none rounded-control border border-gray-200 bg-background py-2 text-base text-gray-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50 disabled:text-gray-500 md:text-sm',
          icon ? 'pr-9 pl-10' : 'pr-9 pl-3',
          invalid && 'border-error focus:border-error focus:ring-error/20',
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400" />
    </div>
  );
});
