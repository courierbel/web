import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type StickyFooterProps = {
  children: ReactNode;
  className?: string;
  note?: ReactNode;
};

export function StickyFooter({ children, className, note }: StickyFooterProps) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-header -mx-4 mt-auto space-y-3 border-t border-gray-200 bg-page/95 px-4 pt-3 backdrop-blur-sm pb-[max(0.75rem,env(safe-area-inset-bottom))] md:-mx-6 md:px-6',
        className,
      )}
    >
      {children}
      {note ? (
        <p className="text-center text-2xs text-gray-500">{note}</p>
      ) : null}
    </div>
  );
}
