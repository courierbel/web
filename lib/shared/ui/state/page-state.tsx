import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { Button } from '@/lib/shared/ui/button';

type PageStateProps = {
  children: ReactNode;
  className?: string;
  onRetry?: () => void;
  retryLabel?: string;
  tone?: 'neutral' | 'error';
};

export function PageState({
  children,
  className,
  onRetry,
  retryLabel = 'Повторить',
  tone = 'neutral',
}: PageStateProps) {
  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col items-center justify-center gap-3 px-4 py-10 text-center text-sm',
        tone === 'error' ? 'text-error' : 'text-gray-500',
        className,
      )}
    >
      <p>{children}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
