'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';

import { selectCustomersStatus } from '../model/selectors';
import { fetchCustomers } from '../model/thunks';
import type { ListUsersParams } from '../model/types';

const DEFAULT_PARAMS: ListUsersParams = { page: 1, limit: 100 };

/** Loads customers once; skips if already loading/succeeded. */
export function useEnsureCustomers(params: ListUsersParams = DEFAULT_PARAMS) {
  const dispatch = useAppDispatch();
  const customersStatus = useAppSelector(selectCustomersStatus);

  useEffect(() => {
    if (customersStatus === 'idle' || customersStatus === 'failed') {
      dispatch(fetchCustomers(params));
    }
  }, [customersStatus, dispatch, params.limit, params.page]);
}
