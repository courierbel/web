import { createSlice } from '@reduxjs/toolkit';

import { fetchTransactions } from './thunks';
import type { TransactionsState } from './types';

const initialState: TransactionsState = {
  items: [],
  page: 0,
  limit: 20,
  total: 0,
  totalPages: 0,
  listStatus: 'idle',
  loadMoreStatus: 'idle',
  error: null,
  loadMoreError: null,
};

function mergeById(
  existing: TransactionsState['items'],
  incoming: TransactionsState['items'],
) {
  const seen = new Set(existing.map((item) => item.id));
  const appended = incoming.filter((item) => !seen.has(item.id));
  return [...existing, ...appended];
}

export const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    clearTransactions() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state, action) => {
        const mode = action.meta.arg.mode;

        if (mode === 'append') {
          state.loadMoreStatus = 'loading';
          state.loadMoreError = null;
          return;
        }

        state.listStatus = 'loading';
        state.error = null;
        state.loadMoreStatus = 'idle';
        state.loadMoreError = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        const { mode, items, page, limit, total, totalPages } = action.payload;

        state.page = page;
        state.limit = limit;
        state.total = total;
        state.totalPages = totalPages;

        if (mode === 'append') {
          state.items = mergeById(state.items, items);
          state.loadMoreStatus = 'succeeded';
          state.loadMoreError = null;
          return;
        }

        state.items = items;
        state.listStatus = 'succeeded';
        state.error = null;
        state.loadMoreStatus = 'idle';
        state.loadMoreError = null;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        const mode = action.meta.arg.mode;
        const message =
          (action.payload as string) ??
          (mode === 'append'
            ? 'Не удалось загрузить ещё транзакции'
            : 'Не удалось загрузить транзакции');

        if (mode === 'append') {
          state.loadMoreStatus = 'failed';
          state.loadMoreError = message;
          return;
        }

        state.listStatus = 'failed';
        state.error = message;
      });
  },
});

export const { clearTransactions } = transactionSlice.actions;
export const transactionReducer = transactionSlice.reducer;
