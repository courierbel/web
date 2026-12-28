import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type EmptyStateProps = {
  children: ReactNode;
  className?: string;
};

export function EmptyState({ children, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-dashed border-gray-200 bg-gray-50/80 px-4 py-10 text-center text-sm text-gray-500',
        className,
      )}
    >
      {children}
    </div>
  );
}
