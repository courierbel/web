import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type StepBadgeProps = {
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
};

export function StepBadge({ icon: Icon, children, className }: StepBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-primary-tint px-2.5 py-1 text-2xs font-bold tracking-label text-primary uppercase',
        className,
      )}
    >
      {Icon ? <Icon className="size-3" /> : null}
      {children}
    </span>
  );
}
