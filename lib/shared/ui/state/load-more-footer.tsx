import type { RefObject } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type LoadMoreFooterProps = {
  sentinelRef: RefObject<HTMLDivElement | null>;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
};

export function LoadMoreFooter({
  sentinelRef,
  loading,
  error,
  onRetry,
  className,
}: LoadMoreFooterProps) {
  return (
    <div
      ref={sentinelRef}
      className={cn('px-4 py-3 text-center text-sm text-gray-500', className)}
    >
      {error ? (
        <button
          type="button"
          className="text-error underline-offset-2 hover:underline"
          onClick={onRetry}
        >
          {error}. Повторить
        </button>
      ) : loading ? (
        'Загрузка…'
      ) : null}
    </div>
  );
}
