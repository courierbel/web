import { apiClient } from '@/lib/shared/api';

import type { Transaction, TransactionType } from '../model/types';

export type CreateTransactionForUserBody = {
  type: TransactionType;
  /** Абсолютная сумма в копейках (всегда > 0). */
  amount: number;
  description: string;
};

export async function createTransactionForUserRequest(
  userId: number,
  body: CreateTransactionForUserBody,
): Promise<Transaction> {
  const { data } = await apiClient.post<Transaction>(`/transactions/users/${userId}`, body);
  return data;
}
