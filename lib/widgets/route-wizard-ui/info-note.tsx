import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type InfoNoteProps = {
  children: ReactNode;
  tone?: 'primary' | 'neutral';
  /** Pass `null` to hide the icon. */
  icon?: ReactNode;
  className?: string;
};

export function InfoNote({
  children,
  tone = 'primary',
  icon,
  className,
}: InfoNoteProps) {
  const resolvedIcon =
    icon === undefined ? <Info className="mt-0.5 size-4 shrink-0 text-primary" /> : icon;

  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-control px-3 py-2.5 text-sm text-gray-700',
        tone === 'primary' ? 'bg-primary-tint' : 'bg-gray-50',
        className,
      )}
    >
      {tone === 'primary' ? resolvedIcon : null}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
