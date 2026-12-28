import { configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from 'redux-persist';

import { rootReducer } from './root-reducer';
import { storage } from './storage';
import { setupAuthInterceptor } from '@/lib/shared/api/setup-auth-interceptor';

const persistConfig = {
  key: 'root',
  storage,  
  whitelist: ['auth', 'user'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

setupAuthInterceptor(() => store.getState().auth.accessToken);

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];
export type { RootState } from './root-reducer';
