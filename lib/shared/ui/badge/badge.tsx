import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'status-searching'
  | 'status-in-progress'
  | 'status-picked-up'
  | 'status-completed'
  | 'status-cancelled'
  | 'courier-accepted';

const toneClass: Record<BadgeTone, string> = {
  neutral: 'bg-gray-100 text-gray-600',
  primary: 'bg-primary-tint text-primary',
  success: 'bg-success-tint text-success',
  warning: 'bg-warning-tint text-warning-strong',
  error: 'bg-error-tint text-error',
  'status-searching': 'bg-status-searching-tint text-status-searching',
  'status-in-progress': 'bg-status-in-progress-tint text-status-in-progress',
  'status-picked-up': 'bg-status-picked-up-tint text-status-picked-up',
  'status-completed': 'bg-status-completed-tint text-status-completed',
  'status-cancelled': 'bg-status-cancelled-tint text-status-cancelled',
  'courier-accepted': 'bg-courier-accepted-tint text-courier-accepted',
};

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold',
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
