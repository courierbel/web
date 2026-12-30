import { FileText } from 'lucide-react';

import { formatRoutePrice, formatRoutePriceAmount } from '@/lib/entity/route';
import { cn } from '@/lib/shared/lib/cn';

type RouteTotalCardProps = {
  totalKopecks: number;
  balanceKopecks: number;
  /** Compact variant removes the big icon on the right (for narrow sidebar). */
  compact?: boolean;
  /** Admin edits bill the customer, so the current user's wallet is hidden. */
  showBalance?: boolean;
  className?: string;
};

export function RouteTotalCard({
  totalKopecks,
  balanceKopecks,
  compact = false,
  showBalance = true,
  className,
}: RouteTotalCardProps) {
  const balanceAfter = balanceKopecks - totalKopecks;

  return (
    <section
      className={cn(
        'overflow-hidden rounded-card-lg bg-midnight',
        className,
      )}
    >
      <div className="flex items-center gap-3 px-4 py-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="text-2xs font-bold tracking-label text-white/60 uppercase">
            Итого за весь путь
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-white">
              {formatRoutePriceAmount(totalKopecks)}
            </span>
            <span className="text-base font-bold tracking-label text-white/60 uppercase">
              BYN
            </span>
          </div>
        </div>
        {compact ? null : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-card bg-white/10 text-white">
            <FileText className="size-6" />
          </div>
        )}
      </div>

      {showBalance ? (
        <div className="space-y-2 bg-black/45 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xs font-bold tracking-label text-white/60 uppercase">
              Ваш текущий баланс
            </span>
            <span className="text-sm font-bold text-white">
              {formatRoutePrice(balanceKopecks)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xs font-bold tracking-label text-white/60 uppercase">
              Остаток после оплаты
            </span>
            <span
              className={cn(
                'text-sm font-bold',
                balanceAfter >= 0 ? 'text-success' : 'text-error',
              )}
            >
              {formatRoutePrice(Math.max(balanceAfter, 0))}
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
