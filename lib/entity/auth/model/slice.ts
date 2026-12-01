import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { login } from './thunks';
import type { AuthState } from './types';

const initialState: AuthState = {
  status: 'unknown',
  accessToken: null,
  refreshToken: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string }>,
    ) {
      state.status = 'authenticated';
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    clearCredentials(state) {
      state.status = 'unauthenticated';
      state.accessToken = null;
      state.refreshToken = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(login.fulfilled, (state, action) => {
      state.status = 'authenticated';
      state.accessToken = action.payload.tokens.access;
    });
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export const authReducer = authSlice.reducer;
