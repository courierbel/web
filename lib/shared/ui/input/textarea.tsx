import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'min-h-24 w-full resize-y rounded-control border border-gray-200 bg-background px-3 py-2 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50 disabled:text-gray-500 md:text-sm',
        invalid && 'border-error focus:border-error focus:ring-error/20',
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});
