import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';

import { fetchAllTransactionsRequest, fetchMyTransactionsRequest } from '../api';
import type {
  FetchTransactionsArg,
  PaginatedTransactions,
} from './types';

export const fetchTransactions = createAsyncThunk<
  PaginatedTransactions & { mode: FetchTransactionsArg['mode'] },
  FetchTransactionsArg,
  { state: RootState }
>('transaction/fetchTransactions', async ({ mode, query, scope }, { rejectWithValue }) => {
  try {
    const data =
      scope === 'all'
        ? await fetchAllTransactionsRequest(query)
        : await fetchMyTransactionsRequest(query);

    return { ...data, mode };
  } catch {
    return rejectWithValue(
      mode === 'append'
        ? 'Не удалось загрузить ещё транзакции'
        : 'Не удалось загрузить транзакции',
    );
  }
});
