import { combineReducers } from '@reduxjs/toolkit';

import { authReducer } from '@/lib/entity/auth';
import { draftRouteReducer, routeReducer } from '@/lib/entity/route';
import { transactionReducer } from '@/lib/entity/transaction';
import { userReducer } from '@/lib/entity/user';

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  route: routeReducer,
  draftRoute: draftRouteReducer,
  transaction: transactionReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
