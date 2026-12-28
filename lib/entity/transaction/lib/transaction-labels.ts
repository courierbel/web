import { formatRoutePrice } from '@/lib/entity/route/lib/format-route';

import type { Transaction, TransactionType, TransactionUser } from '../model/types';

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  PAYMENT: 'Оплата',
  FREEZE: 'Заморозка',
  DEPOSIT: 'Пополнение',
  WITHDRAWAL: 'Вывод',
  PENALTY: 'Штраф',
  REWARD: 'Вознаграждение',
};

const CREDIT_TYPES = new Set<TransactionType>(['DEPOSIT', 'REWARD']);

export function isCreditTransaction(type: TransactionType): boolean {
  return CREDIT_TYPES.has(type);
}

export function formatTransactionAmount(transaction: Transaction): string {
  const formatted = formatRoutePrice(transaction.amount);
  return isCreditTransaction(transaction.type) ? `+${formatted}` : `−${formatted}`;
}

export function getTransactionUserLabel(user: TransactionUser | undefined): string {
  if (!user) {
    return '—';
  }

  if (user.customer?.title) {
    return user.customer.title;
  }

  if (user.courier?.title) {
    return user.courier.title;
  }

  return user.phone;
}

export function getTransactionUserHref(user: TransactionUser | undefined): string | null {
  if (!user) {
    return null;
  }

  if (user.role === 'CUSTOMER') {
    return `/customers/${user.id}`;
  }

  if (user.role === 'COURIER') {
    return `/couriers/${user.id}`;
  }

  return null;
}
