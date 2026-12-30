import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import { formatShortDateTime } from '@/lib/entity/route';
import {
  formatTransactionAmount,
  isCreditTransaction,
  type Transaction,
} from '@/lib/entity/transaction';
import { ROUTES } from '@/lib/shared/config/routes';

type RecentTransactionsProps = {
  transactions: Transaction[];
};

function RecentTransactionRow({ transaction }: { transaction: Transaction }) {
  const isCredit = isCreditTransaction(transaction.type);

  return (
    <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-gray-900">
          {transaction.description || 'Операция'}
        </p>
        <p className="mt-0.5 text-xs text-gray-500">
          {formatShortDateTime(transaction.createdAt) ?? '—'}
        </p>
      </div>
      <p
        className={`shrink-0 text-sm font-bold ${
          isCredit ? 'text-success' : 'text-gray-900'
        }`}
      >
        {formatTransactionAmount(transaction)}
      </p>
    </div>
  );
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-heading">Последние операции</h2>
        <Link
          className="inline-flex items-center gap-0.5 text-sm font-bold text-primary transition hover:text-primary-dark"
          href={ROUTES.transactions}
        >
          Все
          <ChevronRight className="size-4" strokeWidth={2.25} />
        </Link>
      </div>

      <div className="overflow-hidden rounded-card border border-gray-200 bg-background shadow-card">
        {transactions.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-400">Операций пока нет</p>
        ) : (
          transactions.map((transaction) => (
            <RecentTransactionRow key={transaction.id} transaction={transaction} />
          ))
        )}
      </div>
    </section>
  );
}
