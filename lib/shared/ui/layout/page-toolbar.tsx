import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

import { cn } from '@/lib/shared/lib/cn';
import { IconButton } from '@/lib/shared/ui/button';

type PageToolbarProps = {
  title: ReactNode;
  total?: number | string | null;
  search?: ReactNode;
  actions?: ReactNode;
  mobileFilters?: ReactNode;
  backHref?: string;
  className?: string;
};

export function PageToolbar({
  title,
  total,
  search,
  actions,
  mobileFilters,
  backHref,
  className,
}: PageToolbarProps) {
  return (
    <div
      className={cn(
        'relative z-dropdown shrink-0 border-b border-gray-200 bg-background px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:px-6 md:py-2.5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="mr-1 flex min-w-0 items-center gap-2">
          {backHref ? (
            <IconButton
              aria-label="Назад в профиль"
              className="md:hidden"
              href={backHref}
            >
              <ArrowLeft className="size-4" />
            </IconButton>
          ) : null}
          <h1 className="truncate text-xl font-bold text-gray-900 md:text-lg">{title}</h1>
          {total != null ? (
            <span className="shrink-0 text-xs text-gray-500">Всего: {total}</span>
          ) : null}
        </div>
        <div className="ml-auto flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:max-w-md md:max-w-none">
          {search}
          {actions}
        </div>
      </div>
      {mobileFilters ? <div className="mt-2.5 md:hidden">{mobileFilters}</div> : null}
    </div>
  );
}
