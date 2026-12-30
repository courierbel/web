import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type StepContextCardProps = {
  /** Icon or number shown in the dark square. */
  marker: ReactNode;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned content (badge, icon button). */
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function StepContextCard({
  marker,
  eyebrow,
  title,
  description,
  aside,
  children,
  className,
}: StepContextCardProps) {
  return (
    <section
      className={cn(
        'space-y-3 rounded-card border-2 border-midnight bg-background p-4 shadow-card',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-midnight text-base font-bold text-white">
          {marker}
        </div>
        <div className="min-w-0 flex-1">
          {eyebrow ? (
            <div className="text-2xs font-bold tracking-label text-gray-500 uppercase">
              {eyebrow}
            </div>
          ) : null}
          <div className="text-base font-bold text-gray-900">{title}</div>
          {description ? <div className="text-sm text-gray-500">{description}</div> : null}
        </div>
        {aside ? <div className="flex shrink-0 items-center gap-2">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
