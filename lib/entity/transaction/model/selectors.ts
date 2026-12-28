import type { RootState } from '@/lib/app/store';

export const selectTransactions = (state: RootState) => state.transaction.items;

export const selectTransactionsPage = (state: RootState) => state.transaction.page;

export const selectTransactionsTotal = (state: RootState) => state.transaction.total;

export const selectTransactionsTotalPages = (state: RootState) =>
  state.transaction.totalPages;

export const selectTransactionsListStatus = (state: RootState) =>
  state.transaction.listStatus;

export const selectTransactionsLoadMoreStatus = (state: RootState) =>
  state.transaction.loadMoreStatus;

export const selectTransactionsError = (state: RootState) => state.transaction.error;

export const selectTransactionsLoadMoreError = (state: RootState) =>
  state.transaction.loadMoreError;

export const selectHasMoreTransactions = (state: RootState) => {
  const { page, totalPages } = state.transaction;
  return totalPages > 0 && page < totalPages;
};
