import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  size?: 'md' | 'lg';
  padded?: boolean;
  children: ReactNode;
};

export function Card({
  size = 'md',
  padded = true,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'border border-border bg-background shadow-card',
        size === 'lg' ? 'rounded-card-lg' : 'rounded-card',
        padded && (size === 'lg' ? 'p-5' : 'p-4'),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
