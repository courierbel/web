import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';
import { IconButton } from '@/lib/shared/ui/button';

type DetailPageHeaderProps = {
  backHref?: string;
  onBack?: () => void;
  title: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function DetailPageHeader({
  backHref,
  onBack,
  title,
  badge,
  actions,
  className,
}: DetailPageHeaderProps) {
  return (
    <div
      className={cn(
        'shrink-0 border-b border-gray-200 bg-background px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 md:px-6 md:py-2.5',
        className,
      )}
    >
      <div className="flex items-center gap-2 md:gap-3">
        {backHref || onBack ? (
          <IconButton
            aria-label="Назад"
            href={backHref}
            onClick={onBack}
            size="sm"
          >
            <ArrowLeft className="size-4" />
          </IconButton>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold text-gray-900">{title}</h1>
        </div>
        {badge}
        {actions}
      </div>
    </div>
  );
}
