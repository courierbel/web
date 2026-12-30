import Link from 'next/link';
import { History, Plus, Wallet } from 'lucide-react';

import { ROUTES } from '@/lib/shared/config/routes';

export type BalanceCardProps = {
  amountLabel: string;
  hint?: string | null;
};

export function BalanceCard({ amountLabel, hint }: BalanceCardProps) {
  return (
    <div className="rounded-card-lg border border-primary/20 bg-primary-tint p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-label text-primary uppercase">
            Баланс счёта
          </p>
          <p className="mt-1 text-3xl leading-none font-bold tracking-tight text-heading">
            {amountLabel}
          </p>
          {hint ? <p className="mt-2 text-sm font-normal text-gray-500">{hint}</p> : null}
        </div>

        <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-background shadow-card">
          <Wallet className="size-5 text-primary" strokeWidth={2.25} />
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <Link
          className="inline-flex h-control flex-1 items-center justify-center gap-2 rounded-control bg-primary text-base font-bold text-white transition hover:bg-primary-dark"
          href={ROUTES.profile}
        >
          <span className="flex size-5.5 items-center justify-center rounded-full bg-white/20">
            <Plus className="size-3.5" strokeWidth={2.5} />
          </span>
          Пополнить
        </Link>

        <Link
          className="inline-flex h-control flex-1 items-center justify-center gap-2 rounded-control border-[1.5px] border-primary text-base font-bold text-primary transition hover:bg-background/60"
          href={ROUTES.history}
        >
          <History className="size-4.5" strokeWidth={2.25} />
          История
        </Link>
      </div>
    </div>
  );
}
