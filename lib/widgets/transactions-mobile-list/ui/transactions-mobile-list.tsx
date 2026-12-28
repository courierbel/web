'use client';

import Link from 'next/link';

import { formatShortDateTime, formatRoutePrice } from '@/lib/entity/route/lib/format-route';
import {
  formatTransactionAmount,
  getTransactionUserHref,
  getTransactionUserLabel,
  isCreditTransaction,
  TRANSACTION_TYPE_LABELS,
  type Transaction,
} from '@/lib/entity/transaction';
import { useInfiniteSentinel } from '@/lib/shared/lib/hooks';
import { Card, EmptyState, LoadMoreFooter } from '@/lib/shared/ui';

type TransactionsMobileListProps = {
  emptyMessage?: string;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMoreError?: string | null;
  onLoadMore: () => void;
  onRetryLoadMore?: () => void;
  showUser?: boolean;
  transactions: Transaction[];
};

function TransactionCard({
  showUser,
  transaction,
}: {
  showUser: boolean;
  transaction: Transaction;
}) {
  const userHref = getTransactionUserHref(transaction.user);
  const userLabel = getTransactionUserLabel(transaction.user);
  const amountClassName = isCreditTransaction(transaction.type)
    ? 'text-success'
    : 'text-gray-900';

  return (
    <Card className="rounded-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900">
            #{transaction.id} · {TRANSACTION_TYPE_LABELS[transaction.type]}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {formatShortDateTime(transaction.createdAt) ?? '—'}
          </p>
        </div>
        <p className={`shrink-0 text-sm font-bold ${amountClassName}`}>
          {formatTransactionAmount(transaction)}
        </p>
      </div>

      <p className="mt-3 text-sm text-gray-700">{transaction.description || '—'}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
        <span>Баланс после: {formatRoutePrice(transaction.balanceAfter)}</span>
        {showUser ? (
          userHref ? (
            <Link className="text-primary hover:underline" href={userHref}>
              {userLabel}
            </Link>
          ) : (
            <span>{userLabel}</span>
          )
        ) : null}
      </div>
    </Card>
  );
}

export function TransactionsMobileList({
  emptyMessage = 'Транзакций нет',
  hasMore,
  isLoadingMore,
  loadMoreError,
  onLoadMore,
  onRetryLoadMore,
  showUser = false,
  transactions,
}: TransactionsMobileListProps) {
  const sentinelRef = useInfiniteSentinel({
    enabled: hasMore,
    onIntersect: onLoadMore,
    rootMargin: '120px',
  });

  if (transactions.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
      {transactions.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          showUser={showUser}
          transaction={transaction}
        />
      ))}

      <LoadMoreFooter
        className="py-2"
        error={loadMoreError}
        loading={isLoadingMore}
        onRetry={onRetryLoadMore}
        sentinelRef={sentinelRef}
      />
      {!hasMore && !isLoadingMore && !loadMoreError ? (
        <p className="pb-2 text-center text-sm text-gray-400">Все транзакции загружены</p>
      ) : null}
    </div>
  );
}
