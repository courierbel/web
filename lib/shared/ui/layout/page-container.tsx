import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type PageContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  scroll?: boolean;
};

export function PageContainer({
  children,
  className,
  scroll = true,
  ...props
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'min-h-0 flex-1 px-4 py-4 md:px-6',
        scroll ? 'overflow-y-auto' : 'overflow-hidden',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
