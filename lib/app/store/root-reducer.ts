import { combineReducers } from '@reduxjs/toolkit';

import { authReducer } from '@/lib/entity/auth';
import { routeReducer } from '@/lib/entity/route';
import { userReducer } from '@/lib/entity/user';

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  route: routeReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
