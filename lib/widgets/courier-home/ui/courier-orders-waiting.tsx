import Link from 'next/link';
import { PackageSearch, RefreshCw } from 'lucide-react';

import { Button } from '@/lib/shared/ui/button';

type CourierOrdersWaitingProps = {
  title: string;
  description: string;
  onRefresh?: () => void;
  actionHref?: string;
  actionLabel?: string;
};

export function CourierOrdersWaiting({
  title,
  description,
  onRefresh,
  actionHref,
  actionLabel,
}: CourierOrdersWaitingProps) {
  return (
    <section className="flex flex-col items-center rounded-card-lg bg-background px-5 py-8 text-center shadow-card">
      <div className="flex size-16 items-center justify-center rounded-full bg-primary-tint">
        <PackageSearch className="size-7 text-primary" strokeWidth={1.75} />
      </div>
      <h3 className="mt-4 text-lg font-extrabold text-gray-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">{description}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {onRefresh ? (
          <Button type="button" variant="secondary" size="md" onClick={onRefresh}>
            <RefreshCw className="size-4" />
            Обновить
          </Button>
        ) : null}
        {actionHref && actionLabel ? (
          <Link
            className="inline-flex h-control items-center justify-center rounded-control bg-primary px-4 text-sm font-bold text-white transition hover:bg-midnight"
            href={actionHref}
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
