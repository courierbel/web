import { Search } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  containerClassName?: string;
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput({ className, containerClassName, ...props }, ref) {
    return (
      <div className={cn('relative', containerClassName)}>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
        <input
          ref={ref}
          type="search"
          className={cn(
            'h-control w-full rounded-full border border-gray-200 bg-background pr-3 pl-9 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20 md:h-control-sm md:pl-9 md:text-xs',
            className,
          )}
          {...props}
        />
      </div>
    );
  },
);
