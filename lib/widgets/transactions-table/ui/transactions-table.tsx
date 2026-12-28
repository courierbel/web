'use client';

import Link from 'next/link';

import {
  formatRoutePrice,
  formatShortDateTime,
} from '@/lib/entity/route/lib/format-route';
import {
  formatTransactionAmount,
  getTransactionUserHref,
  getTransactionUserLabel,
  isCreditTransaction,
  TRANSACTION_TYPE_LABELS,
  type Transaction,
} from '@/lib/entity/transaction';
import { useInfiniteSentinel } from '@/lib/shared/lib/hooks';
import {
  DataTable,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  EmptyState,
  LoadMoreFooter,
} from '@/lib/shared/ui';

type TransactionsTableProps = {
  emptyMessage?: string;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMoreError?: string | null;
  onLoadMore: () => void;
  onRetryLoadMore?: () => void;
  showUser?: boolean;
  transactions: Transaction[];
};

function TransactionTableRow({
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
    <DataTableRow>
      <DataTableTd className="font-bold whitespace-nowrap text-gray-900">
        #{transaction.id}
      </DataTableTd>
      <DataTableTd className="whitespace-nowrap text-gray-600">
        {formatShortDateTime(transaction.createdAt) ?? '—'}
      </DataTableTd>
      <DataTableTd className="text-gray-900">
        {TRANSACTION_TYPE_LABELS[transaction.type]}
      </DataTableTd>
      <DataTableTd truncate>{transaction.description || '—'}</DataTableTd>
      <DataTableTd className={`font-bold whitespace-nowrap ${amountClassName}`}>
        {formatTransactionAmount(transaction)}
      </DataTableTd>
      <DataTableTd className="whitespace-nowrap text-gray-600">
        {formatRoutePrice(transaction.balanceAfter)}
      </DataTableTd>
      {showUser ? (
        <DataTableTd truncate>
          {userHref ? (
            <Link className="hover:text-primary" href={userHref}>
              {userLabel}
            </Link>
          ) : (
            userLabel
          )}
        </DataTableTd>
      ) : null}
    </DataTableRow>
  );
}

export function TransactionsTable({
  emptyMessage = 'Транзакций нет',
  hasMore,
  isLoadingMore,
  loadMoreError,
  onLoadMore,
  onRetryLoadMore,
  showUser = false,
  transactions,
}: TransactionsTableProps) {
  const sentinelRef = useInfiniteSentinel({
    enabled: hasMore,
    onIntersect: onLoadMore,
    rootMargin: '120px',
  });

  if (transactions.length === 0) {
    return <EmptyState>{emptyMessage}</EmptyState>;
  }

  return (
    <DataTable>
      <DataTableHead>
        <DataTableTh>ID</DataTableTh>
        <DataTableTh>Дата</DataTableTh>
        <DataTableTh>Тип</DataTableTh>
        <DataTableTh>Описание</DataTableTh>
        <DataTableTh>Сумма</DataTableTh>
        <DataTableTh>Баланс после</DataTableTh>
        {showUser ? <DataTableTh>Пользователь</DataTableTh> : null}
      </DataTableHead>
      <tbody>
        {transactions.map((transaction) => (
          <TransactionTableRow
            key={transaction.id}
            showUser={showUser}
            transaction={transaction}
          />
        ))}
      </tbody>

      <tfoot>
        <tr>
          <td colSpan={showUser ? 7 : 6}>
            <LoadMoreFooter
              error={loadMoreError}
              loading={isLoadingMore}
              onRetry={onRetryLoadMore}
              sentinelRef={sentinelRef}
            />
            {!hasMore && !isLoadingMore && !loadMoreError ? (
              <p className="px-4 pb-3 text-center text-sm text-gray-400">
                Все транзакции загружены
              </p>
            ) : null}
          </td>
        </tr>
      </tfoot>
    </DataTable>
  );
}
