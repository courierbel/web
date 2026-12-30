import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type SectionCardProps = {
  title?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  size?: 'md' | 'lg';
  iconTone?: 'primary' | 'success';
};

export function SectionCard({
  title,
  icon,
  actions,
  children,
  className,
  bodyClassName,
  size = 'md',
  iconTone = 'primary',
}: SectionCardProps) {
  const hasHeader = title != null || icon != null || actions != null;

  return (
    <div
      className={cn(
        'overflow-hidden border border-border bg-background shadow-card',
        size === 'lg' ? 'rounded-card-lg' : 'rounded-card',
        className,
      )}
    >
      {hasHeader ? (
        <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
          {icon ? (
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-lg',
                iconTone === 'success'
                  ? 'bg-success-tint text-success'
                  : 'bg-primary-tint text-primary',
              )}
            >
              {icon}
            </span>
          ) : null}
          {title ? (
            <div className="min-w-0 flex-1 text-xs font-bold tracking-label text-gray-500 uppercase">
              {title}
            </div>
          ) : (
            <div className="min-w-0 flex-1" />
          )}
          {actions}
        </div>
      ) : null}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </div>
  );
}
